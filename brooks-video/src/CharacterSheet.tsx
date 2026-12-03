import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fontCss, useFonts, sans, mono, GRAIN} from './BrooksLaw';
import {Puppet as PuppetPainter, base, walk, joints, P3, Limb} from './Puppet25D';
import {PuppetPro} from './PuppetPro';

const RED = '#ff1f3d';
const L = (s: number, ab: number, s2: number, ab2: number, fp = 0): Limb => ({s, ab, s2, ab2, fp});
const TAU = Math.PI * 2;

// ---------- looping poses (period 2 s) ----------
const idle = (u: number): P3 => {
  const b = Math.sin(u);
  return {...base(0), lean: 1 + b, hPitch: b * 1.5, armR: L(3 + b, 8, 8 + b * 2, 5), armL: L(3 - b, 8, 8 - b * 2, 5), legR: L(0, 4, 0, 3), legL: L(0, 4, 0, 3)};
};
const run = (yaw: number, phi: number): P3 => {
  const leg = (ph: number) => {
    const th = 8 + 40 * Math.sin(ph);
    const knee = 14 + 100 * Math.pow(Math.max(0, Math.cos(ph + Math.PI / 6)), 1.3);
    return L(th, 3, th - knee, 2, Math.cos(ph) > 0 && Math.sin(ph) < 0 ? -20 : 0);
  };
  const sR = Math.sin(phi);
  return {
    ...base(yaw), lean: 15, twist: -10 * sR, ptwist: 10 * sR, hPitch: -10,
    legR: leg(phi), legL: leg(phi + Math.PI),
    armR: L(-46 * sR, 10, -46 * sR + 96, 4), armL: L(46 * sR, 10, 46 * sR + 96, 4),
  };
};
const paint = (u: number): P3 => {
  const k = 0.5 - 0.5 * Math.cos(u * 2);
  return {
    ...base(168), lean: 4 - k * 8, twist: 8, ptwist: 2, hPitch: 6 + k * 22, side: 2,
    armR: L(118 + k * 44, 26, 132 + k * 40, 8), armL: L(112 + k * 44, -6, 128 + k * 40, -18),
    legR: L(6, 7, 2, 4), legL: L(-8, 7, -12, 4, 6),
  };
};
const teach = (u: number): P3 => {
  const j = Math.max(0, Math.sin(u * 2)) ** 2;
  return {
    ...base(4), lean: 2 + j * 2, twist: 4, hYaw: -22, hPitch: 2,
    armL: L(4, 86 - j * 4, 4, 88), armR: L(4, 10, 10, 6),
    legR: L(0, 4, 0, 3), legL: L(0, 6, 0, 4),
  };
};
const confused = (u: number): P3 => {
  const w = Math.sin(u * 2);
  return {
    ...base(0), lean: 1, side: -3 + w, hRoll: 12 + w * 6, hPitch: -3,
    armR: L(150 + w * 4, 55, 197 + w * 6, -55), armL: L(2, 9, 18, 4),
    legR: L(0, 4, 0, 3), legL: L(-2, 7, -3, 5),
  };
};
const proud = (u: number): P3 => {
  const b = Math.sin(u * 2);
  return {
    ...base(0), lean: -5 - b, hPitch: 8 + b * 2,
    armR: L(-12, 42, 16, -46), armL: L(-12, 42, 16, -46),
    legR: L(0, 9, 0, 6), legL: L(0, 9, 0, 6),
  };
};

// ---------- ui ----------
export const Panel: React.FC<{x: number; y: number; w: number; h: number; title: string}> = ({x, y, w, h, title}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26,
    border: '1.5px solid rgba(255,60,85,0.22)', background: 'linear-gradient(180deg, rgba(255,40,70,0.05), rgba(0,0,0,0.12))',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)'}}>
    <div style={{position: 'absolute', left: 40, top: 22, padding: '8px 16px', borderRadius: 30, background: 'linear-gradient(180deg,#e0142f,#a80d22)',
      fontFamily: sans, fontWeight: 600, fontSize: 22, color: '#fff', boxShadow: '0 6px 18px rgba(255,20,50,0.25)'}}>{title}</div>
  </div>
);
export const Lbl: React.FC<{x: number; y: number; t: string; sub: string}> = ({x, y, t, sub}) => (
  <div style={{position: 'absolute', left: x - 120, top: y, width: 240, textAlign: 'center', fontFamily: sans}}>
    <div style={{fontWeight: 600, fontSize: 22, color: '#fff'}}>{t}</div>
    <div style={{fontWeight: 300, fontSize: 18, color: '#d9c6ca', marginTop: 2}}>{sub}</div>
  </div>
);

