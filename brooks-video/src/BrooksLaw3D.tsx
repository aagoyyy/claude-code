import React from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  Background, Bokeh, Cap, D, DURATION, FENCE_H, FPS, GRAIN, HOUR, LFA, LS, LT, LTORSO, LUA, Particles, PICKETS, PW, Pose, RED, SP, T0, Words,
  clamp, easeIO, easeOut, fontCss, helpP, hourAt, layout, mixPoses, mono, poseIdle, poseJam, posePaint, poseTeach, poseWalk, sans, serifI, shuffle, smooth, useFonts,
} from './BrooksLaw';

export {FPS, DURATION};
const U = 0.01;
const FH = FENCE_H * U; // 1.9
const PWU = PW * U;
const SPU = SP * U;
const YAW = 22 * D;

// ------------------------------------------------------------------ stage state (same logic as 2D panel)
const stageState = (t: number, solo: boolean) => {
  const L0 = layout(t, solo);
  const Lp = layout(t - 1 / 30, solo);
  const {h, mainX} = L0;
  const doneH = solo ? 8 : 11;
  const doneT = T0 + HOUR * doneH;
  const wDone = smooth(t, doneT, doneT + 0.6);
  const wT = solo ? 0 : smooth(h, 2.9, 3.3) * (1 - smooth(h, 5.7, 6.1));
  const wJ = solo ? 0 : smooth(h, 6.0, 6.4) * (1 - smooth(h, 8.8, 9.3));
  const rest = Math.max(0, 1 - wT - wJ);
  const mainPose = mixPoses([
    {w: rest * (1 - wDone) + 0.0001, p: shuffle(posePaint(t, 0), mainX * 0.09, 9)},
    {w: rest * wDone, p: poseIdle(t, 0)},
    {w: wT, p: poseTeach(t)},
    {w: wJ, p: poseJam(t, 0)},
  ]);
  const faceH = interpolate(h, [5.5, 6.05], [-1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const wP = smooth(h, 9.2, 9.8);
  const helperPose = (i: number): Pose => {
    const x0 = L0.hx[i];
    const speed = Math.abs(x0 - Lp.hx[i]) * 30;
    const ww = clamp(speed / 40, 0, 1);
    const phi = (faceH < 0 ? -1 : 1) * x0 * 0.075 + i * 0.5;
    const pp = wP * (1 - wDone);
    const idl = Math.max(0, 1 - wJ - pp);
    const pose = mixPoses([
      {w: ww + 0.0001, p: poseWalk(phi)},
      {w: (1 - ww) * idl, p: poseIdle(t + i * 0.8, i * 1.3)},
      {w: (1 - ww) * wJ, p: poseJam(t, i + 1)},
      {w: (1 - ww) * pp, p: shuffle(posePaint(t, i + 1), x0 * 0.09 + i, 9)},
    ]);
    if (h >= 3 && h < 6) pose.head += Math.sin(t * 3.2 + i * 1.7) * 3;
    return pose;
  };
  return {
    ...L0, doneH, doneT, wDone, wT, wJ, wP, faceH, mainPose,
    helpers: [0, 1, 2].map(helperPose),
    helpersIn: !solo && h >= 2.5,
    training: !solo && h >= 3 && h < 6,
    jamOn: !solo && h >= 6 && h < 9,
    bucketH: clamp(wP * (1 - wDone) * 2, 0, 1),
  };
};

// ------------------------------------------------------------------ geometry / materials
const mkPicketShape = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(0, FH - 0.26); s.lineTo(PWU / 2, FH); s.lineTo(PWU, FH - 0.26); s.lineTo(PWU, 0); s.closePath();
  return s;
};
const PICKET_GEO = new THREE.ExtrudeGeometry(mkPicketShape(), {depth: 0.14, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2});
const PAINT_GEO = new THREE.ExtrudeGeometry(mkPicketShape(), {depth: 0.03, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1});
const WHITE_MAT = new THREE.MeshStandardMaterial({color: '#f6f6f8', roughness: 0.42, metalness: 0.05, emissive: '#ffffff', emissiveIntensity: 0.1});
const GRAY_MAT = new THREE.MeshStandardMaterial({color: '#c3c4cc', roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.05});
const RED_MAT = new THREE.MeshStandardMaterial({color: '#ff2a45', roughness: 0.4, emissive: '#ff1f3d', emissiveIntensity: 1.3});
const GLASS_MAT = new THREE.MeshPhysicalMaterial({color: '#0c0c11', metalness: 0.75, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08});
const SLAB_MAT = new THREE.MeshStandardMaterial({color: '#07070a', metalness: 0.9, roughness: 0.1});
const DARK_MAT = new THREE.MeshStandardMaterial({color: '#15151a', roughness: 0.5, metalness: 0.6});

const Limb: React.FC<{len: number; r: number; mat: THREE.Material}> = ({len, r, mat}) => {
  const geo = React.useMemo(() => new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 6, 14), [len, r]);
  return <mesh geometry={geo} material={mat} position={[0, -len / 2, 0]} castShadow />;
};

