// Motion engine for the 2D rig: pure, deterministic math (no JSX, no timers). Everything is a function of a
// frame-derived phase, so Remotion renders it identically on every frame.
//  - easing + pose blending: smooth state transitions
//  - gait: feet follow foot-locked trajectories (constant ground speed while planted), legs are solved with
//    2-bone IK, so the stance foot never slides, the pelvis bounces and shifts like a real body and the sole
//    rolls heel-to-toe. Walk and run are the same generator with different parameters.
import {Easing} from 'remotion';

export type Pt = [number, number];
const RAD = Math.PI / 180;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smoothstep = (k: number) => { const t = clamp(k); return t * t * (3 - 2 * t); };
export const smootherstep = (k: number) => { const t = clamp(k); return t * t * t * (t * (t * 6 - 15) + 10); };
export const wrap01 = (p: number) => ((p % 1) + 1) % 1;
// CSS-style cubic-bezier easing
export const bez = (x1: number, y1: number, x2: number, y2: number) => Easing.bezier(x1, y1, x2, y2);
export const easeInOut = bez(0.45, 0, 0.55, 1);
// smooth one-sided limit: behaves like min(u, m) but without the velocity kink
export const softMin = (u: number, m: number, sharp = 0.35) => m - Math.log(1 + Math.exp((m - u) * sharp)) / sharp;

type Pose = Record<string, any>;
// Interpolate two poses key by key. Numbers are lerped (a missing key counts as 0); sprite names / flags switch at k >= 0.5.
export const blendPose = <T extends Pose>(a: T, b: T, k: number): T => {
  const out: Pose = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key], y = b[key];
    out[key] = (typeof x === 'number' || x === undefined) && (typeof y === 'number' || y === undefined) ? lerp(x ?? 0, y ?? 0, k) : k < 0.5 ? x : y;
  }
  return out as T;
};
// Layer a locomotion pose over an idle base: the idle fades out as `k` (0..1) grows while the gait terms scale themselves
// with their own `amount`, so the sum is continuous at every k and the idle breathing never stops abruptly.
export const mixLoco = <T extends Pose>(idle: T, loco: T, k: number): T => {
  const fade = 1 - easeInOut(clamp(k));
  const out: Pose = {};
  for (const key of new Set([...Object.keys(idle), ...Object.keys(loco)])) {
    const x = idle[key], y = loco[key];
    out[key] = typeof x === 'number' || typeof y === 'number' ? (x ?? 0) * fade + (typeof y === 'number' ? y : 0) : k < 0.5 ? x : y;
  }
  return out as T;
};

// ---------------- gait ----------------
export type LegGeom = {hip: Pt; knee: Pt; ankle: Pt};
export type GaitParams = {
  stride: number;    // half stride length (sheet px): a planted foot travels +stride .. -stride relative to the hip
  duty: number;      // fraction of the cycle a foot is on the ground (< 0.5 means a flight phase = running)
  lift: number;      // swing-foot clearance (px)
  heel: number;      // heel rise of the trailing foot (px)
  bend: number;      // constant knee bend: pelvis height below full leg extension (px)
  bounce: number;    // extra pelvis dip per step (px)
  dipAt: number;     // cycle position where the pelvis is lowest
  flight?: number;   // run: pelvis rise while both feet are off the ground (px)
  lean: number;      // torso lean toward the facing direction (deg)
  arm: number;       // arm swing amplitude (deg)
  armBias?: number;  // arm swing centre (deg, - = forward)
  elbow: [number, number]; // forearm bend: base / extra while the arm is forward (deg)
  sway: number;      // lateral weight shift (px), visible from the front
};
export const WALK: GaitParams = {stride: 27, duty: 0.62, lift: 13, heel: 6, bend: 3.5, bounce: 4.5, dipAt: 0.05, lean: 2.5, arm: 19, elbow: [10, 15], sway: 2.4};
export const RUN: GaitParams = {stride: 46, duty: 0.32, lift: 30, heel: 4, bend: 14, bounce: 6, dipAt: 0.16, flight: 6, lean: 15, arm: 32, armBias: -16, elbow: [84, 14], sway: 1};

// Seen head-on the legs move in depth, which a rigid 2D leg cannot show without bowing sideways: fade the leg gait out
// toward the front/back views (full strength from ~35 deg of yaw).
export const gaitGain = (proj: number) => smoothstep(proj / 0.55);

// stance foot ground speed in px per cycle (for ground markers that must stay under the planted foot)
export const groundSpeed = (G: GaitParams) => (2 * G.stride) / G.duty;

