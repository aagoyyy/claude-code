import React from 'react';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {base, walk, joints, P3, Limb} from './Puppet25D';
import {ProVecFigure} from './ProVec';
import {viewBlend, proFK, proPlace, proWalk, proIdle, ProPose, ProView} from './ProRig';
import {WALK, blendPose, easeInOut as proEase} from './ProMotion';
import {
  Background, Bokeh, Cap, FENCE_H, FPS, GRAIN, Particles, Picket, PICKETS, RED, SP, T0, Words,
  clamp, easeIO, easeOut, fontCss, helpP, mono, sans, serifI, smooth, soloP, useFonts, PW
, RED_D} from './BrooksLaw';

// slower, calmer timeline than v5: one "hour" = 1.6 s
export const HOUR = 1.6;
export const DURATION = 29;
const hourAt = (t: number) => clamp((t - T0) / HOUR, 0, 11);
const TM = (x: number) => 1 + (x - 1) * (HOUR / 0.9); // map v5 timeline seconds
const FS = 9; // shift for the final statement
export {FPS};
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
// ======================================================================= shared fence / project state
// One source of truth for every painter. Segment status comes from the same schedule that fills the pickets (fillOf); the project is
// COMPLETED the moment every segment is DONE. Painters never keep their own "am I finished" logic: they only read this.
type SegStatus = 'PENDING' | 'PAINTING' | 'DONE';
type ProjectStatus = 'IN_PROGRESS' | 'COMPLETED';
const SEG_FULL = 0.97; // a segment counts as painted once its fill is visibly full
const segStatus = (i: number, tt: number, solo: boolean): SegStatus => { const f = fillOf(i, tt, solo); return f >= SEG_FULL ? 'DONE' : f > 0 ? 'PAINTING' : 'PENDING'; };
// hour in which segment i is painted (the stroke that fills it), and when its stroke ends
const segHour = (i: number, solo: boolean) => { for (let k = 0; k < doneHOf(solo); k++) if (Pc(k + 1, solo) > i) return k; return doneHOf(solo) - 1; };
const segDoneAt = (i: number, solo: boolean) => T0 + HOUR * (segHour(i, solo) + 0.82);
const segAt = (rollerX: number) => clamp(Math.floor((rollerX + 8) / SP), 0, PICKETS - 1); // fence segment under a roller
const COMPLETED_MEMO: Record<string, number> = {};
const completedAt = (solo: boolean): number => {
  const key = solo ? 's' : 't';
  if (COMPLETED_MEMO[key] === undefined) {
    let t = T0;
    for (; t < DURATION; t += 1 / 120) { let all = true; for (let i = 0; i < PICKETS && all; i++) all = segStatus(i, t, solo) === 'DONE'; if (all) break; }
    COMPLETED_MEMO[key] = t;
  }
  return COMPLETED_MEMO[key];
};
const projectStatus = (tt: number, solo: boolean): ProjectStatus => (tt >= completedAt(solo) ? 'COMPLETED' : 'IN_PROGRESS');
// FINISHED weight shared by every painter: 0.5 exactly at the COMPLETED instant (the brush is gone and painting has no weight from then on), 1 once the settle into the finished pose is over
const finishW = (tt: number, solo: boolean) => smooth(tt, completedAt(solo) - 0.3, completedAt(solo) + 0.3);
// weight (0..1) with which a painter standing at rollerX may paint: only on a segment that is not DONE yet
const mayPaint = (tt: number, solo: boolean, rollerX: number) => {
  const end = segDoneAt(segAt(rollerX), solo);
  return 1 - smooth(tt, end - 0.35, end);
};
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

