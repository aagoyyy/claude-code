import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {continueRender, delayRender} from 'remotion';

import {FONT_B64} from './fontData';
export const fontCss = `
@font-face{font-family:PFD;src:url(data:font/woff2;base64,${FONT_B64.playfair}) format('woff2');font-weight:400 900;}
@font-face{font-family:PFDI;src:url(data:font/woff2;base64,${FONT_B64.playfairi}) format('woff2');font-weight:400;font-style:italic;}
@font-face{font-family:INT3;src:url(data:font/woff2;base64,${FONT_B64.inter300}) format('woff2');font-weight:300;}
@font-face{font-family:INT6;src:url(data:font/woff2;base64,${FONT_B64.inter600}) format('woff2');font-weight:600;}
@font-face{font-family:JBM;src:url(data:font/woff2;base64,${FONT_B64.jbm700}) format('woff2');font-weight:700;}`;
export const useFonts = () => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([
      document.fonts.load('400 30px PFD'), document.fonts.load('italic 400 30px PFDI'),
      document.fonts.load('300 30px INT3'), document.fonts.load('600 30px INT6'), document.fonts.load('700 30px JBM'),
    ]).catch(() => null).then(() => continueRender(handle));
  }, [handle]);
};
export const serif = 'PFD, Georgia, serif';
export const serifI = 'PFDI, Georgia, serif';
export const sans = 'INT3, INT6, Helvetica, Arial, sans-serif';
export const mono = 'JBM, monospace';


export const FPS = 30;
export const DURATION = 20;

export const RED = '#ff1f3d';
export const RED_D = '#7d0014';
export const WHITE = '#f7f7fa';
export const HOUR = 0.9;
export const T0 = 1.0;
export const PICKETS = 10;
export const PW = 62;
export const SP = 78;
export const FENCE_H = 190;
export const D = Math.PI / 180;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const smooth = (x: number, a: number, b: number) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
export const easeIO = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
export const hourAt = (t: number) => clamp((t - T0) / HOUR, 0, 11);

export const soloP = (h: number) => Math.min(PICKETS, h * 1.25);
export const helpP = (h: number) => {
  if (h < 3) return h * 1.25;
  if (h < 6) return 3.75;
  if (h < 8) return 3.75 + (h - 6) * 0.9;
  return Math.min(PICKETS, 3.75 + 1.8 + (h - 8) * ((PICKETS - 5.55) / 3));
};

// ---------- layout (pure, so we can sample it at t and t-dt for speed) ----------
const END_POS = [5.6 * SP, 7.2 * SP, 8.6 * SP];
export const layout = (tt: number, solo: boolean) => {
  const h = hourAt(tt);
  const p = solo ? soloP(h) : helpP(h);
  const mainX = 14 + Math.min(p, 9) * SP + PW / 2 - 50;
  const enter = easeIO(clamp((h - 2.6) / 1.4, 0, 1));
  const toJam = easeIO(clamp((h - 5.6) / 0.9, 0, 1));
  const spread = easeIO(clamp((h - 9) / 1.7, 0, 1));
  const jw = smooth(h, 5.9, 6.4) * (1 - smooth(h, 8.8, 9.3));
  const hx = [0, 1, 2].map((i) => {
    const from = PICKETS * SP + 170;
    const stand = mainX + 142 + i * 84;
    const a = from + (stand - from) * enter;
    const jamX = mainX + 62 * (i + 1) + Math.sin(tt * 6 + i * 2.1) * 11 * jw;
    const b = a + (jamX - a) * toJam;
    return b + (END_POS[i] - b) * spread;
  });
  return {h, p, mainX, hx};
};

// ---------- Glass picket ----------
export const Picket: React.FC<{x: number; fill: number; idx: number; dark?: boolean}> = ({x, fill, idx, dark}) => {
  const path = `M0,${FENCE_H} L0,26 L${PW / 2},0 L${PW},26 L${PW},${FENCE_H} Z`;
  const fh = FENCE_H * fill;
  return (
    <g transform={`translate(${x},0)`}>
      <path d={path} fill="url(#glass)" stroke="url(#rim)" strokeWidth={1.6} />
      <path d={`M7,${FENCE_H - 6} L7,30 L${PW / 2},9`} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={1.2} />
      {fill > 0 && (
        <g>
          <clipPath id={`c${idx}-${Math.round(x)}`}>
            <rect x={-8} y={FENCE_H - fh} width={PW + 16} height={fh + 2} />
          </clipPath>
          <g clipPath={`url(#c${idx}-${Math.round(x)})`}>
            <path d={path} fill={dark ? 'url(#neonDk)' : 'url(#neon)'} filter={dark ? 'url(#glowSm)' : 'url(#glow)'} />
            <path d={path} fill={dark ? 'url(#neonDk)' : 'url(#neon)'} />
            <path d={`M10,${FENCE_H} L10,30 L${PW / 2},12`} fill="none" stroke={dark ? 'rgba(255,150,160,0.3)' : 'rgba(255,235,238,0.75)'} strokeWidth={1.4} />
          </g>
        </g>
      )}
    </g>
  );
};