// ------------------------------------------------------------------ the mannequin
const Person3D: React.FC<{x: number; z: number; pose: Pose; face: number; cap?: boolean; bucket?: number; scale?: number}> = ({x, z, pose, face, cap, bucket = 0, scale = 1}) => {
  const {lean, head, drop, tA, kA, tB, kB, aA, eA, aB, eB} = pose;
  const ext = (th: number, k: number) => Math.cos(th * D) * LT + Math.cos((th - k) * D) * LS;
  const hipY = (Math.max(ext(tA, kA), ext(tB, kB)) - drop) * U;
  const shX = Math.sin(lean * D) * LTORSO * U;
  const shY = hipY + Math.cos(lean * D) * LTORSO * U;
  const hdX = shX + Math.sin((lean + head) * D) * 25 * U;
  const hdY = shY + Math.cos((lean + head) * D) * 25 * U;
  const yaw = ((1 - face) / 2) * Math.PI + YAW * face;
  const torsoGeo = React.useMemo(() => new THREE.CapsuleGeometry(0.125, LTORSO * U - 0.25, 8, 16), []);
  const headGeo = React.useMemo(() => new THREE.SphereGeometry(0.16, 32, 24), []);
  const capGeo = React.useMemo(() => new THREE.SphereGeometry(0.172, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), []);
  const footGeo = React.useMemo(() => new THREE.BoxGeometry(0.2, 0.075, 0.11), []);
  const leg = (th: number, k: number, zz: number, mat: THREE.Material) => (
    <group position={[0, hipY, zz]} rotation={[0, 0, th * D]}>
      <Limb len={LT * U} r={0.064} mat={mat} />
      <group position={[0, -LT * U, 0]} rotation={[0, 0, -k * D]}>
        <Limb len={LS * U} r={0.056} mat={mat} />
        <mesh geometry={footGeo} material={mat} position={[0.06, -LS * U + 0.01, 0]} castShadow />
      </group>
    </group>
  );
  const arm = (a: number, e: number, zz: number, mat: THREE.Material, brush: boolean) => (
    <group position={[shX, shY - 0.02, zz]} rotation={[0, 0, a * D]}>
      <Limb len={LUA * U} r={0.05} mat={mat} />
      <group position={[0, -LUA * U, 0]} rotation={[0, 0, e * D]}>
        <Limb len={LFA * U} r={0.044} mat={mat} />
        {brush && (
          <group position={[0, -LFA * U, 0]}>
            <mesh position={[0, -0.08, 0]} material={GRAY_MAT} castShadow><cylinderGeometry args={[0.014, 0.014, 0.16, 8]} /></mesh>
            <mesh position={[0, -0.22, 0]} material={RED_MAT} castShadow><boxGeometry args={[0.1, 0.13, 0.045]} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]} scale={scale}>
      {leg(tB, kB, -0.1, GRAY_MAT)}
      {arm(aB, eB, -0.16, GRAY_MAT, false)}
      <mesh geometry={torsoGeo} material={WHITE_MAT} position={[(shX) / 2, (hipY + shY) / 2, 0]} rotation={[0, 0, -lean * D]} castShadow />
      <mesh material={WHITE_MAT} position={[shX * 0.92, shY + 0.03, 0]} castShadow><cylinderGeometry args={[0.055, 0.07, 0.12, 12]} /></mesh>
      {leg(tA, kA, 0.1, WHITE_MAT)}
      <mesh geometry={headGeo} material={WHITE_MAT} position={[hdX, hdY, 0]} castShadow />
      {cap && (
        <group position={[hdX, hdY, 0]} rotation={[0, 0, -(lean + head) * D]}>
          <mesh geometry={capGeo} material={RED_MAT} position={[0, 0.02, 0]} castShadow />
          <mesh material={RED_MAT} position={[0.19, 0.03, 0]} castShadow><boxGeometry args={[0.16, 0.03, 0.15]} /></mesh>
        </group>
      )}
      {arm(aA, eA, 0.16, WHITE_MAT, true)}
      {bucket > 0.05 && (
        <group position={[0.42, 0, 0.0]} scale={bucket}>
          <mesh position={[0, 0.16, 0]} material={DARK_MAT} castShadow><cylinderGeometry args={[0.14, 0.11, 0.32, 20]} /></mesh>
          <mesh position={[0, 0.322, 0]} material={RED_MAT}><cylinderGeometry args={[0.125, 0.125, 0.012, 20]} /></mesh>
        </group>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ fence
const Fence3D: React.FC<{fx0: number; p: number; dark: boolean}> = ({fx0, p, dark}) => {
  const mats = React.useMemo(() => Array.from({length: PICKETS}).map(() => (dark
    ? new THREE.MeshStandardMaterial({color: '#8c0e21', roughness: 0.5, emissive: '#7d0a1d', emissiveIntensity: 0.65})
    : new THREE.MeshStandardMaterial({color: '#c40f2a', roughness: 0.4, emissive: '#ff0a2a', emissiveIntensity: 0.4}))), [dark]);
  return (
    <group>
      {[0.55, 1.35].map((y) => (
        <mesh key={y} position={[fx0 + (PICKETS * SPU) / 2 - 0.08, y, -0.075]} material={DARK_MAT} castShadow receiveShadow>
          <boxGeometry args={[PICKETS * SPU + 0.1, 0.09, 0.07]} />
        </mesh>
      ))}
      {Array.from({length: PICKETS}).map((_, i) => {
        const fill = clamp(p - i, 0, 1);
        mats[i].clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), fill * FH)];
        return (
          <group key={i} position={[fx0 + i * SPU, 0, 0]}>
            <mesh geometry={PICKET_GEO} material={GLASS_MAT} position={[0, 0, -0.07]} castShadow receiveShadow />
            {fill > 0.001 && <mesh geometry={PAINT_GEO} material={mats[i]} position={[0, 0, 0.085]} castShadow />}
          </group>
        );
      })}
    </group>
  );
};

// ------------------------------------------------------------------ sprites
const useTex = (draw: (g: CanvasRenderingContext2D) => void, w: number, h: number, key: string) =>
  React.useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d')!);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

const Bubble3D: React.FC<{pos: [number, number, number]; text: string; danger?: boolean; a: number; t: number}> = ({pos, text, danger, a, t}) => {
  const tex = useTex((g) => {
    g.fillStyle = 'rgba(10,6,8,0.92)'; g.beginPath(); g.arc(64, 64, 54, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6; g.strokeStyle = danger ? '#ff1f3d' : 'rgba(255,255,255,0.85)'; g.stroke();
    g.fillStyle = danger ? '#ff1f3d' : '#fff'; g.font = '700 66px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 70);
  }, 128, 128, text + danger);
  if (a < 0.02) return null;
  return (
    <sprite position={[pos[0], pos[1] + Math.sin(t * 3 + pos[0]) * 0.04, pos[2]]} scale={[0.46, 0.46, 1]}>
      <spriteMaterial map={tex} transparent opacity={a} depthWrite={false} toneMapped={false} />
    </sprite>
  );
};

const Board3D: React.FC<{pos: [number, number, number]; a: number}> = ({pos, a}) => {
  const tex = useTex((g) => {
    g.fillStyle = 'rgba(10,6,8,0.94)'; g.strokeStyle = '#ff1f3d'; g.lineWidth = 7;
    g.beginPath(); (g as any).roundRect(6, 6, 148, 188, 18); g.fill(); g.stroke();
    g.fillStyle = '#ff1f3d'; g.fillRect(28, 84, 34, 90);
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(84, 44, 34, 130);
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(136, 118); g.lineTo(136, 46); g.moveTo(122, 66); g.lineTo(136, 46); g.lineTo(150, 66); g.stroke();
  }, 160, 200, 'board');
  if (a < 0.02) return null;
  return (
    <sprite position={pos} scale={[0.8, 1.0, 1]}>
      <spriteMaterial map={tex} transparent opacity={a} depthWrite={false} toneMapped={false} />
    </sprite>
  );
};

const Spark3D: React.FC<{pos: [number, number, number]; k: number}> = ({pos, k}) => {
  const tex = useTex((g) => {
    g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.shadowColor = '#ff1f3d'; g.shadowBlur = 16;
    [0, 45, 90, 135].forEach((a) => { g.save(); g.translate(64, 64); g.rotate((a * Math.PI) / 180); g.beginPath(); g.moveTo(-42, 0); g.lineTo(42, 0); g.stroke(); g.restore(); });
  }, 128, 128, 'spark');
  if (k < 0.02) return null;
  return (
    <sprite position={pos} scale={[0.5 + 0.4 * k, 0.5 + 0.4 * k, 1]}>
      <spriteMaterial map={tex} transparent opacity={k} depthWrite={false} toneMapped={false} />
    </sprite>
  );
};

// ------------------------------------------------------------------ stage
const Stage: React.FC<{solo: boolean; cx: number; t: number; ent: number}> = ({solo, cx, t, ent}) => {
  const S = stageState(t, solo);
  const fx0 = cx - 3.9;
  const wx = (px: number) => fx0 + px * U;
  const flick = 0.5 + 0.5 * Math.sin(t * 9.5) * Math.sin(t * 3.1 + 1);
  const target = React.useMemo(() => new THREE.Object3D(), []);
  target.position.set(cx, 0.9, 0.3);
  const done = t >= S.doneT;
  const edge = solo ? '#ffffff' : '#ff1f3d';
  const zOf = [0.52, 0.64, 0.42];
  return (
    <group position={[0, (1 - ent) * -3, 0]} scale={0.92 + 0.08 * ent}>
      {/* platform */}
      <mesh material={SLAB_MAT} position={[cx, -0.16, 0.45]} castShadow receiveShadow><boxGeometry args={[8.9, 0.32, 3.5]} /></mesh>
      <mesh position={[cx, 0.005, 2.2]}><boxGeometry args={[8.9, 0.025, 0.035]} /><meshStandardMaterial color={edge} emissive={edge} emissiveIntensity={done ? 3 : 1.6} /></mesh>
      <mesh position={[cx, -0.32, 2.2]}><boxGeometry args={[8.9, 0.02, 0.03]} /><meshStandardMaterial color={edge} emissive={edge} emissiveIntensity={0.9} /></mesh>
      {/* lights */}
      <primitive object={target} />
      <spotLight position={[cx + 1.2, 7.5, 6.5]} target={target} angle={0.62} penumbra={0.85} decay={2}
        intensity={solo ? 105 + 40 * S.wDone : 150 + 70 * flick * S.wJ} color={solo ? '#fff6f2' : '#ff2c44'} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <pointLight position={[cx, 2.2, -1.4]} intensity={solo ? 22 : 30 + 30 * flick * S.wJ} color={solo ? '#ff6a80' : '#ff1030'} distance={9} decay={2} />
      {/* fence + actors */}
      <Fence3D fx0={fx0} p={S.p} dark={!solo} />
      {S.helpersIn && [0, 1, 2].map((i) => (
        <Person3D key={i} x={wx(S.hx[i])} z={zOf[i]} pose={S.helpers[i]} face={S.faceH} scale={0.97} bucket={S.bucketH} />
      ))}
      <Person3D x={wx(S.mainX)} z={0.48} pose={S.mainPose} face={1} cap bucket={1} scale={1.02} />
      {S.training && <Board3D pos={[wx(S.mainX + 95), 1.75, 0.9]} a={smooth(S.h, 3, 3.35) * (1 - smooth(S.h, 5.7, 6))} />}
      {S.training && [0, 1, 2].map((i) => (
        <Bubble3D key={i} pos={[wx(S.hx[i]), 2.0, zOf[i] + 0.3]} text="?" t={t + i} a={smooth(S.h, 3.3 + i * 0.25, 3.7 + i * 0.25) * (1 - smooth(S.h, 5.7, 6))} />
      ))}
      {S.jamOn && [0, 1, 2].map((i) => (
        <Bubble3D key={i} pos={[wx(S.hx[i]), 2.08, zOf[i] + 0.3]} text="!!" danger t={t + i * 0.7} a={smooth(S.h, 6.1 + i * 0.12, 6.5 + i * 0.12) * (1 - smooth(S.h, 8.8, 9.1))} />
      ))}
      {S.jamOn && [-1, 0, 1].map((i) => {
        const xa = i === -1 ? S.mainX : S.hx[i];
        const k = Math.max(0, Math.sin(t * 6 + (i + 1) * 2.1 + 1.2));
        return <Spark3D key={i} pos={[wx((xa + S.hx[i + 1]) / 2 + 6), 1.0, 0.85]} k={k > 0.8 ? (k - 0.8) * 5 : 0} />;
      })}
    </group>
  );
};

// ------------------------------------------------------------------ scene plumbing
const Env: React.FC = () => {
  const {gl, scene} = useThree();
  React.useMemo(() => {
    gl.localClippingEnabled = true;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (scene as any).environmentIntensity = 0.8;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
  }, [gl, scene]);
  return null;
};

const CameraRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const fr = smooth(t, 3.0, 4.2) * (1 - smooth(t, 9.0, 10.4));
  const done = smooth(t, 10.6, 12.2);
  const x = fr * 2.8 + Math.sin(t * 0.32) * 0.7 + (1 - fr) * interpolate(t, [0, 12.6], [-0.6, 0.6], {extrapolateRight: 'clamp'});
  const dist = 22.8 - 5.6 * fr + 0.4 * done - interpolate(t, [0, 12], [0, 1.2], {extrapolateRight: 'clamp'});
  const y = 4.2 - 0.7 * fr;
  camera.position.set(x, y, dist);
  camera.lookAt(x * 0.8, 1.0, 0);
  (camera as THREE.PerspectiveCamera).fov = 32;
  camera.updateProjectionMatrix();
  return null;
};

const Scene: React.FC<{t: number}> = ({t}) => {
  const entL = easeOut((t - 0.1) / 1.2);
  const entR = easeOut((t - 0.35) / 1.2);
  return (
    <>
      <Env />
      <CameraRig t={t} />
      <ambientLight intensity={0.22} color="#ffd5da" />
      <hemisphereLight args={['#ffb0b8', '#1a0206', 0.35]} />
      <Stage solo cx={-4.65} t={t} ent={entL} />
      <Stage solo={false} cx={4.65} t={t} ent={entR} />
    </>
  );
};

// ------------------------------------------------------------------ HUD (2D overlay)
const Atmos: React.FC<{t: number}> = ({t}) => {
  const R = stageState(t, false);
  const L = stageState(t, true);
  const flick = 0.5 + 0.5 * Math.sin(t * 9.5) * Math.sin(t * 3.1 + 1);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: 0, width: 960, height: 1080, background: `radial-gradient(ellipse 70% 55% at 50% 62%, rgba(255,255,255,${0.10 + 0.08 * L.wDone}), transparent 70%)`}} />
      <div style={{position: 'absolute', left: 960, top: 0, width: 960, height: 1080, opacity: R.wJ,
        background: `repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0 2px, transparent 2px 6px), radial-gradient(ellipse at 50% 60%, rgba(255,31,61,${0.2 * flick}), transparent 70%)`}} />
    </AbsoluteFill>
  );
};