// ======================================================================= figure state (2.5D puppet, pure in tt)
type Fig = {x: number; P: P3; sy: number; roll: {x: number; y: number} | null; ww: number; phi: number; rollV?: number};
const BASE_Y = FENCE_H + 36;      // feet line: in front of the fence
const PS = 1.0;                   // puppet scale
const PROUD_SHIFT = [82, 90, 80];   // px the helpers slide left after completion (proud line-up)
const ROLL_DX = 40;               // roller sits to the painter's right (screen) when seen from behind
const Lb = (s: number, ab: number, s2: number, ab2: number, fp = 0): Limb => ({s, ab, s2, ab2, fp});
const lerpLimb = (a: Limb, b: Limb, k: number): Limb => ({s: lerp(a.s, b.s, k), ab: lerp(a.ab, b.ab, k), s2: lerp(a.s2, b.s2, k), ab2: lerp(a.ab2, b.ab2, k), fp: lerp(a.fp || 0, b.fp || 0, k)});
const NUMK = ['yaw', 'lean', 'twist', 'ptwist', 'side', 'hYaw', 'hPitch', 'hRoll'] as const;
const lerpP = (a: P3, b: P3, k: number): P3 => {
  const o: any = {...a};
  NUMK.forEach((f) => { o[f] = lerp(a[f], b[f], k); });
  (['armR', 'armL', 'legR', 'legL'] as const).forEach((f) => { o[f] = lerpLimb(a[f], b[f], k); });
  return o;
};
// poses
const paintBack = (k: number, t: number): P3 => ({
  ...base(176), lean: 5 - k * 9, twist: 10, ptwist: 3, side: 2, hPitch: 4 + k * 24, hYaw: 6,
  armR: Lb(38 + k * 124, 34, 62 + k * 106, 22), armL: Lb(30 + k * 90, 4, 70 + k * 72, -16),
  legR: Lb(5, 7, 2, 4), legL: Lb(-7 + Math.sin(t * 2) * 1.5, 7, -11, 4, 6),
});
const teachP = (t: number): P3 => {
  const g = Math.sin(t * 3.4);
  return {...base(52), lean: 3 + g * 1.5, twist: -10, hYaw: 8 + g * 4, hPitch: -2,
    armR: Lb(112 + g * 8, 24, 120 + g * 10, 18), armL: Lb(-14, 40, 16, -44), legR: Lb(6, 6, 2, 3), legL: Lb(-6, 6, -9, 3)};
};
const listenP = (t: number, i: number): P3 => {
  const nod = Math.sin((t - i * 0.18) * 3.0);
  return {...base(-62 + i * 6), lean: 3 + nod * 1.5, hPitch: nod * 7, hRoll: i === 2 ? 8 : 0,
    armR: Lb(3, 9, 10, 6), armL: Lb(3, 9, 10, 6), legR: Lb(1, 4, 0, 3), legL: Lb(-1, 5, -2, 3)};
};
const proudP = (t: number, yaw: number): P3 => {
  const b = Math.sin(t * 2.6);
  return {...base(yaw), lean: -5 - b, hPitch: 8 + b * 2, armR: Lb(-12, 42, 16, -46), armL: Lb(-12, 42, 16, -46), legR: Lb(0, 9, 0, 6), legL: Lb(0, 9, 0, 6)};
};

// roller stroke: stays low, climbs with the paint during [0.36,0.70] of the hour, drops back
const strokeK = (f: number) => {
  if (f < 0.3) return 0.08 * Math.sin(f * 30);
  if (f < 0.36) return 0;
  if (f < 0.7) return easeInOut((f - 0.36) / 0.34);
  return 1 - easeInOut(clamp((f - 0.7) / 0.12, 0, 1));
};
const paintCenter = (k: number, solo: boolean) => {
  const a = Pc(k, solo), b = Math.max(a + 1, Pc(k + 1, solo));
  return ((a + b) / 2) * SP - (SP - PW) / 2;
};
const standX = (k: number, solo: boolean) => Math.max(14, paintCenter(k, solo) - ROLL_DX - 8);