const Fence: React.FC<{p: number; dark?: boolean}> = ({p, dark}) => (
  <g>
    <rect x={-14} y={52} width={PICKETS * SP + 14} height={9} rx={4} fill="#0d0d10" stroke="rgba(255,31,61,0.3)" />
    <rect x={-14} y={132} width={PICKETS * SP + 14} height={9} rx={4} fill="#0d0d10" stroke="rgba(255,31,61,0.3)" />
    {Array.from({length: PICKETS}).map((_, i) => (
      <Picket key={i} x={i * SP} idx={i} fill={clamp(p - i, 0, 1)} dark={dark} />
    ))}
  </g>
);

// ---------- Pictogram rig ----------
export type Pose = {lean: number; head: number; drop: number; tA: number; kA: number; tB: number; kB: number; aA: number; eA: number; aB: number; eB: number};
export const KEYS: (keyof Pose)[] = ['lean', 'head', 'drop', 'tA', 'kA', 'tB', 'kB', 'aA', 'eA', 'aB', 'eB'];
export const mixPoses = (list: {w: number; p: Pose}[]): Pose => {
  const tot = list.reduce((a, b) => a + b.w, 0) || 1;
  const out: any = {};
  KEYS.forEach((k) => { out[k] = list.reduce((a, b) => a + b.p[k] * b.w, 0) / tot; });
  return out as Pose;
};
export const poseIdle = (t: number, s: number): Pose => ({
  lean: 1 + Math.sin(t * 1.3 + s) * 1, head: Math.sin(t * 0.9 + s) * 3, drop: Math.sin(t * 1.3 + s) * 0.8,
  tA: 5, kA: 4, tB: -4, kB: 3, aA: 10 + Math.sin(t * 1.1 + s) * 2, eA: 12, aB: -6, eB: 10,
});
export const poseWalk = (phi: number): Pose => ({
  lean: 4, head: 0, drop: 3 * Math.sin(phi) ** 2,
  tA: 26 * Math.sin(phi), kA: 6 + 38 * Math.max(0, Math.cos(phi)),
  tB: -26 * Math.sin(phi), kB: 6 + 38 * Math.max(0, -Math.cos(phi)),
  aA: -24 * Math.sin(phi) + 6, eA: 24, aB: 24 * Math.sin(phi) + 6, eB: 24,
});
const lerpPose = (a: Pose, b: Pose, k: number): Pose => {
  const o: any = {};
  KEYS.forEach((key) => { o[key] = a[key] + (b[key] - a[key]) * k; });
  return o as Pose;
};
const PK = (o: Partial<Pose>): Pose => ({lean: 0, head: 0, drop: 0, tA: 0, kA: 0, tB: 0, kB: 0, aA: 0, eA: 0, aB: 0, eB: 0, ...o});
// one full paint cycle = one "hour" (0.9s): dip into bucket -> load -> sweep up -> flick -> back down
const PAINT_KEYS: {u: number; p: Pose}[] = [
  {u: 0.00, p: PK({lean: 30, head: 12, drop: 17, tA: 42, kA: 58, tB: -26, kB: 44, aA: 8, eA: 14, aB: -34, eB: 22})},
  {u: 0.20, p: PK({lean: 16, head: 6, drop: 8, tA: 30, kA: 34, tB: -20, kB: 24, aA: 34, eA: 44, aB: -22, eB: 20})},
  {u: 0.38, p: PK({lean: 11, head: 0, drop: 4, tA: 22, kA: 18, tB: -16, kB: 12, aA: 56, eA: 30, aB: -10, eB: 14})},
  {u: 0.68, p: PK({lean: 2, head: -12, drop: -3, tA: 12, kA: 4, tB: -8, kB: 2, aA: 128, eA: 28, aB: 18, eB: 24})},
  {u: 0.80, p: PK({lean: 4, head: -9, drop: -1, tA: 14, kA: 6, tB: -10, kB: 4, aA: 136, eA: 44, aB: 14, eB: 22})},
  {u: 1.00, p: PK({lean: 30, head: 12, drop: 17, tA: 42, kA: 58, tB: -26, kB: 44, aA: 8, eA: 14, aB: -34, eB: 22})},
];
export const posePaint = (t: number, s: number): Pose => {
  const u = ((((t - T0) / HOUR + s * 0.31) % 1) + 1) % 1;
  let i = 0;
  while (i < PAINT_KEYS.length - 2 && u >= PAINT_KEYS[i + 1].u) i++;
  const a = PAINT_KEYS[i], b = PAINT_KEYS[i + 1];
  const k = easeIO(clamp((u - a.u) / (b.u - a.u), 0, 1));
  return lerpPose(a.p, b.p, k);
};
export const shuffle = (pose: Pose, phi: number, amp: number): Pose => ({
  ...pose,
  tA: pose.tA + amp * Math.sin(phi), kA: pose.kA + amp * 0.7 * Math.max(0, Math.cos(phi)),
  tB: pose.tB - amp * Math.sin(phi), kB: pose.kB + amp * 0.7 * Math.max(0, -Math.cos(phi)),
});
export const poseTeach = (t: number): Pose => ({
  lean: -1 + Math.sin(t * 1.6) * 1.5, head: 4, drop: Math.sin(t * 1.6) * 0.5,
  tA: 8, kA: 4, tB: -8, kB: 3,
  aA: 82 + Math.sin(t * 2.4) * 6, eA: 14, aB: 35 + Math.sin(t * 1.8) * 8, eB: 38,
});
export const poseJam = (t: number, s: number): Pose => ({
  lean: 7 * Math.sin(t * 6 + s * 2.1), head: -6, drop: 2 + Math.abs(Math.sin(t * 6 + s)) * 2,
  tA: 13 + 8 * Math.sin(t * 6 + s), kA: 12, tB: -13 - 8 * Math.sin(t * 6 + s), kB: 12,
  aA: 120 + 20 * Math.sin(t * 6 + s * 2), eA: 22, aB: 105 + 18 * Math.sin(t * 6 + s * 2 + 1.5), eB: 26,
});

