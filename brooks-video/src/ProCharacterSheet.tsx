import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {fontCss, useFonts, sans, mono, GRAIN} from './BrooksLaw';
import {Panel, Lbl} from './CharacterSheet';
import {ProVecFigure} from './ProVec';
import {ProFigure as ProFigureCut, ProPose, ProView, proPlace, proIdle, proWalk, proRun, proLoco, proPaint, proTeach, proConfused, proProud, proT, viewBlend} from './ProRig';
import {WALK, RUN, groundSpeed, easeInOut, clamp} from './ProMotion';

const RED = '#ff1f3d';
const TAU = Math.PI * 2;

export const ProCharacterSheet: React.FC<{vec?: boolean}> = ({vec = false}) => {
  useFonts();
  const ProFigure = vec ? ProVecFigure : ProFigureCut;
  const frame = useCurrentFrame();
  const t = frame / 30;
  const u = (t / 2) * TAU; // one loop every 2 s
  const SC = 0.85;

  const turn: [string, ProView, number][] = [['Front', 'front', 0], ['3/4 Front', 'q_front', 45], ['Side', 'side', 90], ['3/4 Back', 'q_back', 135], ['Back', 'back', 180]];
  const tx = [195, 395, 595, 795, 995];
  const TY = 455;

  const lib: {name: string; view: ProView; P: ProPose}[] = [
    {name: 'Idle', view: 'front', P: proIdle(u)},
    {name: 'Walk', view: 'side', P: proWalk(u * 2)},
    {name: 'Run', view: 'side', P: proRun(u * 3)},
    {name: 'Paint', view: 'back', P: proPaint(u)},
    {name: 'Teach / Point', view: 'q_front', P: proTeach(u)},
    {name: 'Confused', view: 'front', P: proConfused(u)},
    {name: 'Proud', view: 'front', P: proProud(u)},
  ];
  const lx = [170, 410, 660, 920, 1200, 1480, 1730];
  const LY = 960;

  // rig panel
  const RX = 1330, RY = 528, RS = 1.0;
  const rig = proPlace('front', proT, RX, RY, RS);
  const J = rig.fk;
  const bones: [string, string][] = [
    ['headTop', 'neck'], ['neck', 'pel'], ['neck', 'shA'], ['shA', 'elA'], ['elA', 'haA'], ['neck', 'shB'], ['shB', 'elB'], ['elB', 'haB'],
    ['pel', 'hiA'], ['hiA', 'knA'], ['knA', 'anA'], ['pel', 'hiB'], ['hiB', 'knB'], ['knB', 'anB'],
  ];
  const dots = ['headTop', 'neck', 'pel', 'shA', 'elA', 'wrA', 'shB', 'elB', 'wrB', 'hiA', 'knA', 'anA', 'hiB', 'knB', 'anB'];

  // paint: roller pole held in both hands, wall in front of him
  const pp = proPlace('back', lib[3].P, lx[3], LY, SC);
  const hB = pp.map(pp.fk.haB);
  const mid = {x: hB.x, y: hB.y};
  const roll = {x: mid.x + 14, y: mid.y - 40};
  const WL = lx[3] - 125, WR = lx[3] + 125, WT = LY - 368, WB = LY - 22;

  // confused / proud markers follow the head
  const headPt = (i: number) => {
    const q = proPlace(lib[i].view, lib[i].P, lx[i], LY, SC);
    return q.map(q.fk.headTop);
  };

  // turntable loop in the turnaround panel corner? keep panel static like the reference

  return (
    <AbsoluteFill>
      <style>{fontCss}</style>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 80% at 50% 35%, #2c0710 0%, #1a0409 55%, #0c0205 100%)'}} />
      <div style={{position: 'absolute', left: 72, top: 18, fontFamily: sans, fontWeight: 600, fontSize: 44, color: '#fff', transform: 'skewX(-9deg)', letterSpacing: -0.5}}>
        The Professional — <span style={{color: RED}}>2D Character System</span>
      </div>
      <div style={{position: 'absolute', right: 52, top: 36, fontFamily: sans, fontWeight: 300, fontSize: 17, letterSpacing: 3, color: '#cdb9bd'}}>
        {vec ? 'VECTOR 2D' : 'CUT-OUT 2D'} &nbsp;&nbsp;|&nbsp;&nbsp; SKELETAL RIG &nbsp;&nbsp;|&nbsp;&nbsp; MULTI-ANGLE &nbsp;&nbsp;|&nbsp;&nbsp; <span style={{color: '#fff', fontWeight: 600}}>ANIMATION READY</span>
      </div>

      <Panel x={28} y={92} w={1066} h={455} title="Character Turnaround (Multi-Angle)" />
      <Panel x={1122} y={92} w={770} h={455} title="Skeletal Rig (2D)" />
      <Panel x={28} y={573} w={1864} h={480} title="Animation Library (Examples)" />

      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="wall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c8102e" /><stop offset="0.75" stopColor="#7a0a1c" /><stop offset="1" stopColor="#7a0a1c" stopOpacity="0" /></linearGradient>
          <linearGradient id="wallDry" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4a0a14" /><stop offset="1" stopColor="#4a0a14" stopOpacity="0" /></linearGradient>
          <radialGradient id="shadow"><stop offset="0" stopColor="#000" stopOpacity="0.45" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        </defs>

        {turn.map(([, v], i) => (
          <g key={i}>
            <ellipse cx={tx[i]} cy={TY} rx={52} ry={9} fill="url(#shadow)" />
            <ProFigure view={v} P={{}} x={tx[i]} y={TY} scale={SC} />
          </g>
        ))}

        {/* rig */}
        <ellipse cx={RX} cy={RY} rx={70} ry={11} fill="url(#shadow)" />
        <g opacity={0.9}><ProFigure view="front" P={proT} x={RX} y={RY} scale={RS} /></g>
        {bones.map(([a, b], i) => {
          const A = rig.map(J[a]), B = rig.map(J[b]);
          return <line key={i} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={RED} strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />;
        })}
        {dots.map((key, i) => {
          const A = rig.map(J[key]);
          return <g key={i}><circle cx={A.x} cy={A.y} r={7} fill="#fff" stroke={RED} strokeWidth={3} /><circle cx={A.x} cy={A.y} r={2.4} fill={RED} /></g>;
        })}

        {/* wall in front of the painter (seen from behind) */}
        <rect x={WL} y={WT} width={WR - WL} height={WB - WT} rx={6} fill="url(#wallDry)" stroke="rgba(255,80,100,0.15)" />
        <rect x={WL} y={WT} width={roll.x - 34 - WL} height={WB - WT} rx={6} fill="url(#wall)" />
        <rect x={roll.x - 34} y={roll.y - 8} width={68} height={WB - roll.y + 8} fill="url(#wall)" />
        <rect x={roll.x - 34} y={roll.y - 8} width={68} height={10} fill="#ff4a62" opacity={0.7} />
        {[1, 2, 3].map((i) => <line key={i} x1={WL} y1={WT + i * 82} x2={WR} y2={WT + i * 82} stroke="#000" strokeOpacity={0.18} />)}
        <g>
          <path d={`M${mid.x},${mid.y + 6} L${roll.x},${roll.y + 20}`} stroke="#2b1a1f" strokeWidth={7} strokeLinecap="round" />
          <path d={`M${roll.x},${roll.y + 20} L${roll.x},${roll.y + 12} M${roll.x - 30},${roll.y + 12} L${roll.x + 30},${roll.y + 12}`} stroke="#9a9aa8" strokeWidth={4} strokeLinecap="round" fill="none" />
          <rect x={roll.x - 34} y={roll.y - 10} width={68} height={22} rx={11} fill="#f4f4f6" stroke={RED} strokeWidth={3} />
        </g>

        {lib.map(({view, P}, i) => (
          <g key={i}>
            <ellipse cx={lx[i]} cy={LY} rx={50} ry={8} fill="url(#shadow)" />
            <ProFigure view={view} P={P} x={lx[i]} y={LY} scale={SC} />
          </g>
        ))}

        {/* ground ticks scroll at the planted-foot speed: a locked foot stays on the same tick */}
        {([[1, WALK, 30], [2, RUN, 20]] as const).map(([i, G, fpc]) => {
          const sp = (groundSpeed(G) / fpc) * SC, gap = 46, off = (((-frame * sp) % gap) + gap) % gap;
          return [-3, -2, -1, 0, 1, 2, 3, 4].map((n) => {
            const x = lx[i] - 140 + n * gap + off;
            const a = clamp(1 - Math.abs(x - lx[i]) / 150);
            return <line key={`${i}${n}`} x1={x} y1={LY + 1} x2={x} y2={LY + 7} stroke="#ffffff" strokeOpacity={0.35 * a} strokeWidth={2} strokeLinecap="round" />;
          });
        })}

        {/* run speed lines */}
        {[0, 1, 2, 3].map((i) => {
          const off = (t * 3 + i * 0.27) % 1;
          const y = LY - 230 + i * 40;
          const x = lx[2] - 60 - off * 50;
          return <line key={i} x1={x - 55 + i * 8} y1={y} x2={x} y2={y} stroke="#ffffff" strokeOpacity={0.25 * (1 - off) + 0.05} strokeWidth={3} strokeLinecap="round" />;
        })}

        {/* confused: question mark */}
        {(() => {
          const h = headPt(5);
          const bob = Math.sin(u * 2) * 4;
          return <text x={h.x + 38} y={h.y + 12 + bob} fontFamily="INT6, sans-serif" fontWeight={600} fontSize={54} fill={RED}>?</text>;
        })()}

        {/* proud: burst lines */}
        {(() => {
          const h = headPt(6);
          const c = {x: h.x, y: h.y + 30};
          const p = 0.5 + 0.5 * Math.sin(u * 2);
          return [-1, 1].flatMap((sd) => [-24, 0, 24].map((d, j) => {
            const a = ((sd > 0 ? 0 : 180) + d * sd) * Math.PI / 180;
            const r0 = 52 + p * 6, r1 = r0 + 16;
            return <line key={`${sd}${j}`} x1={c.x + Math.cos(a) * r0} y1={c.y + Math.sin(a) * r0} x2={c.x + Math.cos(a) * r1} y2={c.y + Math.sin(a) * r1} stroke={RED} strokeWidth={3} strokeLinecap="round" />;
          }));
        })()}
      </svg>

      {[vec ? 'Vector Redraw' : 'Cut From Your Sheet', 'Bone Rig (2D)', '5 Angles', 'Multiple Animation', 'Remotion Ready'].map((s, i) => (
        <div key={i} style={{position: 'absolute', left: 1580, top: 168 + i * 62, display: 'flex', alignItems: 'center', gap: 18, fontFamily: sans, fontWeight: 300, fontSize: 23, color: '#fff'}}>
          <div style={{width: 30, height: 30, borderRadius: 15, background: 'linear-gradient(180deg,#e0142f,#9c0b20)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={16} height={16} viewBox="0 0 16 16"><path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          {s}
        </div>
      ))}

      {turn.map(([n, , yaw], i) => <Lbl key={i} x={tx[i]} y={TY + 18} t={n} sub={`${yaw}°`} />)}
      {lib.map(({name}, i) => <Lbl key={i} x={lx[i]} y={LY + 14} t={name} sub="(loop)" />)}
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.05, mixBlendMode: 'overlay'}} />
      <span style={{display: 'none', fontFamily: mono}} />
    </AbsoluteFill>
  );
};