const mainFig = (tt: number, solo: boolean): Fig => {
  const h = hourAt(tt);
  const dH = doneHOf(solo);
  const over = h >= dH;
  const k = Math.min(Math.floor(h), dH - 1);
  const f = over ? 0.85 : h - k;
  const x0 = standX(k, solo), x1 = k + 1 < dH ? standX(k + 1, solo) : x0;
  const s = clamp((f - 0.74) / 0.26, 0, 1);
  const moving = Math.abs(x1 - x0) > 1 && !over;
  const x = lerp(x0, x1, easeInOut(s)) + (solo ? 0 : kickX(tt, 0));
  const sk = strokeK(f);
  let P = paintBack(over ? 0 : sk, tt);
  let paintW = 1;
  if (moving && s > 0) {
    const w = Math.sin(Math.PI * s);
    P = lerpP(P, walk(90, x * 0.09), clamp(w * 1.6, 0, 1));
    P = {...P, yaw: lerp(176, 90, clamp(w * 1.5, 0, 1))};
    paintW = 1 - clamp(w * 2, 0, 1);
  }
  const wDone = finishW(tt, solo);
  if (!solo) {
    const wT = smooth(h, 2.9, 3.4) * (1 - smooth(h, 5.6, 6.0));
    const wJ = smooth(h, 6.0, 6.4) * (1 - smooth(h, 8.8, 9.3));
    P = lerpP(P, teachP(tt), easeBack(wT, 1.2));
    paintW *= 1 - wT;
    if (wJ > 0) P = {...P, side: P.side + 6 * bumpSq(tt, 0), hYaw: P.hYaw + 30 * wJ * Math.max(0, Math.sin(tt * 2))};
  }
  P = lerpP(P, proudP(tt, solo ? 14 : 20), easeBack(wDone, 1.1));
  paintW *= 1 - clamp(wDone * 2, 0, 1);
  const sy = 1 - (solo ? 0 : 0.08 * bumpSq(tt, 0));
  const pcx = lerp(paintCenter(k, solo), k + 1 < dH ? paintCenter(k + 1, solo) : paintCenter(k, solo), easeInOut(s)) + (solo ? 0 : kickX(tt, 0));
  const roll = paintW > 0.5 && projectStatus(tt, solo) !== 'COMPLETED' ? {x: pcx, y: FENCE_H - 22 - sk * (FENCE_H - 44)} : null;
  const wWalk = moving && s > 0 ? clamp(Math.sin(Math.PI * s) * 1.6, 0, 1) : 0;
  return {x, P, sy, roll, ww: wWalk, phi: gaitPhase(x), };
};

const helperLayout = (tt: number, i: number) => {
  const h = hourAt(tt);
  const mx = mainFig(tt, false).x;
  const enter = easeInOut(clamp((h - 2.6 - i * 0.22) / 1.5, 0, 1));
  const toJam = easeInOut(clamp((h - 5.6) / 0.9, 0, 1));
  const spread = easeInOut(clamp((h - 9) / 1.7, 0, 1));
  const jw = smooth(h, 5.9, 6.4) * (1 - smooth(h, 8.8, 9.3));
  const stand = xT(3, false) + 170 + i * 92;
  const from = PICKETS * SP + 120 + i * 60;
  const a = lerp(from, stand, enter);
  const jamX = mx + 70 * (i + 1) + Math.sin(tt * 2.6 + i * 2.1) * 7 * jw;
  const b = lerp(a, jamX, toJam);
  // once the fence is finished (nobody paints any more) the helpers step apart into an even proud line-up: their painting spots
  // end up only ~45 px from the main painter, so two bodies/faces overlapped. Sliding starts after completion, no timeline change.
  const line = easeInOut(clamp((tt - completedAt(false)) / 1.2, 0, 1));
  return lerp(b, END_POS[i] - ROLL_DX, spread) + kickX(tt, i + 1) - PROUD_SHIFT[i] * line;
};
const helperFig = (tt: number, i: number): Fig => {
  const h = hourAt(tt);
  const x = helperLayout(tt, i);
  const vx = (x - helperLayout(tt - 1 / 30, i)) * 30;
  const ww = clamp(Math.abs(vx) / 40, 0, 1);
  const wJ = smooth(h, 6.0, 6.4) * (1 - smooth(h, 8.8, 9.3));
  const wP = smooth(h, 9.6, 10.1) * mayPaint(tt, false, x + ROLL_DX + 8);
  const wDone = finishW(tt, false);
  let P = listenP(tt, i);
  if (i === 1) { const w = smooth(h, 4.2, 4.5) * (1 - smooth(h, 5.2, 5.5)); P = lerpP(P, {...P, armR: Lb(160, 14, 172, 8)}, easeBack(w, 1.5)); }
  if (i === 2) { const w = smooth(h, 3.6, 3.9) * (1 - smooth(h, 4.8, 5.1)); P = lerpP(P, {...P, armL: Lb(150, 55, 197, -55), hRoll: -12}, easeBack(w, 1.4)); }
  const ph = (((tt - T0) / HOUR + i * 0.37) % 1 + 1) % 1;
  const sk = strokeK(ph);
  const jamPaint = paintBack(0.3 + 0.35 * Math.sin(tt * 3.6 + i), tt + i);
  const jp = {...jamPaint, side: 7 * bumpSq(tt, i + 1), hYaw: -40 * Math.max(0, Math.sin(tt * 1.8 + i * 1.7))};
  P = lerpP(P, jp, easeBack(wJ, 1.2));
  P = lerpP(P, paintBack(sk, tt + i), wP * (1 - wDone));
  P = lerpP(P, proudP(tt + i, 20 - i * 12), easeBack(wDone, 1.1));
  // walking overrides: turn to the walking direction
  if (ww > 0.01) {
    const wk = walk(vx < 0 ? -90 : 90, x * 0.09 + i);
    P = lerpP(P, wk, ww);
  }
  const arr = T0 + HOUR * (4.1 + i * 0.22);
  const ss = tt - arr;
  const sq = ss >= 0 && ss < 0.6 ? Math.exp(-ss * 9) * Math.cos(ss * 26) : 0;
  const sy = 1 - 0.07 * sq - 0.08 * bumpSq(tt, i + 1);
  const rollOn = (wJ > 0.5 || wP * (1 - wDone) > 0.5) && ww < 0.3 && projectStatus(tt, false) !== 'COMPLETED';
  const kk = wJ > 0.5 ? 0.3 + 0.35 * Math.sin(tt * 3.6 + i) : sk;
  const roll = rollOn ? {x: x + ROLL_DX + 8, y: FENCE_H - 22 - kk * (FENCE_H - 44)} : null;
  return {x, P, sy, roll, ww: clamp(ww * 1.2, 0, 1), phi: gaitPhase(x)};
};

