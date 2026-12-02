import React from 'react';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  Background, Bokeh, Cap, DURATION, FENCE_H, FPS, GRAIN, HOUR, Particles, Picket, PICKETS, RED, SP, T0, Words,
  clamp, easeIO, easeOut, fontCss, helpP, hourAt, mono, sans, serifI, smooth, soloP, useFonts, PW
, RED_D} from './BrooksLaw';

export {FPS, DURATION};
const D = Math.PI / 180;
const WHITE = '#f7f7fa';
const BACK = '#bfc0c9';
const easeInOut = easeIO;
const easeBack = (x: number, c1 = 1.70158) => { const k = clamp(x, 0, 1); const c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ======================================================================= pose model
type Pose = {lean: number; head: number; drop: number; tA: number; kA: number; tB: number; kB: number; aA: number; eA: number; aB: number; eB: number};
const PK: (keyof Pose)[] = ['lean', 'head', 'drop', 'tA', 'kA', 'tB', 'kB', 'aA', 'eA', 'aB', 'eB'];
const P = (o: Partial<Pose>): Pose => ({lean: 0, head: 0, drop: 0, tA: 0, kA: 0, tB: 0, kB: 0, aA: 0, eA: 0, aB: 0, eB: 0, ...o});
const lerpPose = (a: Pose, b: Pose, k: number): Pose => { const o: any = {}; PK.forEach((f) => { o[f] = lerp(a[f], b[f], k); }); return o; };

const DIP = P({lean: 30, head: 14, drop: 18, tA: 44, kA: 60, tB: -26, kB: 46, aA: 6, eA: 12, aB: -38, eB: 24});
const LOAD = P({lean: 16, head: 6, drop: 8, tA: 30, kA: 34, tB: -20, kB: 24, aA: 36, eA: 46, aB: -24, eB: 22});
const WIND = P({lean: 24, head: 10, drop: 15, tA: 34, kA: 44, tB: -22, kB: 36, aA: 14, eA: 74, aB: -30, eB: 30});
const TOP = P({lean: -3, head: -16, drop: -6, tA: 10, kA: 2, tB: -8, kB: 0, aA: 132, eA: 24, aB: 24, eB: 28});
const FLICK = P({lean: 2, head: -10, drop: -2, tA: 13, kA: 5, tB: -9, kB: 2, aA: 126, eA: 54, aB: 16, eB: 22});
const PREP = P({lean: 12, head: 2, drop: 6, tA: 22, kA: 18, tB: -14, kB: 12, aA: 80, eA: 24, aB: -4, eB: 14});
type Key = {u: number; p: Pose; e: 'io' | 'back'};
const PAINT_KEYS: Key[] = [
  {u: 0.0, p: DIP, e: 'io'}, {u: 0.16, p: LOAD, e: 'io'}, {u: 0.34, p: WIND, e: 'io'},
  {u: 0.62, p: TOP, e: 'back'}, {u: 0.76, p: FLICK, e: 'io'}, {u: 0.9, p: PREP, e: 'io'}, {u: 1.0, p: DIP, e: 'io'},
];
const paintPose = (u: number): Pose => {
  let i = 0;
  while (i < PAINT_KEYS.length - 2 && u >= PAINT_KEYS[i + 1].u) i++;
  const a = PAINT_KEYS[i], b = PAINT_KEYS[i + 1];
  const x = clamp((u - a.u) / (b.u - a.u), 0, 1);
  return lerpPose(a.p, b.p, b.e === 'back' ? easeBack(x, 1.3) : easeInOut(x));
};
const idlePose = (t: number, s: number): Pose => P({
  lean: 1 + Math.sin(t * 1.3 + s), head: Math.sin(t * 0.9 + s) * 3, drop: Math.sin(t * 1.3 + s) * 0.9,
  tA: 5, kA: 4, tB: -4, kB: 3, aA: 10 + Math.sin(t * 1.1 + s) * 2, eA: 12, aB: -6, eB: 10,
});
const proudPose = (t: number): Pose => P({
  lean: -2, head: -6, drop: Math.sin(t * 1.6) * 1.2, tA: 6, kA: 3, tB: -6, kB: 3, aA: 34, eA: -98, aB: 30, eB: -92,
});
const teachPose = (t: number): Pose => P({
  lean: 4 + Math.sin(t * 1.6) * 1.5, head: 4, drop: Math.sin(t * 1.6) * 0.6, tA: 8, kA: 4, tB: -8, kB: 3,
  aA: 84 + Math.sin(t * 2.4) * 7, eA: 12, aB: 40 + Math.sin(t * 1.8) * 8, eB: 40,
});
const walkPose = (phi: number): Pose => P({
  lean: 8, head: Math.sin(phi * 2) * 2, drop: 4 * Math.sin(phi) ** 2,
  tA: 32 * Math.sin(phi), kA: 8 + 46 * Math.max(0, Math.cos(phi)),
  tB: -32 * Math.sin(phi), kB: 8 + 46 * Math.max(0, -Math.cos(phi)),
  aA: -30 * Math.sin(phi) + 4, eA: 30, aB: 30 * Math.sin(phi) + 4, eB: 30,
});
const flinchPose = (t: number, s: number): Pose => P({
  lean: 5 * Math.sin(t * 5 + s * 2.1), head: -6, drop: 3, tA: 14, kA: 14, tB: -14, kB: 14,
  aA: 116 + 8 * Math.sin(t * 11 + s), eA: 24, aB: 100 + 8 * Math.sin(t * 11 + s + 1.7), eB: 28,
});

// ======================================================================= schedule (pickets painted per hour)
const Pc = (k: number, solo: boolean) => Math.min(PICKETS, Math.round(solo ? soloP(k) : helpP(k)));
const spotX = (n: number) => Math.min(n, PICKETS - 1) * SP - 6;
const xT = (k: number, solo: boolean) => spotX(Pc(k, solo)) + (Pc(k + 1, solo) - Pc(k, solo) > 1 ? 39 : 0);
const doneHOf = (solo: boolean) => (solo ? 8 : 11);
const fillOf = (i: number, tt: number, solo: boolean) => {
  const h = hourAt(tt);
  const k = Math.min(Math.floor(h), 11);
  const f = h - k;
  if (i < Pc(k, solo)) return 1;
  if (i < Pc(k + 1, solo)) return easeInOut(clamp((f - 0.36) / 0.34, 0, 1));
  return 0;
};

const END_POS = [5.8 * SP, 7.3 * SP, 8.7 * SP];
const JAM_EV = Array.from({length: 6}).map((_, j) => T0 + HOUR * (6.3 + 0.42 * j));
const pairOf = (j: number) => [j % 3, (j % 3) + 1];
const kickX = (tt: number, id: number) => {
  let v = 0;
  JAM_EV.forEach((e, j) => {
    const s = tt - e; if (s < 0 || s > 0.8) return;
    const [l, r] = pairOf(j);
    const dirn = id === l ? 1 : id === r ? -1 : 0;
    v += dirn * 13 * Math.exp(-s * 7) * Math.sin(s * 22);
  });
  return v;
};
const bumpSq = (tt: number, id: number) => {
  let v = 0;
  JAM_EV.forEach((e, j) => {
    const s = tt - e - 0.07; if (s < 0 || s > 0.6) return;
    const [l, r] = pairOf(j);
    if (id === l || id === r) v += Math.exp(-s * 9) * Math.cos(s * 24);
  });
  return v;
};

// ======================================================================= figure state (pure in tt)
type Fig = {x: number; face: number; pose: Pose; sy: number; hop: number};
const mainFig = (tt: number, solo: boolean): Fig => {
  const h = hourAt(tt);
  const dH = doneHOf(solo);
  const over = h >= dH;
  const k = Math.min(Math.floor(h), dH - 1);
  const f = over ? 0.5 : h - k;
  const nxt = k + 1 < dH ? xT(k + 1, solo) : xT(k, solo);
  const s = clamp((f - 0.8) / 0.2, 0, 1);
  const moving = Math.abs(nxt - xT(k, solo)) > 1;
  const x = lerp(xT(k, solo), nxt, easeInOut(s)) + (solo ? 0 : kickX(tt, 0));
  const hop = moving ? 20 * Math.sin(Math.PI * s) : 0;
  let pose = paintPose(over ? 0.5 : f);
  if (moving) {
    const tuck = Math.sin(Math.PI * s);
    pose = {...pose, tA: pose.tA + 22 * tuck, kA: pose.kA + 40 * tuck, tB: pose.tB - 8 * tuck, kB: pose.kB + 30 * tuck, drop: pose.drop - hop};
  }
  const wDone = smooth(tt, T0 + HOUR * dH, T0 + HOUR * dH + 0.5);
  if (solo) pose = lerpPose(pose, proudPose(tt), easeBack(wDone, 1.2));
  else {
    const wT = smooth(h, 2.9, 3.3) * (1 - smooth(h, 5.7, 6.1));
    const wJ = smooth(h, 6.0, 6.4) * (1 - smooth(h, 8.8, 9.3));
    pose = lerpPose(pose, teachPose(tt), easeBack(wT, 1.3));
    pose = lerpPose(pose, flinchPose(tt, 0), easeBack(wJ, 1.3));
    pose = lerpPose(pose, proudPose(tt), easeBack(wDone, 1.2));
  }
  // landing squash after each hop
  let sq = 0;
  for (let kk = 0; kk < dH; kk++) {
    const nx = kk + 1 < dH ? xT(kk + 1, solo) : xT(kk, solo);
    if (Math.abs(nx - xT(kk, solo)) < 1) continue;
    const ss = tt - (T0 + HOUR * (kk + 1));
    if (ss >= 0 && ss < 0.6) sq += Math.exp(-ss * 9) * Math.cos(ss * 26);
  }
  const sy = 1 - 0.13 * sq - 0.0035 * pose.drop * 0.5 - (solo ? 0 : 0.1 * bumpSq(tt, 0));
  return {x, face: 1, pose, sy, hop};
};

const helperLayout = (tt: number, i: number) => {
  const h = hourAt(tt);
  const mx = mainFig(tt, false).x;
  const enter = easeInOut(clamp((h - 2.6 - i * 0.22) / 1.5, 0, 1));
  const toJam = easeInOut(clamp((h - 5.6) / 0.9, 0, 1));
  const spread = easeInOut(clamp((h - 9) / 1.7, 0, 1));
  const jw = smooth(h, 5.9, 6.4) * (1 - smooth(h, 8.8, 9.3));
  const stand = xT(3, false) + 142 + i * 84;
  const from = PICKETS * SP + 170 + i * 40;
  const a = lerp(from, stand, enter);
  const jamX = mx + 66 * (i + 1) + Math.sin(tt * 4 + i * 2.1) * 6 * jw;
  const b = lerp(a, jamX, toJam);
  return lerp(b, END_POS[i], spread) + kickX(tt, i + 1);
};
const helperFig = (tt: number, i: number): Fig => {
  const h = hourAt(tt);
  const x = helperLayout(tt, i);
  const speed = Math.abs(x - helperLayout(tt - 1 / 30, i)) * 30;
  const ww = clamp(speed / 45, 0, 1);
  const face = interpolate(h, [5.5, 6.05], [-1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const phi = (face < 0 ? -1 : 1) * x * 0.045 + i * 0.5;
  const wJ = smooth(h, 6.0, 6.4) * (1 - smooth(h, 8.8, 9.3));
  const wP = smooth(h, 9.2, 9.8);
  const wDone = smooth(tt, T0 + HOUR * 11, T0 + HOUR * 11 + 0.5);
  let pose = idlePose(tt + i * 0.8, i * 1.3);
  if (h >= 3 && h < 6) {
    const nod = Math.sin((tt - i * 0.18) * 4.2);
    pose = {...pose, head: pose.head + 6 * nod, lean: pose.lean + 1.5 * nod};
    // one helper raises a hand with a bounce
    if (i === 1) { const w = smooth(h, 4.2, 4.5) * (1 - smooth(h, 5.2, 5.5)); pose = lerpPose(pose, {...pose, aA: 150, eA: 14}, easeBack(w, 1.5)); }
  }
  pose = lerpPose(pose, flinchPose(tt, i + 1), easeBack(wJ, 1.3));
  pose = lerpPose(pose, paintPose(((((tt - T0) / HOUR + i * 0.31) % 1) + 1) % 1), easeBack(wP * (1 - wDone), 1.2));
  pose = lerpPose(pose, proudPose(tt + i), easeBack(wDone, 1.2));
  pose = lerpPose(pose, walkPose(phi), ww);
  // arrival squash
  const arr = T0 + HOUR * (4.1 + i * 0.22);
  const ss = tt - arr;
  const sq = ss >= 0 && ss < 0.6 ? Math.exp(-ss * 9) * Math.cos(ss * 26) : 0;
  const sy = 1 - 0.11 * sq + ww * 0.04 * Math.cos(2 * phi) - 0.1 * bumpSq(tt, i + 1) - 0.0035 * pose.drop * 0.5;
  return {x, face, pose, sy, hop: 0};
};

// follow-through: appendages trail the driver and overshoot when it stops
const KEYS_F: (keyof Pose)[] = ['eA', 'eB', 'head', 'aB'];
const withFollow = (fn: (tt: number) => Fig, t: number): Fig => {
  const base = fn(t);
  const dt = 1 / 60, n = 14;
  const samples = Array.from({length: n}).map((_, i) => fn(t - i * dt));
  const lag = (tau: number, get: (f: Fig) => number) => {
    let w = 0, a = 0;
    samples.forEach((s, i) => { const ww = Math.exp(-(i * dt) / tau); w += ww; a += ww * get(s); });
    return a / w;
  };
  const pose: any = {...base.pose};
  KEYS_F.forEach((k) => {
    const a = lag(0.05, (f) => f.pose[k]), b = lag(0.11, (f) => f.pose[k]);
    pose[k] = a + 0.75 * (a - b);
  });
  const xa = lag(0.07, (f) => f.x), xb = lag(0.14, (f) => f.x);
  return {...base, pose, x: xa + 0.55 * (xa - xb) + (base.x - xa) * 0.0};
};

// ======================================================================= drawing
type Pt = [number, number];
const fk = (pose: Pose) => {
  const {lean, head, drop, tA, kA, tB, kB, aA, eA, aB, eB} = pose;
  const LT = 36, LS = 36, LTO = 50, LUA = 28, LFA = 28;
  const dirv = (a: number, L: number): Pt => [Math.sin(a * D) * L, Math.cos(a * D) * L];
  const ext = (th: number, k: number) => Math.cos(th * D) * LT + Math.cos((th - k) * D) * LS;
  const hip: Pt = [0, -Math.max(ext(tA, kA), ext(tB, kB)) + drop];
  const sh: Pt = [hip[0] + Math.sin(lean * D) * LTO, hip[1] - Math.cos(lean * D) * LTO];
  const hd: Pt = [sh[0] + Math.sin((lean + head) * D) * 25, sh[1] - Math.cos((lean + head) * D) * 25];
  const add = (p: Pt, v: Pt): Pt => [p[0] + v[0], p[1] + v[1]];
  const leg = (th: number, k: number) => { const K = add(hip, dirv(th, LT)); const A = add(K, dirv(th - k, LS)); return {K, A}; };
  const arm = (a: number, e: number) => { const E = add(sh, dirv(a, LUA)); const H = add(E, dirv(a + e, LFA)); return {E, H, fa: a + e}; };
  const lA = leg(tA, kA), lB = leg(tB, kB), rA = arm(aA, eA), rB = arm(aB, eB);
  const tipBase = add(rA.H, dirv(rA.fa, 16));
  const tip = add(tipBase, dirv(rA.fa, 13));
  return {hip, sh, hd, lA, lB, rA, rB, tipBase, tip};
};

const Taper: React.FC<{a: Pt; b: Pt; r0: number; r1: number; fill: string}> = ({a, b, r0, r1, fill}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const d = `M${a[0] + nx * r0},${a[1] + ny * r0} L${b[0] + nx * r1},${b[1] + ny * r1} L${b[0] - nx * r1},${b[1] - ny * r1} L${a[0] - nx * r0},${a[1] - ny * r0} Z`;
  return (<g fill={fill}><path d={d} /><circle cx={a[0]} cy={a[1]} r={r0} /><circle cx={b[0]} cy={b[1]} r={r1} /></g>);
};

const Mannequin: React.FC<{fig: Fig; cap?: boolean; bucket?: number; scale?: number}> = ({fig, cap, bucket = 0, scale = 1}) => {
  const {pose, face, sy} = fig;
  const K = fk(pose);
  const sx = 1 / Math.max(0.8, sy);
  const hopY = -fig.hop * 0 ;
  return (
    <g transform={`translate(${fig.x},${FENCE_H + 12 + hopY}) scale(${face * scale * sx},${scale * sy})`}
      style={{filter: 'drop-shadow(0 0 7px rgba(255,255,255,0.2)) drop-shadow(0 2px 12px rgba(255,31,61,0.35))'}}>
      <ellipse cx={2} cy={2 + fig.hop * 0.9} rx={Math.max(14, 32 - fig.hop)} ry={5} fill="rgba(0,0,0,0.55)" />
      {/* back limbs */}
      <Taper a={K.hip} b={K.lB.K} r0={9} r1={7.2} fill={BACK} /><Taper a={K.lB.K} b={K.lB.A} r0={7.2} r1={5.4} fill={BACK} />
      <ellipse cx={K.lB.A[0] + 6} cy={K.lB.A[1] + 1} rx={11} ry={5.2} fill={BACK} />
      <Taper a={K.sh} b={K.rB.E} r0={6.6} r1={5.4} fill={BACK} /><Taper a={K.rB.E} b={K.rB.H} r0={5.4} r1={4.6} fill={BACK} />
      <circle cx={K.rB.H[0]} cy={K.rB.H[1]} r={6} fill={BACK} />
      {bucket > 0.05 && (
        <g transform={`translate(40,0) scale(${bucket})`}>
          <ellipse cx={0} cy={1} rx={16} ry={3.5} fill="rgba(0,0,0,0.5)" />
          <path d="M-13,-32 L13,-32 L10,0 L-10,0 Z" fill="#17171c" stroke={WHITE} strokeWidth={1.8} strokeLinejoin="round" />
          <ellipse cx={0} cy={-32} rx={13} ry={4} fill={RED} style={{filter: 'drop-shadow(0 0 6px rgba(255,31,61,.9))'}} />
          <path d="M-13,-32 Q0,-52 13,-32" fill="none" stroke={WHITE} strokeWidth={1.4} />
        </g>
      )}
      {/* torso: teardrop, wider at the shoulders */}
      <Taper a={K.hip} b={K.sh} r0={13} r1={16} fill={WHITE} />
      {/* front leg */}
      <Taper a={K.hip} b={K.lA.K} r0={9.6} r1={7.6} fill={WHITE} /><Taper a={K.lA.K} b={K.lA.A} r0={7.6} r1={5.6} fill={WHITE} />
      <ellipse cx={K.lA.A[0] + 6} cy={K.lA.A[1] + 1} rx={11.5} ry={5.4} fill={WHITE} />
      {/* head */}
      <Taper a={K.sh} b={K.hd} r0={6} r1={6} fill={WHITE} />
      <circle cx={K.hd[0]} cy={K.hd[1]} r={17} fill={WHITE} />
      {cap && (
        <g transform={`translate(${K.hd[0]},${K.hd[1]}) rotate(${pose.lean + pose.head})`}>
          <path d="M-17,-2 A17,17 0 0 1 17,-2 Z" fill={RED} /><rect x={9} y={-6} width={16} height={5.5} rx={2.7} fill={RED} />
        </g>
      )}
      {/* front arm + brush */}
      <Taper a={K.sh} b={K.rA.E} r0={7} r1={5.8} fill={WHITE} /><Taper a={K.rA.E} b={K.rA.H} r0={5.8} r1={4.8} fill={WHITE} />
      <circle cx={K.rA.H[0]} cy={K.rA.H[1]} r={6.4} fill={WHITE} />
      <line x1={K.rA.H[0]} y1={K.rA.H[1]} x2={K.tipBase[0]} y2={K.tipBase[1]} stroke="#d9d9df" strokeWidth={3.6} strokeLinecap="round" />
      <line x1={K.tipBase[0]} y1={K.tipBase[1]} x2={K.tip[0]} y2={K.tip[1]} stroke={RED} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

const tipWorld = (fig: Fig, scale = 1): Pt => {
  const K = fk(fig.pose);
  return [fig.x + fig.face * K.tip[0] * scale, FENCE_H + 12 + K.tip[1] * scale * fig.sy];
};

// motion-graphics accents --------------------------------------------------
const Puff: React.FC<{x: number; s: number}> = ({x, s}) => {
  if (s < 0 || s > 0.6) return null;
  const k = s / 0.6;
  return (
    <g opacity={(1 - k) * 0.4} fill="#fff">
      {[-1, 0, 1].map((d) => <circle key={d} cx={x + d * (14 + 26 * k)} cy={FENCE_H + 8 - 10 * k * (d === 0 ? 1.4 : 1)} r={5 + 13 * k} />)}
    </g>
  );
};
const Burst: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
  if (s < 0 || s > 0.32) return null;
  const k = s / 0.32;
  return (
    <g transform={`translate(${x},${y})`} opacity={1 - k}>
      {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
        <line key={a} x1={Math.cos(a * D) * (12 + 10 * k)} y1={Math.sin(a * D) * (12 + 10 * k)} x2={Math.cos(a * D) * (24 + 22 * k)} y2={Math.sin(a * D) * (24 + 22 * k)}
          stroke="#fff" strokeWidth={3} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 6px #ff1f3d)'}} />
      ))}
    </g>
  );
};
const Droplets: React.FC<{p0: Pt; s: number; seed: number}> = ({p0, s, seed}) => {
  if (s < 0 || s > 0.6) return null;
  return (
    <g fill={RED} opacity={1 - s / 0.6} style={{filter: 'drop-shadow(0 0 5px rgba(255,31,61,.9))'}}>
      {[0, 1, 2, 3, 4].map((i) => {
        const vx = (50 + i * 38 + seed * 7) * 1, vy = -(150 + i * 38);
        return <circle key={i} cx={p0[0] + vx * s} cy={p0[1] + vy * s + 0.5 * 620 * s * s} r={4.4 - i * 0.45} />;
      })}
    </g>
  );
};
const PopBubble: React.FC<{x: number; y: number; text: string; danger?: boolean; birth: number; t: number; a: number}> = ({x, y, text, danger, birth, t, a}) => {
  if (a < 0.02) return null;
  const s = t - birth;
  const pop = s < 0 ? 0 : easeBack(clamp(s / 0.5, 0, 1), 2.4);
  const wob = 1 + 0.12 * Math.exp(-Math.max(0, s) * 6) * Math.cos(Math.max(0, s) * 26);
  return (
    <g transform={`translate(${x},${y + Math.sin(t * 3 + x) * 3}) scale(${pop * wob})`} opacity={a}>
      <circle r={19} fill="rgba(10,6,8,0.88)" stroke={danger ? RED : 'rgba(255,255,255,0.8)'} strokeWidth={1.8} style={{filter: danger ? 'drop-shadow(0 0 8px rgba(255,31,61,.8))' : undefined}} />
      <text y={9} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={25} fill={danger ? RED : WHITE}>{text}</text>
    </g>
  );
};

// ======================================================================= panel
const CH = 500;
const Panel: React.FC<{solo: boolean; t: number; x: number; delay: number}> = ({solo, t, x, delay}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const h = hourAt(t);
  const dH = doneHOf(solo);
  const doneT = T0 + HOUR * dH;
  const done = t >= doneT;
  const wDone = smooth(t, doneT, doneT + 0.6);
  const badge = spring({frame: frame - Math.round(doneT * fps), fps, config: {damping: 20, stiffness: 120, mass: 0.9}});
  const training = !solo && h >= 3 && h < 6;
  const jamOn = !solo && h >= 6 && h < 9.1;
  const wJ = solo ? 0 : smooth(h, 6.0, 6.4) * (1 - smooth(h, 8.8, 9.3));
  const wP = solo ? 0 : smooth(h, 9.2, 9.8);

  const main = withFollow((tt) => mainFig(tt, solo), t);
  const helpersIn = !solo && h >= 2.4;
  const helpers = helpersIn ? [0, 1, 2].map((i) => withFollow((tt) => helperFig(tt, i), t)) : [];
  const bucketH = clamp(wP * 2, 0, 1) * (1 - wDone);

  const sheenX = ((t * 240 + (solo ? 0 : 520)) % 2400) - 600;
  const focus = interpolate(t, [3.4, 3.95, 5.9, 6.45], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const dim = solo ? focus : 0;
  const ent = easeOut((t - delay) / 1.1);
  const flick = 0.5 + 0.5 * Math.sin(t * 9.5) * Math.sin(t * 3.1 + 1);
  const lateK = smooth(t, doneT + 0.35, doneT + 0.9);
  const cid = solo ? 'cc-solo' : 'cc-team';

  // ---- accents
  const trail: JSX.Element[] = [];
  if (!jamOn && !(t >= doneT)) {
    let prev = tipWorld(mainFig(t, solo), 1.02);
    for (let j = 1; j <= 7; j++) {
      const cur = tipWorld(mainFig(t - j * 0.028, solo), 1.02);
      const sp = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
      const k = 1 - j / 8;
      if (sp > 2.5) trail.push(<line key={j} x1={prev[0]} y1={prev[1]} x2={cur[0]} y2={cur[1]} stroke="#fff" strokeOpacity={0.55 * k} strokeWidth={9 * k} strokeLinecap="round" />);
      prev = cur;
    }
  }
  const drops: JSX.Element[] = [];
  const dusts: JSX.Element[] = [];
  for (let k = 0; k < dH; k++) {
    if (Pc(k + 1, solo) > Pc(k, solo)) {
      const e = T0 + HOUR * (k + 0.78);
      if (t - e >= 0 && t - e < 0.6) drops.push(<Droplets key={`d${k}`} p0={tipWorld(mainFig(e, solo), 1.02)} s={t - e} seed={k % 3} />);
    }
    if (k + 1 < dH && Math.abs(xT(k + 1, solo) - xT(k, solo)) > 1) dusts.push(<Puff key={`p${k}`} x={xT(k + 1, solo)} s={t - (T0 + HOUR * (k + 1))} />);
  }
  if (!solo) [0, 1, 2].forEach((i) => dusts.push(<Puff key={`a${i}`} x={xT(3, false) + 142 + i * 84} s={t - (T0 + HOUR * (4.1 + i * 0.22))} />));
  const bursts = !solo ? JAM_EV.map((e, j) => {
    const [l, r] = pairOf(j);
    const xa = l === 0 ? mainFig(e, false).x : helperLayout(e, l - 1);
    const xb = helperLayout(e, r - 1);
    return <Burst key={j} x={(xa + xb) / 2 + 10} y={FENCE_H - 88} s={t - e - 0.05} />;
  }) : [];
  const speedLines = helpers.map((hf, i) => {
    const sp = Math.abs(hf.x - helperFig(t - 1 / 30, i).x) * 30;
    if (sp < 50 || wJ > 0.3) return null;
    const dirn = hf.face < 0 ? 1 : -1;
    return [0, 1, 2].map((q) => (
      <line key={`${i}${q}`} x1={hf.x + dirn * 30} y1={FENCE_H - 30 - q * 34} x2={hf.x + dirn * (30 + clamp(sp, 0, 160) * 0.5)} y2={FENCE_H - 30 - q * 34}
        stroke="#fff" strokeOpacity={0.3} strokeWidth={3} strokeLinecap="round" />
    ));
  });

  const actors = (fx: boolean) => (
    <>
      {fx && <g>{dusts}{trail}{drops}{speedLines}</g>}
      {helpers.map((hf, i) => <Mannequin key={i} fig={hf} scale={0.97} bucket={bucketH} />)}
      <Mannequin fig={main} cap bucket={1} scale={1.02} />
      {fx && training && (() => {
        const bs = easeBack(clamp((t - (T0 + HOUR * 3.0)) / 0.5, 0, 1), 2.2) * (1 - smooth(h, 5.7, 6));
        return (
          <g transform={`translate(${main.x + 70},${-24}) scale(${bs})`} style={{transformOrigin: '40px 50px'}}>
            <rect x={0} y={0} width={78} height={98} rx={10} fill="rgba(10,6,8,0.9)" stroke={RED} strokeWidth={2} style={{filter: 'drop-shadow(0 0 12px rgba(255,31,61,.6))'}} />
            <rect x={14} y={42} width={18} height={48} fill={RED} /><rect x={44} y={22} width={18} height={68} fill="rgba(255,255,255,0.85)" />
            <path d="M68,60 L68,24 M59,36 L68,24 L77,36" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        );
      })()}
      {fx && training && helpers.map((hf, i) => (
        <PopBubble key={`q${i}`} x={hf.x} y={FENCE_H - 168} text="?" birth={T0 + HOUR * (3.4 + i * 0.28)} t={t} a={smooth(h, 3.3 + i * 0.28, 3.5 + i * 0.28) * (1 - smooth(h, 5.7, 6))} />
      ))}
      {fx && jamOn && helpers.map((hf, i) => {
        const evs = JAM_EV.filter((e, j) => e <= t && pairOf(j).includes(i + 1));
        const birth = evs.length ? evs[evs.length - 1] : T0 + HOUR * 6.1;
        return <PopBubble key={`b${i}`} x={hf.x} y={FENCE_H - 176} text="!!" danger birth={birth} t={t} a={smooth(h, 6.1 + i * 0.12, 6.4 + i * 0.12) * (1 - smooth(h, 8.8, 9.1))} />;
      })}
      {fx && bursts}
    </>
  );

  return (
    <g transform={`translate(${x},${(1 - ent) * 46})`} style={{opacity: ent * (1 - dim * 0.5), filter: dim ? `blur(${dim * 2.5}px)` : undefined}}>
      <clipPath id={cid}><rect x={0} y={0} width={880} height={CH} rx={22} /></clipPath>
      <rect x={0} y={0} width={880} height={CH} rx={22} fill={solo ? 'url(#card)' : 'url(#cardR)'}
        stroke={solo ? (done ? '#fff' : 'rgba(255,255,255,0.4)') : (done || jamOn ? RED : 'rgba(255,31,61,0.55)')} strokeWidth={done || jamOn ? 2.4 : 1.5}
        style={{filter: solo ? (done ? 'drop-shadow(0 0 20px rgba(255,255,255,.45))' : undefined) : (jamOn ? `drop-shadow(0 0 ${10 + 14 * flick}px rgba(255,31,61,.75))` : done ? 'drop-shadow(0 0 18px rgba(255,31,61,.5))' : undefined)}} />
      <g clipPath={`url(#${cid})`}>
        {solo && <ellipse cx={main.x + 120} cy={330} rx={300} ry={190} fill="url(#spot)" opacity={0.55 + 0.25 * wDone} />}
        <rect x={sheenX} y={-40} width={160} height={CH + 80} fill="url(#sheen)" transform="skewX(-20)" opacity={solo ? 0.7 : 0.3} />
        {!solo && <rect x={0} y={0} width={880} height={CH} fill="url(#scan)" opacity={0.10 + 0.16 * wJ} />}
        {!solo && <rect x={0} y={0} width={880} height={CH} fill={RED} opacity={(0.03 + 0.09 * flick) * wJ} />}
        {!solo && <rect x={0} y={0} width={880} height={12} fill="url(#haz)" opacity={wJ * 0.9} />}
        {!solo && <rect x={0} y={CH - 12} width={880} height={12} fill="url(#haz)" opacity={wJ * 0.9} />}
      </g>
      <rect x={1} y={1} width={878} height={3} rx={2} fill="url(#topline)" opacity={solo ? 0.9 : 0.5} />
      <text x={36} y={58} fontFamily={serifI} fontStyle="italic" fontSize={32} fill={solo ? '#ffffff' : 'rgba(255,120,135,0.95)'}>{solo ? 'keeps painting' : 'adds 3 helpers'}</text>
      {!solo && jamOn && (
        <text x={846 + Math.sin(t * 40) * 2.5 * wJ} y={58} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={28} fill="rgba(255,31,61,0.7)">HOUR {String(Math.floor(h)).padStart(2, '0')}</text>
      )}
      <text x={846} y={58} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={28} fill={solo ? '#fff' : '#ffd6dc'} style={{filter: `drop-shadow(0 0 10px ${solo ? 'rgba(255,255,255,.55)' : 'rgba(255,31,61,.8)'})`}}>
        HOUR {String(Math.min(dH, Math.floor(h))).padStart(2, '0')}
      </text>
      <line x1={36} y1={80} x2={844} y2={80} stroke={solo ? 'rgba(255,255,255,0.22)' : 'rgba(255,31,61,0.3)'} />
      <g transform="translate(40,200)">
        <line x1={-20} y1={FENCE_H + 12} x2={820} y2={FENCE_H + 12} stroke={solo ? 'rgba(255,255,255,0.4)' : 'rgba(255,31,61,0.35)'} />
        <g transform={`translate(0,${FENCE_H * 2 + 24}) scale(1,-1)`} opacity={0.22} mask="url(#fade)" style={{filter: 'blur(1.2px)'}}>
          <FenceF t={t} solo={solo} />
          {actors(false)}
        </g>
        <FenceF t={t} solo={solo} />
        {actors(true)}
      </g>
      {done && solo && (
        <g transform={`translate(440,122) scale(${0.85 + 0.15 * clamp(badge, 0, 1.1)})`} opacity={clamp(badge, 0, 1)}>
          <rect x={-215} y={-28} width={430} height={56} rx={28} fill="#f7f7fa" style={{filter: 'drop-shadow(0 0 20px rgba(255,255,255,.55))'}} />
          <text x={0} y={10} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={27} letterSpacing={2} fill="#14060a">1 PAINTER · 8 HOURS ✓</text>
        </g>
      )}
      {done && !solo && (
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

const FenceF: React.FC<{t: number; solo: boolean}> = ({t, solo}) => (
  <g>
    <rect x={-14} y={52} width={PICKETS * SP + 14} height={9} rx={4} fill="#0d0d10" stroke="rgba(255,31,61,0.3)" />
    <rect x={-14} y={132} width={PICKETS * SP + 14} height={9} rx={4} fill="#0d0d10" stroke="rgba(255,31,61,0.3)" />
    {Array.from({length: PICKETS}).map((_, i) => <Picket key={i} x={i * SP} idx={i} fill={fillOf(i, t, solo)} dark={!solo} />)}
  </g>
);

// ======================================================================= composition
export const BrooksLawMG: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const finalIn = easeIO(clamp((t - 12.6) / 1.0, 0, 1));
  const fadeOut = interpolate(t, [DURATION - 1.3, DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const intro = easeOut(t / 1.2);
  const cam = interpolate(t, [0, DURATION], [1.0, 1.055]);
  const camX = interpolate(t, [0, 12.6], [-14, 14], {extrapolateRight: 'clamp'});
  const stageOpacity = interpolate(finalIn, [0, 1], [1, 0.18]);
  const stageScale = interpolate(finalIn, [0, 1], [1, 0.93]);
  return (
    <AbsoluteFill style={{background: '#0a0406', opacity: fadeOut, overflow: 'hidden'}}>
      <style>{fontCss}</style>
      <Audio src={staticFile('audio.wav')} />
      <Background t={t} />
      <AbsoluteFill style={{transform: `translateX(${camX * 0.4}px)`}}><Particles t={t} /></AbsoluteFill>
      <AbsoluteFill style={{perspective: 2400}}>
        <AbsoluteFill style={{opacity: stageOpacity, filter: `blur(${finalIn * 8}px)`, transformStyle: 'preserve-3d', transform: `translateX(${camX}px) rotateY(${Math.sin(t * 0.3) * 2.0}deg) rotateX(${Math.cos(t * 0.25) * 0.7}deg) scale(${cam * stageScale})`}}>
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
              <Panel solo t={t} x={60} delay={0.2} />
              <Panel solo={false} t={t} x={980} delay={0.45} />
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