// turntable: stands, eases into a walk, turns 360 degrees with eased yaw while walking, then settles back to the idle it started
// from (so the clip loops). Views crossfade over a few degrees instead of swapping; the pose is one continuous function of time.
export const ProTurntable: React.FC<{vec?: boolean}> = ({vec = false}) => {
  useFonts();
  const ProFigure = vec ? ProVecFigure : ProFigureCut;
  const frame = useCurrentFrame();
  const {durationInFrames: T} = useVideoConfig();
  const walk = easeInOut(clamp(frame / 30)) * easeInOut(clamp((T - frame) / 30)); // 0 -> 1 -> 0
  const yaw = 360 * easeInOut(clamp((frame - 18) / (T - 36)));
  const vb = viewBlend(yaw);
  const phi = (frame / 30) * Math.PI * 2, uIdle = (frame / 60) * Math.PI * 2;
  const draw = (view: ProView, flip: boolean, opacity: number, key: string) => (
    <g key={key} opacity={opacity}>
      <ProFigure view={view} P={proLoco(uIdle, phi, walk, view, vb.proj)} x={960} y={900} scale={2.1} flip={flip} />
    </g>
  );
  const sq = 1 - 0.05 * Math.sin(Math.PI * vb.w); // slight narrowing while the views cross over: reads as turning
  return (
    <AbsoluteFill>
      <style>{fontCss}</style>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 40%, #3a0710 0%, #1c0408 55%, #0b0204 100%)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs><radialGradient id="sh"><stop offset="0" stopColor="#000" stopOpacity="0.5" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient></defs>
        <ellipse cx={960} cy={900} rx={150} ry={22} fill="url(#sh)" />
        <g transform={`translate(960 0) scale(${sq} 1) translate(-960 0)`}>
          {/* two-stage crossfade: the new view fades in over the old one (no see-through hole), then the old view fades out
              so nothing sticking out of the new silhouette vanishes in a single frame */}
          {draw(vb.a, vb.flipA, 1 - clamp(2 * vb.w - 1), 'a')}
          {vb.b && draw(vb.b, vb.flipB, clamp(2 * vb.w), 'b')}
        </g>
      </svg>
      <div style={{position: 'absolute', left: 90, top: 60, fontFamily: mono, fontSize: 18, letterSpacing: 4, color: '#ff4a62'}}>
        TURNTABLE · {String(Math.round(yaw % 360)).padStart(3, '0')}°
      </div>
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.06, mixBlendMode: 'overlay'}} />
    </AbsoluteFill>
  );
};