// follow-through on position + turning (overshoot when they stop)
const withFollow = (fn: (tt: number) => Fig, t: number): Fig => {
  const b0 = fn(t);
  const dt = 1 / 60, n = 14;
  const samples = Array.from({length: n}).map((_, i) => fn(t - i * dt));
  const lag = (tau: number, get: (f: Fig) => number) => {
    let w = 0, a = 0;
    samples.forEach((s, i) => { const ww = Math.exp(-(i * dt) / tau); w += ww; a += ww * get(s); });
    return a / w;
  };
  const ya = lag(0.05, (f) => f.P.yaw), yb = lag(0.1, (f) => f.P.yaw);
  const ha = lag(0.05, (f) => f.P.hYaw), hb = lag(0.12, (f) => f.P.hYaw);
  return {...b0, P: {...b0.P, yaw: ya + 0.5 * (ya - yb), hYaw: ha + 0.8 * (ha - hb)}};
};

// ---- "The Professional" (ProVec) driven by the same 3D pose model as the old puppet ----
// The puppet's skeleton is projected to the screen; every limb's screen angle becomes the 2D rig angle of the per-view artwork,
// and the view (front / 3/4 / side / 3/4 back / back) is chosen by the pose's yaw with the existing crossfade.
const PRO_SC = 0.6;
const gaitPhase = (x: number) => (x / ((2 * WALK.stride * PRO_SC) / WALK.duty)) * 2 * Math.PI; // one gait cycle per ground distance covered
const angDown = (dx: number, dy: number) => (Math.atan2(-dx, dy) * 180) / Math.PI; // 0 = hanging down, + = clockwise on screen
const proPoseFor = (P: P3, view: ProView, flip: boolean, holdRoller: boolean): ProPose => {
  const J = joints(P) as Record<string, {x: number; y: number; d: number}>;
  const m = flip ? -1 : 1;
  const X = (k: string) => m * J[k].x, Y = (k: string) => J[k].y;
  const vec = (a: string, b: string) => [X(b) - X(a), Y(b) - Y(a)] as [number, number];
  const aOf = (a: string, b: string) => { const [dx, dy] = vec(a, b); return angDown(dx, dy); };
  const tau = (() => { const [dx, dy] = vec('pel', 'neck'); return (Math.atan2(dx, -dy) * 180) / Math.PI; })();
  const pick = (kA: string, kB: string, depth: boolean): ['R' | 'L', 'R' | 'L'] => {
    const rA = depth ? J[kA + 'R'].d >= J[kA + 'L'].d : X(kA + 'R') <= X(kA + 'L');
    return rA ? ['R', 'L'] : ['L', 'R'];
  };
  const side = view === 'side';
  const [armA, armB] = pick('sh', 'sh', side), [legA, legB] = pick('hi', 'hi', side);
  const o: any = {torso: tau};
  (['A', 'B'] as const).forEach((s, i) => {
    const arm = i === 0 ? armA : armB, leg = i === 0 ? legA : legB;
    const u = aOf('sh' + arm, 'el' + arm), f = aOf('el' + arm, 'ha' + arm);
    o['u' + s] = u - tau; o['f' + s] = f - u;
    const t = aOf('hi' + leg, 'kn' + leg), sh = aOf('kn' + leg, 'an' + leg);
    o['t' + s] = t; o['s' + s] = sh - t;
    if (holdRoller && J['ha' + arm].y < J['sh' + arm].y - 10) o['hand' + s] = 'fist';
  });
  const [hx, hy] = vec('neck', 'head');
  o.head = Math.max(-25, Math.min(25, (Math.atan2(hx, -hy) * 180) / Math.PI - tau));
  return o;
};