const HUD: React.FC<{t: number}> = ({t}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const L = stageState(t, true);
  const R = stageState(t, false);
  const flick = 0.5 + 0.5 * Math.sin(t * 9.5) * Math.sin(t * 3.1 + 1);
  const ent = (d: number) => easeOut((t - d) / 1.0);
  const sp = (doneT: number) => spring({frame: frame - Math.round(doneT * fps), fps, config: {damping: 20, stiffness: 120, mass: 0.9}});
  const bl = sp(L.doneT), br = sp(R.doneT);
  const lateK = smooth(t, R.doneT + 0.35, R.doneT + 0.9);
  const labelBase: React.CSSProperties = {position: 'absolute', top: 128, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: 820};
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 960, top: 0, width: 960, height: 14, opacity: R.wJ,
        background: 'repeating-linear-gradient(135deg, #ff1f3d 0 14px, #120406 14px 28px)'}} />
      {/* labels */}
      <div style={{...labelBase, left: 70, opacity: ent(0.4)}}>
        <span style={{fontFamily: serifI, fontStyle: 'italic', fontSize: 34, color: '#fff'}}>keeps painting</span>
        <span style={{fontFamily: mono, fontWeight: 700, fontSize: 30, color: '#fff', textShadow: '0 0 14px rgba(255,255,255,.55)'}}>HOUR {String(Math.min(L.doneH, Math.floor(L.h))).padStart(2, '0')}</span>
      </div>
      <div style={{...labelBase, left: 1030, opacity: ent(0.6)}}>
        <span style={{fontFamily: serifI, fontStyle: 'italic', fontSize: 34, color: 'rgba(255,120,135,0.98)'}}>adds 3 helpers</span>
        <span style={{fontFamily: mono, fontWeight: 700, fontSize: 30, color: '#ffd6dc', textShadow: '0 0 14px rgba(255,31,61,.85)', transform: `translateX(${Math.sin(t * 40) * 2.5 * R.wJ}px)`}}>HOUR {String(Math.min(R.doneH, Math.floor(R.h))).padStart(2, '0')}</span>
      </div>
      {t >= L.doneT && (
        <div style={{position: 'absolute', left: 280, top: 196, width: 420, height: 56, borderRadius: 28, background: '#f7f7fa', color: '#14060a', fontFamily: sans, fontWeight: 600, fontSize: 27, letterSpacing: 2,
          display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp(bl, 0, 1), transform: `scale(${0.85 + 0.15 * clamp(bl, 0, 1.1)})`, boxShadow: '0 0 26px rgba(255,255,255,.55)'}}>1 PAINTER · 8 HOURS ✓</div>
      )}
      {t >= R.doneT && (
        <>
          <div style={{position: 'absolute', left: 1230, top: 196, width: 440, height: 56, borderRadius: 28, background: 'rgba(50,0,10,0.96)', border: `2px solid ${RED}`, color: '#fff', fontFamily: sans, fontWeight: 600, fontSize: 27, letterSpacing: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: clamp(br, 0, 1), transform: `scale(${0.85 + 0.15 * clamp(br, 0, 1.1)})`, boxShadow: '0 0 22px rgba(255,31,61,.8)'}}>4 PAINTERS · 11 HOURS</div>
          <div style={{position: 'absolute', left: 1380, top: 268 - 16 * lateK, width: 140, height: 40, borderRadius: 20, background: RED, color: '#fff', fontFamily: mono, fontWeight: 700, fontSize: 24,
            display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: lateK, transform: `scale(${0.8 + 0.2 * lateK})`, boxShadow: '0 0 22px rgba(255,31,61,.9)'}}>+3 HOURS</div>
        </>
      )}
    </AbsoluteFill>
  );
};