export const CharacterSheet: React.FC<{look?: 'painter' | 'pro'}> = ({look = 'painter'}) => {
  useFonts();
  const Puppet = look === 'pro' ? PuppetPro : PuppetPainter;
  const frame = useCurrentFrame();
  const t = frame / 30;
  const u = (t / 2) * TAU; // one loop every 2 s
  const SC = 1.12;

  const turn: [string, number][] = [['Front', 0], ['3/4 Front', 45], ['Side', 90], ['3/4 Back', 135], ['Back', 180]];
  const tx = [195, 395, 595, 795, 995];

  const lib: {name: string; P: P3}[] = [
    {name: 'Idle', P: idle(u)},
    {name: 'Walk', P: walk(58, u * 2)},
    {name: 'Run', P: run(66, u * 3)},
    {name: 'Paint', P: paint(u)},
    {name: 'Teach / Point', P: teach(u)},
    {name: 'Confused', P: confused(u)},
    {name: 'Proud', P: proud(u)},
  ];
  const lx = [170, 410, 660, 920, 1220, 1480, 1730];
  const LY = 930, TY = 450;

  // rig
  const tpose: P3 = {...base(0), armR: L(0, 86, 0, 88), armL: L(0, 86, 0, 88), legR: L(0, 6, 0, 4), legL: L(0, 6, 0, 4)};
  const J = joints(tpose);
  const RX = 1330, RY = 512, RS = 1.45;
  const rp = (q: {x: number; y: number}) => ({x: RX + q.x * RS, y: RY + q.y * RS});
  const bones: [keyof typeof J, keyof typeof J][] = [
    ['head', 'neck'], ['neck', 'pel'], ['neck', 'shR'], ['shR', 'elR'], ['elR', 'haR'], ['neck', 'shL'], ['shL', 'elL'], ['elL', 'haL'],
    ['pel', 'hiR'], ['hiR', 'knR'], ['knR', 'anR'], ['pel', 'hiL'], ['hiL', 'knL'], ['knL', 'anL'],
  ];

  // paint prop: roller pressed on a wall
  const PJ = joints(lib[3].P);
  const px = lx[3], ps = SC;
  const hand = {x: px + PJ.haR.x * ps, y: LY + PJ.haR.y * ps};
  const hand2 = {x: px + PJ.haL.x * ps, y: LY + PJ.haL.y * ps};
  const mid = {x: (hand.x + hand2.x) / 2, y: (hand.y + hand2.y) / 2};
  const roll = {x: px + 30, y: mid.y - 50};
  const WL = px - 125, WR = px + 125, WT = LY - 330, WB = LY - 22;
  const k = 0.5 - 0.5 * Math.cos(u * 2);

  return (
    <AbsoluteFill>
      <style>{fontCss}</style>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 80% at 50% 35%, #2c0710 0%, #1a0409 55%, #0c0205 100%)'}} />
      <div style={{position: 'absolute', left: 72, top: 18, fontFamily: sans, fontWeight: 600, fontSize: look === 'pro' ? 44 : 52, color: '#fff', transform: 'skewX(-9deg)', letterSpacing: -0.5}}>
        {look === 'pro' ? 'The Professional' : 'The Painter'} — <span style={{color: RED}}>2D Character System</span>
      </div>
      <div style={{position: 'absolute', right: 52, top: 36, fontFamily: sans, fontWeight: 300, fontSize: 17, letterSpacing: 3, color: '#cdb9bd'}}>
        VECTOR 2D &nbsp;&nbsp;|&nbsp;&nbsp; SKELETAL RIG &nbsp;&nbsp;|&nbsp;&nbsp; MULTI-ANGLE &nbsp;&nbsp;|&nbsp;&nbsp; <span style={{color: '#fff', fontWeight: 600}}>ANIMATION READY</span>
      </div>

      <Panel x={28} y={92} w={1066} h={455} title="Character Turnaround (Multi-Angle)" />
      <Panel x={1122} y={92} w={770} h={455} title="Skeletal Rig (2D)" />
      <Panel x={28} y={573} w={1864} h={460} title="Animation Library (Examples)" />

      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="wall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c8102e" /><stop offset="0.75" stopColor="#7a0a1c" /><stop offset="1" stopColor="#7a0a1c" stopOpacity="0" /></linearGradient>
          <linearGradient id="wallDry" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4a0a14" /><stop offset="1" stopColor="#4a0a14" stopOpacity="0" /></linearGradient>
          <linearGradient id="rollG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ff5a70" /><stop offset="0.5" stopColor="#ff1f3d" /><stop offset="1" stopColor="#a3001b" /></linearGradient>
        </defs>

        {turn.map(([, yaw], i) => <Puppet key={i} id={`t${i}`} P={{...base(yaw), legR: L(0, 4, 0, 3), legL: L(0, 4, 0, 3)}} x={tx[i]} y={TY} scale={SC} />)}

        {/* rig */}
        <g opacity={0.92}><Puppet id="rig" P={tpose} x={RX} y={RY} scale={RS} /></g>
        {bones.map(([a, b], i) => {
          const A = rp(J[a]), B = rp(J[b]);
          return <line key={i} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={RED} strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />;
        })}
        {(Object.keys(J) as (keyof typeof J)[]).map((key, i) => {
          const A = rp(J[key]);
          return <g key={i}><circle cx={A.x} cy={A.y} r={7} fill="#fff" stroke={RED} strokeWidth={3} /><circle cx={A.x} cy={A.y} r={2.4} fill={RED} /></g>;
        })}

        {/* wall in front of the painter (we see the painter from behind) */}
        <rect x={WL} y={WT} width={WR - WL} height={WB - WT} rx={6} fill="url(#wallDry)" stroke="rgba(255,80,100,0.15)" />
        <rect x={WL} y={WT} width={roll.x - 34 - WL} height={WB - WT} rx={6} fill="url(#wall)" />
        <rect x={roll.x - 34} y={roll.y - 8} width={68} height={WB - roll.y + 8} fill="url(#wall)" />
        <rect x={roll.x - 34} y={roll.y - 8} width={68} height={10} fill="#ff4a62" opacity={0.7} />
        {[1, 2, 3].map((i) => <line key={i} x1={WL} y1={WT + i * 77} x2={WR} y2={WT + i * 77} stroke="#000" strokeOpacity={0.18} />)}
        {/* roller: further from camera than the hands, so drawn before the puppet */}
        <g>
          <path d={`M${hand.x},${hand.y} L${roll.x},${roll.y + 20}`} stroke="#2b1a1f" strokeWidth={7} strokeLinecap="round" />
          <path d={`M${roll.x},${roll.y + 20} L${roll.x},${roll.y + 12} M${roll.x - 30},${roll.y + 12} L${roll.x + 30},${roll.y + 12}`} stroke="#9a9aa8" strokeWidth={4} strokeLinecap="round" fill="none" />
          <rect x={roll.x - 34} y={roll.y - 10} width={68} height={22} rx={11} fill="url(#rollG)" />
        </g>

        {lib.map(({P}, i) => <Puppet key={i} id={`l${i}`} P={P} x={lx[i]} y={LY} scale={SC} />)}

        {/* run speed lines */}
        {[0, 1, 2, 3].map((i) => {
          const off = ((t * 3 + i * 0.27) % 1);
          const y = LY - 210 + i * 40;
          const x = lx[2] - 55 - off * 50;
          return <line key={i} x1={x - 55 + i * 8} y1={y} x2={x} y2={y} stroke="#ffffff" strokeOpacity={0.25 * (1 - off) + 0.05} strokeWidth={3} strokeLinecap="round" />;
        })}

        {/* confused: question mark + ticks */}
        {(() => {
          const hx = lx[5] + joints(lib[5].P).head.x * SC, hy = LY + joints(lib[5].P).head.y * SC;
          const bob = Math.sin(u * 2) * 4;
          return (
            <g>
              <text x={hx + 34} y={hy - 34 + bob} fontFamily="INT6, sans-serif" fontWeight={600} fontSize={54} fill={RED}>?</text>
              {[-1, 0, 1].map((j) => {
                const a = (-130 + j * 22) * Math.PI / 180;
                return <line key={j} x1={hx + Math.cos(a) * 42} y1={hy + Math.sin(a) * 42} x2={hx + Math.cos(a) * 54} y2={hy + Math.sin(a) * 54} stroke={RED} strokeWidth={3} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(u * 2 + j)} />;
              })}
            </g>
          );
        })()}

        {/* proud: burst lines */}
        {(() => {
          const hx = lx[6] + joints(lib[6].P).head.x * SC, hy = LY + joints(lib[6].P).head.y * SC;
          const p = 0.5 + 0.5 * Math.sin(u * 2);
          return [-1, 1].flatMap((sd) => [-24, 0, 24].map((d, j) => {
            const a = ((sd > 0 ? 0 : 180) + d * sd) * Math.PI / 180;
            const r0 = 46 + p * 6, r1 = r0 + 16;
            return <line key={`${sd}${j}`} x1={hx + Math.cos(a) * r0} y1={hy + Math.sin(a) * r0} x2={hx + Math.cos(a) * r1} y2={hy + Math.sin(a) * r1} stroke={RED} strokeWidth={3} strokeLinecap="round" />;
          }));
        })()}
      </svg>

      {/* checklist */}
      {['Seamless Body', 'Bone Rig (2D)', 'Smooth Deformation', 'Multiple Animation', 'Remotion Ready'].map((s, i) => (
        <div key={i} style={{position: 'absolute', left: 1580, top: 168 + i * 62, display: 'flex', alignItems: 'center', gap: 18, fontFamily: sans, fontWeight: 300, fontSize: 23, color: '#fff'}}>
          <div style={{width: 30, height: 30, borderRadius: 15, background: 'linear-gradient(180deg,#e0142f,#9c0b20)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={16} height={16} viewBox="0 0 16 16"><path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          {s}
        </div>
      ))}

      {turn.map(([n, yaw], i) => <Lbl key={i} x={tx[i]} y={TY + 18} t={n} sub={`${yaw}°`} />)}
      {lib.map(({name}, i) => <Lbl key={i} x={lx[i]} y={LY + 18} t={name} sub="(loop)" />)}
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.05, mixBlendMode: 'overlay'}} />
      <span style={{display: 'none', fontFamily: mono}} />
    </AbsoluteFill>
  );
};

// turntable preview: walks in place while the camera orbits 360°
export const Turntable: React.FC<{look?: 'painter' | 'pro'}> = ({look = 'painter'}) => {
  useFonts();
  const Puppet = look === 'pro' ? PuppetPro : PuppetPainter;
  const frame = useCurrentFrame();
  const t = frame / 30;
  const yaw = (t / 6) * 360;
  const phi = t * Math.PI * 2 * 0.95;
  return (
    <AbsoluteFill>
      <style>{fontCss}</style>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 40%, #3a0710 0%, #1c0408 55%, #0b0204 100%)'}} />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Puppet id="tt" P={walk(yaw, phi)} x={960} y={850} scale={2.6} />
      </svg>
      <div style={{position: 'absolute', left: 90, top: 60, fontFamily: mono, fontSize: 18, letterSpacing: 4, color: '#ff4a62'}}>
        TURNTABLE · {String(Math.round(yaw % 360)).padStart(3, '0')}°
      </div>
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.06, mixBlendMode: 'overlay'}} />
    </AbsoluteFill>
  );
};