const ang = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
// 2-bone IK in the pose's own parametrisation: thigh angle t and relative shin angle s (deg, rest = 0)
const legIK = (g: LegGeom, target: Pt) => {
  const l1 = Math.hypot(g.knee[0] - g.hip[0], g.knee[1] - g.hip[1]);
  const l2 = Math.hypot(g.ankle[0] - g.knee[0], g.ankle[1] - g.knee[1]);
  const dx = target[0] - g.hip[0], dy = target[1] - g.hip[1];
  const D = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01, (l1 + l2) * 0.9995);
  const phi = Math.atan2(dy, dx);
  const alpha = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
  const th1 = phi - alpha; // the knee always bends toward +x (forward)
  const knee: Pt = [g.hip[0] + l1 * Math.cos(th1), g.hip[1] + l1 * Math.sin(th1)];
  const th2 = Math.atan2(g.hip[1] + D * Math.sin(phi) - knee[1], g.hip[0] + D * Math.cos(phi) - knee[0]);
  const d1 = ang(g.hip, g.knee), d2 = ang(g.knee, g.ankle);
  return {t: (th1 - d1) / RAD, s: (th2 - d2 - th1 + d1) / RAD};
};

// One foot at cycle position p in [0,1): x relative to the hip, height above the ground, sole pitch (deg, + = toes down).
// Every channel is C1-continuous across heel-strike and toe-off, so no velocity jumps.
const foot = (p: number, G: GaitParams) => {
  const {stride: S, duty: d} = G;
  if (p < d) {
    const k = p / d;
    const roll = smootherstep((k - 0.72) / 0.28);              // trailing foot rolls onto the toes
    const strike = 1 - smoothstep(k / 0.22);                   // leading foot lands heel first
    return {x: S - 2 * S * k, lift: G.heel * roll * roll, pitch: 26 * roll - 11 * strike};
  }
  const s = (p - d) / (1 - d);
  const m = (-2 * S * (1 - d)) / d;                            // keep the ground velocity through toe-off and landing
  const x = (2 * s ** 3 - 3 * s ** 2 + 1) * -S + (s ** 3 - 2 * s ** 2 + s) * m + (-2 * s ** 3 + 3 * s ** 2) * S + (s ** 3 - s ** 2) * m;
  const arc = Math.sin(Math.PI * Math.pow(s, 0.85));
  return {x, lift: G.heel * (1 - smootherstep(s * 2)) + (G.lift - G.heel * 0.5) * arc * arc, pitch: lerp(26, -11, smoothstep(s * 1.25))};
};

export type GaitOut = {
  tA: number; sA: number; ftA: number; tB: number; sB: number; ftB: number;
  uA: number; fA: number; uB: number; fB: number;
  torso: number; head: number; dx: number; dy: number;
};

// phase: radians, one full cycle (= two steps) per 2*PI. Leg A is the screen-left / near leg.
// amount 0..1 scales the whole gait (0 = standing), proj 0..1 is how much of the forward/back motion the camera sees (|sin yaw|).
export const gait = (A: LegGeom, B: LegGeom, phase: number, G: GaitParams, amount = 1, proj = 1): GaitOut => {
  const pA = wrap01(phase / (Math.PI * 2)), pB = wrap01(pA + 0.5);
  const fa = foot(pA, G), fb = foot(pB, G);
  const dip = G.bend + G.bounce * (0.5 + 0.5 * Math.cos(4 * Math.PI * (pA - G.dipAt)));
  const leg = (g: LegGeom, f: ReturnType<typeof foot>) => {
    const k = legIK(g, [g.hip[0] + (g.ankle[0] - g.hip[0]) + f.x * proj * amount, g.ankle[1] - dip * amount - f.lift * amount]);
    // keep the sole flat on the ground: cancel the shin's absolute rotation, then add the heel-toe roll
    return {...k, ft: f.pitch * amount - (k.t + k.s)};
  };
  const a = leg(A, fa), b = leg(B, fb);
  // pelvis: planted foot owns the ground (proPlace pins the lowest ankle); in a run both feet leave it for a while
  let air = 0;
  if (G.flight && G.duty < 0.5) {
    const q = wrap01(2 * pA), g0 = 2 * G.duty;
    if (q > g0) air = G.flight * Math.sin((Math.PI * (q - g0)) / (1 - g0)) ** 2;
  }
  const arm = (p: number) => {
    const u = (G.armBias ?? 0) * amount + G.arm * amount * proj * Math.cos(2 * Math.PI * (p - 0.04));
    const fwd = 0.5 - 0.5 * Math.cos(2 * Math.PI * (p - 0.13)); // forearm follows the upper arm ~0.09 cycle later
    return {u, f: -(G.elbow[0] + G.elbow[1] * fwd) * amount};
  };
  const aa = arm(pA), ab = arm(pB);
  const step = 4 * Math.PI * (pA - G.dipAt);
  return {
    tA: a.t, sA: a.s, ftA: a.ft, tB: b.t, sB: b.s, ftB: b.ft,
    uA: aa.u, fA: aa.f, uB: ab.u, fB: ab.f,
    torso: G.lean * amount + 0.8 * amount * Math.cos(step),
    head: -G.lean * 0.55 * amount - 0.7 * amount * Math.cos(step - 0.6), // head stays level and trails the torso
    dx: -G.sway * (1 - proj) * amount * Math.cos(2 * Math.PI * (pA - G.duty / 2)),
    dy: -Math.min(fa.lift, fb.lift) * amount - air * amount,
  };
};