export const BrooksLaw3D: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const finalIn = easeIO(clamp((t - 12.6) / 1.0, 0, 1));
  const fadeOut = interpolate(t, [DURATION - 1.3, DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const intro = easeOut(t / 1.2);
  const stageOpacity = interpolate(finalIn, [0, 1], [1, 0.18]);
  return (
    <AbsoluteFill style={{background: '#0a0406', opacity: fadeOut, overflow: 'hidden'}}>
      <style>{fontCss}</style>
      <Audio src={staticFile('audio.wav')} />
      <Background t={t} />
      <Particles t={t} />
      <AbsoluteFill style={{opacity: stageOpacity, filter: `blur(${finalIn * 8}px)`}}>
        <Atmos t={t} />
        <ThreeCanvas width={1920} height={1080} shadows camera={{fov: 32, position: [0, 4.2, 22.8]}} gl={{antialias: true, alpha: true}}>
          <Scene t={t} />
        </ThreeCanvas>
        <HUD t={t} />
        <div style={{position: 'absolute', top: 52, left: 0, right: 0, textAlign: 'center', opacity: intro}}>
          <div style={{fontFamily: sans, fontWeight: 300, fontSize: 26, letterSpacing: interpolate(intro, [0, 1], [34, 14]), color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase', filter: `blur(${(1 - intro) * 8}px)`}}>
            How <span style={{color: RED, fontWeight: 600, textShadow: '0 0 18px rgba(255,31,61,.8)'}}>Brooks's Law</span> works
          </div>
          <div style={{margin: '16px auto 0', width: interpolate(intro, [0, 1], [0, 280]), height: 2, background: `linear-gradient(90deg, transparent, ${RED}, transparent)`}} />
        </div>
      </AbsoluteFill>
      <Bokeh t={t} />
      <Cap from={0.9} to={3.4} t={t} lines={[[{t: 'Same fence.'}, {t: 'Both behind schedule.', r: true}]]} />
      <Cap from={3.4} to={6.4} t={t} lines={[[{t: 'One gets 3 extra painters…'}], [{t: 'so he'}, {t: 'stops to train them.', r: true}]]} />
      <Cap from={6.4} to={9.2} t={t} lines={[[{t: 'Then they get in'}, {t: "each other's way.", r: true}]]} />
      <Cap from={9.2} to={12.8} t={t} lines={[[{t: 'The painter working alone'}, {t: 'finishes first.', r: true}]]} />
      {t > 12.5 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
          <div>
            <Words text="Adding people to a late project" start={12.9} t={t} size={92} />
            <div style={{height: 6}} />
            <Words text="makes it later." start={14.0} t={t} size={124} color={RED} glow weight={600} gap={0.16} />
            <div style={{margin: '46px auto 0', width: 200 * easeOut((t - 15) / 1.0), height: 2, background: `linear-gradient(90deg, transparent, ${RED}, transparent)`}} />
            <div style={{marginTop: 26, fontFamily: sans, fontWeight: 300, fontSize: 24, letterSpacing: 6, color: 'rgba(255,255,255,0.65)', opacity: easeOut((t - 16) / 0.9), transform: `translateY(${(1 - easeOut((t - 16) / 0.9)) * 12}px)`, textTransform: 'uppercase'}}>
              Fred Brooks · The Mythical Man-Month (1975)
            </div>
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.09, mixBlendMode: 'overlay', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