export const LT = 36, LS = 36, LTORSO = 50, LUA = 28, LFA = 28;
export const dir = (a: number, L: number): [number, number] => [Math.sin(a * D) * L, Math.cos(a * D) * L];

const Person: React.FC<{x: number; pose: Pose; face: number; cap?: boolean; bucket?: number; scale?: number; fx?: boolean}> = ({x, pose, face, cap, bucket, scale = 1, fx = true}) => {
  const {lean, head, drop, tA, kA, tB, kB, aA, eA, aB, eB} = pose;
  const legPts = (th: number, k: number, hip: [number, number]) => {
    const K: [number, number] = [hip[0] + dir(th, LT)[0], hip[1] + dir(th, LT)[1]];
    const A: [number, number] = [K[0] + dir(th - k, LS)[0], K[1] + dir(th - k, LS)[1]];
    return {K, A};
  };
  const ext = (th: number, k: number) => Math.cos(th * D) * LT + Math.cos((th - k) * D) * LS;
  const hipY = -Math.max(ext(tA, kA), ext(tB, kB)) + drop;
  const hip: [number, number] = [0, hipY];
  const sh: [number, number] = [hip[0] + Math.sin(lean * D) * LTORSO, hip[1] - Math.cos(lean * D) * LTORSO];
  const hd: [number, number] = [sh[0] + Math.sin((lean + head) * D) * 24, sh[1] - Math.cos((lean + head) * D) * 24];
  const lA = legPts(tA, kA, hip), lB = legPts(tB, kB, hip);
  const arm = (ua: number, e: number) => {
    const E: [number, number] = [sh[0] + dir(ua, LUA)[0], sh[1] + dir(ua, LUA)[1]];
    const fa = ua + e;
    const H: [number, number] = [E[0] + dir(fa, LFA)[0], E[1] + dir(fa, LFA)[1]];
    return {E, H, fa};
  };
  const rA = arm(aA, eA), rB = arm(aB, eB);
  const limb = (pts: [number, number][], w: number, c: string) => (
    <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  );
  const foot = (A: [number, number], c: string) => limb([A, [A[0] + 13, A[1] + 1]], 9, c);
  const BACK = '#b9bac4';
  const bEnd: [number, number] = [rA.H[0] + dir(rA.fa, 16)[0], rA.H[1] + dir(rA.fa, 16)[1]];
  const bTip: [number, number] = [bEnd[0] + dir(rA.fa, 13)[0], bEnd[1] + dir(rA.fa, 13)[1]];
  return (
    <g transform={`translate(${x},${FENCE_H + 12}) scale(${face * scale},${scale})`} style={{filter: 'drop-shadow(0 0 7px rgba(255,255,255,0.22)) drop-shadow(0 2px 12px rgba(255,31,61,0.35))'}}>
      {fx && <ellipse cx={2} cy={2} rx={32} ry={5} fill="rgba(0,0,0,0.55)" />}
      {limb([hip, lB.K, lB.A], 11, BACK)}{foot(lB.A, BACK)}
      {limb([sh, rB.E, rB.H], 9, BACK)}
      {bucket && (
        <g transform="translate(40,0)" opacity={bucket}>
          <ellipse cx={0} cy={1} rx={16} ry={3.5} fill="rgba(0,0,0,0.5)" />
          <path d="M-13,-32 L13,-32 L10,0 L-10,0 Z" fill="#17171c" stroke={WHITE} strokeWidth={1.8} strokeLinejoin="round" />
          <ellipse cx={0} cy={-32} rx={13} ry={4} fill={RED} style={{filter: 'drop-shadow(0 0 6px rgba(255,31,61,.9))'}} />
          <path d="M-13,-32 Q0,-52 13,-32" fill="none" stroke={WHITE} strokeWidth={1.4} />
        </g>
      )}
      {limb([hip, sh], 24, WHITE)}
      <circle cx={hip[0]} cy={hip[1]} r={13} fill={WHITE} />
      {limb([hip, lA.K, lA.A], 11, WHITE)}{foot(lA.A, WHITE)}
      <circle cx={hd[0]} cy={hd[1]} r={16} fill={WHITE} />
      {cap && (
        <g transform={`translate(${hd[0]},${hd[1]}) rotate(${lean + head})`}>
          <path d="M-16,-2 A16,16 0 0 1 16,-2 Z" fill={RED} />
          <rect x={8} y={-6} width={15} height={5} rx={2.5} fill={RED} />
        </g>
      )}
      {limb([sh, rA.E, rA.H], 9, WHITE)}
      {limb([rA.H, bEnd], 3.6, '#d9d9df')}
      {limb([bEnd, bTip], 10, RED)}
    </g>
  );
};