const HANDLE = {dx: 14, dy: -34}; // where the hand grips the roller handle, relative to the roller (screen px)
const wrapDeg = (a: number) => ((a + 540) % 360) - 180;

// two-bone IK in screen space: shoulder S -> elbow -> hand tip T. Returns absolute screen directions of both bones (deg, cw+).
const ik2 = (S: [number, number], T: [number, number], l1: number, l2: number) => {
  let dx = T[0] - S[0], dy = T[1] - S[1];
  const d = Math.max(Math.abs(l1 - l2) + 1e-3, Math.min(Math.hypot(dx, dy), (l1 + l2) * 0.985));
  const base = Math.atan2(dy, dx), cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), A = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const cand = [base + A, base - A].map((a1) => {
    const E: [number, number] = [S[0] + l1 * Math.cos(a1), S[1] + l1 * Math.sin(a1)];
    return {a1, E, a2: Math.atan2(T[1] - E[1], T[0] - E[0])};
  });
  const pick = cand[0].E[1] + 0.4 * cand[0].E[0] >= cand[1].E[1] + 0.4 * cand[1].E[0] ? cand[0] : cand[1]; // elbow drops / points outward
  return {d1: (pick.a1 * 180) / Math.PI, d2: (pick.a2 * 180) / Math.PI};
};

const buildPose = (fig: Fig, view: ProView, flip: boolean, proj: number): ProPose => {
  const base = proPoseFor(fig.P, view, flip, !!fig.roll) as any;
  let o: any = base;
  // walking: the authored gait (foot roll, pelvis bounce, arm swing) replaces the projected puppet limbs
  if (fig.ww > 0.02) {
    const dirS = fig.P.yaw < 0 ? -1 : 1;
    const g: any = proWalk(fig.phi * dirS, 1, view, proj);
    o = blendPose({...base, hand: undefined}, {...g, head: base.head * 0.5}, proEase(clamp(fig.ww, 0, 1)));
  }
  // painting from behind: the hand holds the roller handle (IK), the body leans / the free arm counter-swings
  if (fig.roll && view === 'back' && fig.ww < 0.3) {
    const kk = clamp((FENCE_H - 22 - fig.roll.y) / (FENCE_H - 44), 0, 1.05);
    o = {...o, torso: 10 * (0.5 - kk), head: -4 + 9 * kk, dx: 4 * (kk - 0.5), dy: -5 * kk, uA: 6 + 12 * (kk - 0.5), fA: -4 - 5 * kk, handB: 'fist', hrB: clamp(-(fig.rollV ?? 0) * 0.045, -26, 26)};
    const pl0 = proPlace(view, o, fig.x, BASE_Y, PRO_SC, flip);
    const f0 = proFK(view, {...o, uB: 0, fB: 0});
    const tp = (q: Pt) => { const m = pl0.map(q); return [m.x, m.y] as [number, number]; };
    const S = tp(f0.shB), E0 = tp(f0.elB), H0 = tp(f0.haB);
    const l1 = Math.hypot(E0[0] - S[0], E0[1] - S[1]), l2 = Math.hypot(H0[0] - E0[0], H0[1] - E0[1]);
    const T: [number, number] = [fig.roll.x + HANDLE.dx, fig.roll.y + 16 + HANDLE.dy];
    const {d1, d2} = ik2(S, T, l1, l2);
    const th1 = (Math.atan2(E0[1] - S[1], E0[0] - S[0]) * 180) / Math.PI, th2 = (Math.atan2(H0[1] - E0[1], H0[0] - E0[0]) * 180) / Math.PI;
    o.uB = wrapDeg(d1 - th1); o.fB = wrapDeg(d2 - d1 - (th2 - th1)); o.__ik = 1;
  }
  return o;
};