// frame-by-frame inspection strip: one gait cycle sampled every few frames, ground line, planted foot marked
export const ProGaitStrip: React.FC<{vec?: boolean; run?: boolean}> = ({vec = true, run = false}) => {
  useFonts();
  const ProFigure = vec ? ProVecFigure : ProFigureCut;
  const G = run ? RUN : WALK, fpc = run ? 20 : 30, n = 10, step = fpc / n;
  const x0 = 150, dx = 180, GY = 640;
  return (
    <AbsoluteFill>
      <style>{fontCss}</style>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 80% at 50% 35%, #2c0710 0%, #1a0409 55%, #0c0205 100%)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <line x1={40} y1={GY} x2={1880} y2={GY} stroke="#ff1f3d" strokeOpacity={0.5} strokeWidth={2} />
        {Array.from({length: n}, (_, i) => {
          const f = i * step, P = (run ? proRun : proWalk)((f / fpc) * Math.PI * 2);
          const x = x0 + i * dx, pl = proPlace('side', P, x, GY, 1.0);
          const planted = (['anA', 'anB'] as const).filter((k) => Math.abs(pl.map(pl.fk[k]).y - Math.max(pl.map(pl.fk.anA).y, pl.map(pl.fk.anB).y)) < 0.5);
          return (
            <g key={i}>
              <ProFigure view="side" P={P} x={x} y={GY} scale={1.0} />
              {planted.map((k) => <circle key={k} cx={pl.map(pl.fk[k]).x} cy={pl.map(pl.fk[k]).y} r={5} fill="#fff" stroke="#ff1f3d" strokeWidth={2.5} />)}
              <text x={x} y={GY + 46} fill="#cdb9bd" fontFamily={mono} fontSize={20} textAnchor="middle">f{Math.round(f)}</text>
            </g>
          );
        })}
        <text x={40} y={70} fill="#fff" fontFamily={sans} fontSize={40} fontWeight={600}>{run ? 'Run' : 'Walk'} cycle · {fpc} frames @ 30 fps · planted ankle marked</text>
      </svg>
    </AbsoluteFill>
  );
};

// big turnaround preview of the vector redraw
export const ProVecPreview: React.FC = () => {
  useFonts();
  const views: [string, ProView][] = [['Front', 'front'], ['3/4 Front', 'q_front'], ['Side', 'side'], ['3/4 Back', 'q_back'], ['Back', 'back']];
  return (
    <AbsoluteFill>
      <style>{fontCss}</style>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 80% at 50% 35%, #2c0710 0%, #1a0409 55%, #0c0205 100%)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs><radialGradient id="shadow"><stop offset="0" stopColor="#000" stopOpacity="0.45" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient></defs>
        {views.map(([, v], i) => (
          <g key={i}>
            <ellipse cx={230 + i * 365} cy={960} rx={110} ry={16} fill="url(#shadow)" />
            <ProVecFigure view={v} P={{}} x={230 + i * 365} y={960} scale={2.35} />
          </g>
        ))}
      </svg>
      {views.map(([n], i) => <Lbl key={i} x={230 + i * 365} y={985} t={n} sub="" />)}
    </AbsoluteFill>
  );
};