const Bubble: React.FC<{x: number; y: number; text: string; t: number; danger?: boolean; a?: number}> = ({x, y, text, t, danger, a = 1}) => (
  <g transform={`translate(${x},${y + Math.sin(t * 3 + x) * 3})`} opacity={a}>
    <circle r={19} fill="rgba(10,6,8,0.85)" stroke={danger ? RED : 'rgba(255,255,255,0.7)'} strokeWidth={1.6} style={{filter: danger ? 'drop-shadow(0 0 8px rgba(255,31,61,.8))' : undefined}} />
    <text y={9} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={25} fill={danger ? RED : WHITE}>{text}</text>
  </g>
);

const Spark: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
  <g transform={`translate(${x},${y}) scale(${0.6 + k * 0.7})`} opacity={k}>
    {[0, 45, 90, 135].map((a) => (
      <line key={a} x1={-14} y1={0} x2={14} y2={0} transform={`rotate(${a})`} stroke="#fff" strokeWidth={2.4} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 6px #ff1f3d)'}} />
    ))}
  </g>
);

// ---------- Panel ----------
const CH = 500;
const Panel: React.FC<{mode: 'solo' | 'team'; t: number; x: number; delay: number}> = ({mode, t, x, delay}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const solo = mode === 'solo';
  const L0 = layout(t, solo);
  const Lp = layout(t - 1 / 30, solo);
  const {h, p, mainX} = L0;
  const doneH = solo ? 8 : 11;
  const doneT = T0 + HOUR * doneH;
  const done = t >= doneT;
  const wDone = smooth(t, doneT, doneT + 0.6);
  const badge = spring({frame: frame - Math.round(doneT * fps), fps, config: {damping: 20, stiffness: 120, mass: 0.9}});
  const training = !solo && h >= 3 && h < 6;
  const jamOn = !solo && h >= 6 && h < 9;

  // ---- main painter pose
  const wT = solo ? 0 : smooth(h, 2.9, 3.3) * (1 - smooth(h, 5.7, 6.1));
  const wJ = solo ? 0 : smooth(h, 6.0, 6.4) * (1 - smooth(h, 8.8, 9.3));
  const rest = Math.max(0, 1 - wT - wJ);
  const mainPose = mixPoses([
    {w: rest * (1 - wDone) + 0.0001, p: shuffle(posePaint(t, 0), mainX * 0.09, 9)},
    {w: rest * wDone, p: poseIdle(t, 0)},
    {w: wT, p: poseTeach(t)},
    {w: wJ, p: poseJam(t, 0)},
  ]);

  // ---- helpers
  const faceH = interpolate(h, [5.5, 6.05], [-1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const wP = smooth(h, 9.2, 9.8);
  const helperPose = (i: number): Pose => {
    const x0 = L0.hx[i];
    const speed = Math.abs(x0 - Lp.hx[i]) * 30;
    const ww = clamp(speed / 40, 0, 1);
    const phi = (faceH < 0 ? -1 : 1) * x0 * 0.075 + i * 0.5;
    const pp = wP * (1 - wDone);
    const jj = wJ;
    const idl = Math.max(0, 1 - jj - pp);
    return mixPoses([
      {w: ww + 0.0001, p: poseWalk(phi)},
      {w: (1 - ww) * idl, p: poseIdle(t + i * 0.8, i * 1.3)},
      {w: (1 - ww) * jj, p: poseJam(t, i + 1)},
      {w: (1 - ww) * pp, p: shuffle(posePaint(t, i + 1), x0 * 0.09 + i, 9)},
    ]);
  };
  const helpersIn = !solo && h >= 2.5;
  const nodAmt = training ? 1 : 0;

  const sheenX = ((t * 240 + (solo ? 0 : 520)) % 2400) - 600;
  const focus = interpolate(t, [3.4, 3.95, 5.9, 6.45], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const dim = solo ? focus : 0;
  const ent = easeOut((t - delay) / 1.1);
  const cid = `cc-${mode}`;

  const actors = (fx: boolean) => (
    <>
      {helpersIn && [0, 1, 2].map((i) => {
        const pose = helperPose(i);
        if (nodAmt) pose.head += Math.sin(t * 3.2 + i * 1.7) * 3 * nodAmt;
        return <Person key={i} x={L0.hx[i]} pose={pose} face={faceH} scale={0.97} fx={fx} bucket={clamp(wP * (1 - wDone) * 2, 0, 1)} />;
      })}
      <Person x={mainX} pose={mainPose} face={1} cap bucket={1} scale={1.02} fx={fx} />
      {fx && training && (
        <g transform={`translate(${mainX + 40},${-40})`} opacity={smooth(h, 3, 3.35) * (1 - smooth(h, 5.7, 6))}>
          <rect x={0} y={0} width={78} height={98} rx={10} fill="rgba(10,6,8,0.9)" stroke={RED} strokeWidth={2} style={{filter: 'drop-shadow(0 0 12px rgba(255,31,61,.6))'}} />
          <rect x={14} y={42} width={18} height={48} fill={RED} />
          <rect x={44} y={22} width={18} height={68} fill="rgba(255,255,255,0.85)" />
          <path d="M72,60 L72,24 M63,36 L72,24 L81,36" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      )}
      {fx && training && [0, 1, 2].map((i) => (
        <Bubble key={i} x={L0.hx[i]} y={FENCE_H - 168} text="?" t={t + i} a={smooth(h, 3.3 + i * 0.25, 3.7 + i * 0.25) * (1 - smooth(h, 5.7, 6))} />
      ))}
      {fx && jamOn && [0, 1, 2].map((i) => (
        <Bubble key={i} x={L0.hx[i]} y={FENCE_H - 176} text="!!" t={t + i * 0.7} danger a={smooth(h, 6.1 + i * 0.12, 6.5 + i * 0.12) * (1 - smooth(h, 8.8, 9.1))} />
      ))}
      {fx && jamOn && [-1, 0, 1].map((i) => {
        const xa = i === -1 ? mainX : L0.hx[i];
        const xb = L0.hx[i + 1];
        const k = Math.max(0, Math.sin(t * 6 + (i + 1) * 2.1 + 1.2));
        return <Spark key={i} x={(xa + xb) / 2 + 6} y={FENCE_H - 96} k={k > 0.8 ? (k - 0.8) * 5 : 0} />;
      })}
    </>
  );

  const flick = 0.5 + 0.5 * Math.sin(t * 9.5) * Math.sin(t * 3.1 + 1);
  const late = done && !solo;
  const lateK = smooth(t, doneT + 0.35, doneT + 0.9);
  return (
    <g transform={`translate(${x},${(1 - ent) * 46})`} style={{opacity: ent * (1 - dim * 0.5), filter: dim ? `blur(${dim * 2.5}px)` : undefined}}>
      <clipPath id={cid}><rect x={0} y={0} width={880} height={CH} rx={22} /></clipPath>
      {/* card */}
      <rect x={0} y={0} width={880} height={CH} rx={22} fill={solo ? 'url(#card)' : 'url(#cardR)'}
        stroke={solo ? (done ? '#fff' : 'rgba(255,255,255,0.4)') : (done || jamOn ? RED : 'rgba(255,31,61,0.55)')}
        strokeWidth={done || jamOn ? 2.4 : 1.5}
        style={{filter: solo ? (done ? 'drop-shadow(0 0 20px rgba(255,255,255,.45))' : undefined) : (jamOn ? `drop-shadow(0 0 ${10 + 14 * flick}px rgba(255,31,61,.75))` : done ? 'drop-shadow(0 0 18px rgba(255,31,61,.5))' : undefined)}} />
      <g clipPath={`url(#${cid})`}>
        {solo && <ellipse cx={mainX + 40 + 40} cy={330} rx={300} ry={190} fill="url(#spot)" opacity={0.55 + 0.25 * wDone} />}
        <rect x={sheenX} y={-40} width={160} height={CH + 80} fill="url(#sheen)" transform="skewX(-20)" opacity={solo ? 0.7 : 0.3} />
        {!solo && <rect x={0} y={0} width={880} height={CH} fill="url(#scan)" opacity={0.10 + 0.16 * wJ} />}
        {!solo && <rect x={0} y={0} width={880} height={CH} fill={RED} opacity={(0.03 + 0.09 * flick) * wJ} />}
        {!solo && <rect x={0} y={0} width={880} height={12} fill="url(#haz)" opacity={wJ * 0.9} />}
        {!solo && <rect x={0} y={CH - 12} width={880} height={12} fill="url(#haz)" opacity={wJ * 0.9} />}
      </g>
      <rect x={1} y={1} width={878} height={3} rx={2} fill="url(#topline)" opacity={solo ? 0.9 : 0.5} />
      <text x={36} y={58} fontFamily={serifI} fontStyle="italic" fontSize={32} fill={solo ? '#ffffff' : 'rgba(255,120,135,0.95)'}>{solo ? 'keeps painting' : 'adds 3 helpers'}</text>
      {!solo && jamOn && (
        <text x={846 + Math.sin(t * 40) * 2.5 * wJ} y={58} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={28} fill="rgba(255,31,61,0.7)">
          HOUR {String(Math.floor(h)).padStart(2, '0')}
        </text>
      )}
      <text x={846} y={58} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={28} fill={solo ? '#fff' : '#ffd6dc'} style={{filter: `drop-shadow(0 0 10px ${solo ? 'rgba(255,255,255,.55)' : 'rgba(255,31,61,.8)'})`}}>
        HOUR {String(Math.min(doneH, Math.floor(h))).padStart(2, '0')}
      </text>
      <line x1={36} y1={80} x2={844} y2={80} stroke={solo ? 'rgba(255,255,255,0.22)' : 'rgba(255,31,61,0.3)'} />
      <g transform="translate(40,200)">
        <line x1={-20} y1={FENCE_H + 12} x2={820} y2={FENCE_H + 12} stroke={solo ? 'rgba(255,255,255,0.4)' : 'rgba(255,31,61,0.35)'} />
        <g transform={`translate(0,${FENCE_H * 2 + 24}) scale(1,-1)`} opacity={0.22} mask="url(#fade)" style={{filter: 'blur(1.2px)'}}>
          <Fence p={p} dark={!solo} />
          {actors(false)}
        </g>
        <Fence p={p} dark={!solo} />
        {actors(true)}
      </g>
      {done && solo && (
        <g transform={`translate(440,122) scale(${0.85 + 0.15 * clamp(badge, 0, 1.1)})`} opacity={clamp(badge, 0, 1)}>
          <rect x={-215} y={-28} width={430} height={56} rx={28} fill="#f7f7fa" style={{filter: 'drop-shadow(0 0 20px rgba(255,255,255,.55))'}} />
          <text x={0} y={10} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={27} letterSpacing={2} fill="#14060a">1 PAINTER · 8 HOURS ✓</text>
        </g>
      )}
      {late && (
        <g>
          <g transform={`translate(440,122) scale(${0.85 + 0.15 * clamp(badge, 0, 1.1)})`} opacity={clamp(badge, 0, 1)}>
            <rect x={-225} y={-28} width={450} height={56} rx={28} fill="rgba(50,0,10,0.96)" stroke={RED} strokeWidth={2} style={{filter: 'drop-shadow(0 0 16px rgba(255,31,61,.8))'}} />
            <text x={0} y={10} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={27} letterSpacing={2} fill="#fff">4 PAINTERS · 11 HOURS</text>
          </g>
          <g transform={`translate(760,${122 + 70 - 18 * lateK}) scale(${0.8 + 0.2 * lateK})`} opacity={lateK}>
            <rect x={-72} y={-20} width={144} height={40} rx={20} fill={RED} style={{filter: 'drop-shadow(0 0 16px rgba(255,31,61,.9))'}} />
            <text x={0} y={8} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={24} fill="#fff">+3 HOURS</text>
          </g>
        </g>
      )}
    </g>
  );
};

// ---------- Typography ----------
export const Words: React.FC<{text: string; start: number; t: number; size: number; color?: string; glow?: boolean; weight?: number; gap?: number; exit?: [number, number]}> = ({text, start, t, size, color = '#f5f5f7', glow, weight = 400, gap = 0.085, exit}) => {
  const words = text.split(' ');
  const ex = exit ? 1 - smooth(t, exit[0], exit[1]) : 1;
  return (
    <div style={{display: 'block', fontFamily: serif, fontSize: size, fontWeight: weight, lineHeight: 1.22, color, whiteSpace: 'nowrap',
      opacity: ex, transform: `translateY(${(1 - ex) * -14}px)`, filter: `blur(${(1 - ex) * 6}px)`,
      textShadow: glow ? '0 0 38px rgba(255,31,61,.8), 0 0 90px rgba(255,31,61,.4)' : '0 4px 30px rgba(0,0,0,.7)'}}>
      {words.map((w, i) => {
        const a = clamp((t - start - i * gap) / 0.6, 0, 1);
        const e = easeOut(a);
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.26em', opacity: e, transform: `translateY(${(1 - e) * 26}px)`, filter: `blur(${(1 - e) * 10}px)`}}>{w}</span>
        );
      })}
    </div>
  );
};

type Seg = {t: string; r?: boolean};
export const Cap: React.FC<{from: number; to: number; t: number; lines: Seg[][]}> = ({from, to, t, lines}) => {
  if (t < from - 0.05 || t > to + 0.1) return null;
  let k = 0;
  const ex = 1 - smooth(t, to - 0.5, to);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', opacity: ex, transform: `translateY(${(1 - ex) * -12}px)`, filter: `blur(${(1 - ex) * 6}px)`}}>
      {lines.map((ln, li) => (
        <div key={li} style={{fontFamily: serif, fontSize: 64, lineHeight: 1.25, color: '#f5f5f7', whiteSpace: 'nowrap', textShadow: '0 4px 30px rgba(0,0,0,.75)'}}>
          {ln.flatMap((sg) => sg.t.split(' ').map((w) => ({w, r: sg.r}))).map((o, i) => {
            const a = clamp((t - from - (k++) * 0.075) / 0.6, 0, 1);
            const e = easeOut(a);
            return (
              <span key={i} style={{display: 'inline-block', marginRight: '0.26em', opacity: e, transform: `translateY(${(1 - e) * 24}px)`, filter: `blur(${(1 - e) * 10}px)`,
                color: o.r ? RED : undefined, textShadow: o.r ? '0 0 24px rgba(255,31,61,.7)' : undefined}}>{o.w}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ---------- Background ----------
export const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")`;
export const Background: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(155deg, #2a0710 0%, #12060a 42%, #1d070d 100%)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 55% at 50% -8%, rgba(255,50,80,0.34), transparent 70%), radial-gradient(ellipse 70% 50% at 50% 108%, rgba(220,10,40,0.38), transparent 72%), radial-gradient(ellipse 40% 40% at 12% 70%, rgba(150,0,25,0.25), transparent 70%), radial-gradient(ellipse 40% 40% at 90% 40%, rgba(120,0,20,0.22), transparent 70%)'}} />
    {/* light rays */}
    <AbsoluteFill style={{opacity: 0.9, transform: `rotate(${Math.sin(t * 0.18) * 2.5}deg) scale(1.2)`, transformOrigin: '50% 0%',
      background: 'repeating-conic-gradient(from 192deg at 50% -18%, rgba(255,255,255,0.05) 0deg 1.6deg, transparent 1.6deg 8deg)',
      WebkitMaskImage: 'radial-gradient(ellipse 70% 80% at 50% 0%, #000 0%, transparent 72%)'}} />
    {/* giant outline watermark */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: serif, fontWeight: 600, fontSize: 560, lineHeight: 1, letterSpacing: -10, color: 'transparent',
      WebkitTextStroke: '2px rgba(255,255,255,0.055)', transform: `translateX(${Math.sin(t * 0.2) * 40}px)`, whiteSpace: 'nowrap'}}>BROOKS</div>
    {/* perspective floor grid */}
    <div style={{position: 'absolute', left: -400, right: -400, bottom: -40, height: 560, transform: 'perspective(520px) rotateX(64deg)', transformOrigin: '50% 100%',
      backgroundImage: 'linear-gradient(rgba(255,31,61,0.35) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,31,61,0.3) 1.5px, transparent 1.5px)',
      backgroundSize: '110px 110px', backgroundPosition: `0 ${(t * 26) % 110}px`,
      WebkitMaskImage: 'linear-gradient(to top, #000 0%, transparent 85%)', opacity: 0.55}} />
  </AbsoluteFill>
);

export const Particles: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    {Array.from({length: 46}).map((_, i) => {
      const sx = (i * 977) % 1920;
      const sy = (i * 541) % 1080;
      const sp = 6 + (i % 7) * 3;
      const y = (sy - t * sp + 1080 * 4) % 1080;
      const x = sx + Math.sin(t * 0.4 + i) * 20;
      const r = 1 + (i % 3) * 0.8;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: i % 4 ? 'rgba(255,60,90,.6)' : 'rgba(255,255,255,.4)', filter: 'blur(0.6px)', opacity: 0.35 + 0.3 * Math.sin(t * 1.3 + i)}} />;
    })}
  </AbsoluteFill>
);

export const Bokeh: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
    {Array.from({length: 9}).map((_, i) => {
      const r = 50 + (i % 4) * 28;
      const x = ((i * 463 + t * (6 + i * 2)) % 2200) - 140;
      const y = 120 + ((i * 331) % 900) + Math.sin(t * 0.3 + i) * 30;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: i % 3 ? 'radial-gradient(circle, rgba(255,31,61,0.18), rgba(255,31,61,0) 70%)' : 'radial-gradient(circle, rgba(255,255,255,0.08), rgba(255,255,255,0) 70%)', filter: 'blur(14px)'}} />;
    })}
  </AbsoluteFill>
);

export const BrooksLaw: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const finalIn = easeIO(clamp((t - 12.6) / 1.0, 0, 1));
  const fadeOut = interpolate(t, [DURATION - 1.3, DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const intro = easeOut(t / 1.2);
  const cam = interpolate(t, [0, DURATION], [1.0, 1.055]);
  const camX = interpolate(t, [0, 12.6], [-14, 14], {extrapolateRight: 'clamp'});
  const stageOpacity = interpolate(finalIn, [0, 1], [1, 0.18]);
  const stageBlur = finalIn * 8;
  const stageScale = interpolate(finalIn, [0, 1], [1, 0.93]);

  return (
    <AbsoluteFill style={{background: '#0a0406', opacity: fadeOut, overflow: 'hidden'}}>
      <style>{fontCss}</style>
      <Audio src={staticFile('audio.wav')} />
      <Background t={t} />
      <AbsoluteFill style={{transform: `translateX(${camX * 0.4}px)`}}><Particles t={t} /></AbsoluteFill>

      <AbsoluteFill style={{perspective: 2400}}>
        <AbsoluteFill style={{opacity: stageOpacity, filter: `blur(${stageBlur}px)`, transformStyle: 'preserve-3d', transform: `translateX(${camX}px) rotateY(${Math.sin(t * 0.3) * 2.0}deg) rotateX(${Math.cos(t * 0.25) * 0.7}deg) scale(${cam * stageScale})`}}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
            <defs>
              <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#34343c" />
                <stop offset="0.45" stopColor="#101014" />
                <stop offset="1" stopColor="#060607" />
              </linearGradient>
              <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="rgba(255,255,255,0.5)" />
                <stop offset="0.5" stopColor="rgba(255,255,255,0.1)" />
                <stop offset="1" stopColor="rgba(255,31,61,0.55)" />
              </linearGradient>
              <linearGradient id="neon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ff5a70" />
                <stop offset="0.5" stopColor={RED} />
                <stop offset="1" stopColor={RED_D} />
              </linearGradient>
              <linearGradient id="card" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgba(255,255,255,0.16)" />
                <stop offset="1" stopColor="rgba(255,255,255,0.04)" />
              </linearGradient>
              <linearGradient id="cardR" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgba(150,0,25,0.42)" />
                <stop offset="1" stopColor="rgba(40,0,8,0.55)" />
              </linearGradient>
              <linearGradient id="neonDk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#c9152f" />
                <stop offset="0.6" stopColor="#8e0b1f" />
                <stop offset="1" stopColor="#3d0009" />
              </linearGradient>
              <radialGradient id="spot" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="rgba(255,255,255,0.22)" />
                <stop offset="1" stopColor="rgba(255,255,255,0)" />
              </radialGradient>
              <pattern id="scan" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="2" fill="rgba(0,0,0,0.9)" /></pattern>
              <pattern id="haz" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="14" height="28" fill="#ff1f3d" /><rect x="14" width="14" height="28" fill="#120406" />
              </pattern>
              <filter id="glowSm" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" /></filter>
              <linearGradient id="topline" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="transparent" />
                <stop offset="0.5" stopColor={RED} />
                <stop offset="1" stopColor="transparent" />
              </linearGradient>
              <linearGradient id="fadeG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000" />
                <stop offset="0.25" stopColor="#000" />
                <stop offset="0.9" stopColor="#fff" />
              </linearGradient>
              <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="rgba(255,255,255,0)" />
                <stop offset="0.5" stopColor="rgba(255,255,255,0.10)" />
                <stop offset="1" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
              <mask id="fade"><rect x={-60} y={-60} width={1000} height={FENCE_H + 120} fill="url(#fadeG)" /></mask>
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="9" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="b" /></feMerge>
              </filter>
            </defs>
            <g transform="translate(0,170)">
              <Panel mode="solo" t={t} x={60} delay={0.2} />
              <Panel mode="team" t={t} x={980} delay={0.45} />
            </g>
          </svg>
          <div style={{position: 'absolute', top: 58, left: 0, right: 0, textAlign: 'center', opacity: intro}}>
            <div style={{fontFamily: sans, fontWeight: 300, fontSize: 26, letterSpacing: interpolate(intro, [0, 1], [34, 14]), color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', filter: `blur(${(1 - intro) * 8}px)`}}>
              How <span style={{color: RED, fontWeight: 600, textShadow: '0 0 18px rgba(255,31,61,.8)'}}>Brooks's Law</span> works
            </div>
            <div style={{margin: '16px auto 0', width: interpolate(intro, [0, 1], [0, 280]), height: 2, background: `linear-gradient(90deg, transparent, ${RED}, transparent)`}} />
          </div>
        </AbsoluteFill>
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