// temporal smoothing = follow-through: every joint is a causal exponential average of its own recent past (a pure function of the frame),
// the distal joints (forearm, hand) lag more than the proximal ones, so limbs whip and settle instead of snapping.
const TAU: Record<string, number> = {torso: 0.07, head: 0.1, dx: 0.06, dy: 0.05, uA: 0.05, uB: 0.05, fA: 0.09, fB: 0.09, tA: 0.045, tB: 0.045, sA: 0.05, sB: 0.05, ftA: 0.05, ftB: 0.05, hrA: 0.1, hrB: 0.1};
const SMOOTH_N = 12, SMOOTH_DT = 1 / 60;
const smoothPose = (samples: any[]): ProPose => {
  const cur = samples[0], out: any = {...cur};
  for (const k of Object.keys(TAU)) {
    if (cur.__ik && (k === 'uB' || k === 'fB')) continue; // the gripping arm must stay glued to the roller
    let w = 0, a = 0;
    samples.forEach((p, i) => { const ww = Math.exp(-(i * SMOOTH_DT) / TAU[k]); w += ww; a += ww * (p[k] ?? 0); });
    out[k] = a / w;
  }
  return out;
};

const Actor: React.FC<{fig: Fig; figFn: (tt: number) => Fig; t: number; id: string; dark?: boolean}> = ({fig, figFn, t}) => {
  // view crossfade only while the body is really turning: a standing pose whose yaw sits near a view boundary must not show two
  // half-transparent heads (double face). When the yaw is (almost) still the blend snaps to the nearest single view.
  const turn = Math.abs(fig.P.yaw - figFn(t - 1 / 30).P.yaw) * 30;                // deg / s
  const hold = 1 - smooth(turn, 12, 40);
  const vb0 = viewBlend(fig.P.yaw);
  const wB = vb0.b ? vb0.w + (((vb0.w > 0.5 ? 1 : 0) - vb0.w) * hold) : 0;
  const vb = {...vb0, w: wB};
  const sx = 1 / Math.max(0.85, fig.sy);
  const r = fig.roll;
  const views: {v: ProView; flip: boolean; op: number}[] = [];
  if (1 - clamp(2 * vb.w - 1, 0, 1) > 0.001) views.push({v: vb.a, flip: vb.flipA, op: 1 - clamp(2 * vb.w - 1, 0, 1)});
  if (vb.b && clamp(2 * vb.w, 0, 1) > 0.001) views.push({v: vb.b, flip: vb.flipB, op: clamp(2 * vb.w, 0, 1)});
  const past = Array.from({length: SMOOTH_N}).map((_, i) => (i === 0 ? fig : figFn(t - i * SMOOTH_DT)));
  past.forEach((f, i) => { const g = figFn(t - i * SMOOTH_DT - 1 / 30); (f as any).rollV = f.roll && g.roll ? (f.roll.y - g.roll.y) * 30 : 0; });
  const poses = views.map((q) => smoothPose(past.map((f, i) => buildPose(i === 0 ? fig : {...f, P: {...f.P, yaw: fig.P.yaw}}, q.v, q.flip, vb.proj))));
  const q0 = views[0];
  const pl = proPlace(q0.v, poses[0], fig.x, BASE_Y, PRO_SC, q0.flip);
  const hA = pl.map(pl.fk.haA), hB = pl.map(pl.fk.haB);
  const hand = (poses[0] as any).__ik ? hB : hA.y < hB.y ? hA : hB;
  const squash = 1 - 0.05 * Math.sin(Math.PI * vb.w);
  // squash & stretch: bend the knees under a low reach, rise onto the toes at the top of the stroke
  const kkS = r && fig.ww < 0.3 ? clamp((FENCE_H - 22 - r.y) / (FENCE_H - 44), 0, 1) : 0.5;
  const ssy = r && fig.ww < 0.3 ? 1 - 0.045 * (1 - kkS) + 0.02 * kkS : 1;
  return (
    <g>
      <ellipse cx={fig.x} cy={BASE_Y + 3} rx={46} ry={8} fill="#000" opacity={0.42} />
      {r && (
        <g>
          <line x1={hand.x} y1={hand.y} x2={r.x} y2={r.y + 16} stroke="#d8d8e0" strokeWidth={4} strokeLinecap="round" />
          <path d={`M${r.x},${r.y + 16} L${r.x},${r.y + 11} M${r.x - 27},${r.y + 11} L${r.x + 27},${r.y + 11}`} stroke="#9a9aa8" strokeWidth={3} fill="none" strokeLinecap="round" />
          <rect x={r.x - 31} y={r.y - 10} width={62} height={21} rx={10.5} fill="#f4f4f8" stroke="#ff1f3d" strokeWidth={3} style={{filter: 'drop-shadow(0 0 6px rgba(255,255,255,.5))'}} />
        </g>
      )}
      <g transform={`translate(${fig.x},${BASE_Y}) scale(${sx * squash},${fig.sy * ssy}) translate(${-fig.x},${-BASE_Y})`}
        style={{filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.12)) drop-shadow(0 4px 14px rgba(255,31,61,0.25))'}}>
        {views.map((q, i) => <g key={q.v + q.flip} opacity={q.op}><ProVecFigure view={q.v} P={poses[i]} x={fig.x} y={BASE_Y} scale={PRO_SC} flip={q.flip} smoothArms /></g>)}
      </g>
    </g>
  );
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
type Pt = [number, number];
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

  const sheenX = ((t * 240 + (solo ? 0 : 520)) % 2400) - 600;
  const focus = interpolate(t, [TM(3.4), TM(3.95), TM(5.9), TM(6.45)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const dim = solo ? focus : 0;
  const ent = easeOut((t - delay) / 1.1);
  const flick = 0.5 + 0.5 * Math.sin(t * 9.5) * Math.sin(t * 3.1 + 1);
  const lateK = smooth(t, doneT + 0.35, doneT + 0.9);
  const cid = solo ? 'cc-solo' : 'cc-team';

  // ---- accents
  const trail: JSX.Element[] = [];
  const drops: JSX.Element[] = [];
  const dusts: JSX.Element[] = [];
  for (let k = 0; k < dH; k++) {
    if (Pc(k + 1, solo) > Pc(k, solo)) {
      const e = T0 + HOUR * (k + 0.69);
      if (t - e >= 0 && t - e < 0.6) { const rr = mainFig(e, solo).roll; if (rr) drops.push(<Droplets key={`d${k}`} p0={[rr.x, rr.y]} s={t - e} seed={k % 3} />); }
    }
    if (k + 1 < dH && Math.abs(standX(k + 1, solo) - standX(k, solo)) > 1) dusts.push(<Puff key={`p${k}`} x={standX(k + 1, solo)} s={t - (T0 + HOUR * (k + 1))} />);
  }
  if (!solo) [0, 1, 2].forEach((i) => dusts.push(<Puff key={`a${i}`} x={xT(3, false) + 170 + i * 92} s={t - (T0 + HOUR * (4.1 + i * 0.22))} />));
  const bursts = !solo ? JAM_EV.map((e, j) => {
    const [l, r] = pairOf(j);
    const xa = l === 0 ? mainFig(e, false).x : helperLayout(e, l - 1);
    const xb = helperLayout(e, r - 1);
    return <Burst key={j} x={(xa + xb) / 2 + 10} y={FENCE_H - 60} s={t - e - 0.05} />;
  }) : [];
  const speedLines = helpers.map((hf, i) => {
    const vv = (hf.x - helperFig(t - 1 / 30, i).x) * 30;
    const sp = Math.abs(vv);
    if (sp < 50 || wJ > 0.3) return null;
    const dirn = vv < 0 ? 1 : -1;
    return [0, 1, 2].map((q) => (
      <line key={`${i}${q}`} x1={hf.x + dirn * 30} y1={FENCE_H - 10 - q * 34} x2={hf.x + dirn * (30 + clamp(sp, 0, 160) * 0.5)} y2={FENCE_H - 10 - q * 34}
        stroke="#fff" strokeOpacity={0.3} strokeWidth={3} strokeLinecap="round" />
    ));
  });

  const actors = (fx: boolean) => (
    <>
      {fx && <g>{dusts}{trail}{drops}{speedLines}</g>}
      {helpers.map((hf, i) => <Actor key={i} fig={hf} figFn={(tt) => helperFig(tt, i)} t={t} id={`${cid}-h${i}${fx ? 'a' : 'r'}`} dark={!solo} />)}
      <Actor fig={main} figFn={(tt) => mainFig(tt, solo)} t={t} id={`${cid}-m${fx ? 'a' : 'r'}`} dark={!solo} />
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
        <PopBubble key={`q${i}`} x={hf.x} y={-52} text="?" birth={T0 + HOUR * (3.4 + i * 0.28)} t={t} a={smooth(h, 3.3 + i * 0.28, 3.5 + i * 0.28) * (1 - smooth(h, 5.7, 6))} />
      ))}
      {fx && jamOn && helpers.map((hf, i) => {
        const evs = JAM_EV.filter((e, j) => e <= t && pairOf(j).includes(i + 1));
        const birth = evs.length ? evs[evs.length - 1] : T0 + HOUR * 6.1;
        return <PopBubble key={`b${i}`} x={hf.x} y={-56} text="!!" danger birth={birth} t={t} a={smooth(h, 6.1 + i * 0.12, 6.4 + i * 0.12) * (1 - smooth(h, 8.8, 9.1))} />;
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
        <clipPath id={`${cid}-act`}><rect x={-40} y={-200} width={880} height={500} rx={22} /></clipPath>
        <FenceF t={t} solo={solo} />
        <g clipPath={`url(#${cid}-act)`}>{actors(true)}</g>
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
export const BrooksLawPro: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const finalIn = easeIO(clamp((t - 12.6 - FS) / 1.0, 0, 1));
  const fadeOut = interpolate(t, [DURATION - 1.3, DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const intro = easeOut(t / 1.2);
  const cam = interpolate(t, [0, DURATION], [1.0, 1.055]);
  const camX = interpolate(t, [0, 12.6 + FS], [-14, 14], {extrapolateRight: 'clamp'});
  const stageOpacity = interpolate(finalIn, [0, 1], [1, 0.18]);
  const stageScale = interpolate(finalIn, [0, 1], [1, 0.93]);
  return (
    <AbsoluteFill style={{background: '#0a0406', opacity: fadeOut, overflow: 'hidden'}}>
      <style>{fontCss}</style>
      <Audio src={staticFile('audio-slow.wav')} />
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
      <Cap from={0.9} to={TM(3.4)} t={t} lines={[[{t: 'Same fence.'}, {t: 'Both behind schedule.', r: true}]]} />
      <Cap from={TM(3.4)} to={TM(6.4)} t={t} lines={[[{t: 'One gets 3 extra painters…'}], [{t: 'so he'}, {t: 'stops to train them.', r: true}]]} />
      <Cap from={TM(6.4)} to={TM(9.2)} t={t} lines={[[{t: 'Then they get in'}, {t: "each other's way.", r: true}]]} />
      <Cap from={TM(9.2)} to={12.8 + FS} t={t} lines={[[{t: 'The painter working alone'}, {t: 'finishes first.', r: true}]]} />
      {t > 12.5 + FS && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
          <div>
            <Words text="Adding people to a late project" start={12.9 + FS} t={t} size={92} />
            <div style={{height: 6}} />
            <Words text="makes it later." start={14.0 + FS} t={t} size={124} color={RED} glow weight={600} gap={0.16} />
            <div style={{margin: '46px auto 0', width: 200 * easeOut((t - 15 - FS) / 1.0), height: 2, background: `linear-gradient(90deg, transparent, ${RED}, transparent)`}} />
            <div style={{marginTop: 26, fontFamily: sans, fontWeight: 300, fontSize: 24, letterSpacing: 6, color: 'rgba(255,255,255,0.65)', opacity: easeOut((t - 16 - FS) / 0.9), transform: `translateY(${(1 - easeOut((t - 16 - FS) / 0.9)) * 12}px)`, textTransform: 'uppercase'}}>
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
