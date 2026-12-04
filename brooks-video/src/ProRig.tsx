// Cut-out rig for "The Professional": the part images were cut from the character's own
// turnaround (assets/pro/cut_parts.py) and are rotated rigidly about their joints.
import React from 'react';
import {staticFile} from 'remotion';
import rigJson from './proRig.json';
import {gait, WALK, RUN, LegGeom, gaitGain, smootherstep, mixLoco, softMin} from './ProMotion';

type Pt = [number, number];
type PartBox = {file: string; x: number; y: number; w: number; h: number};
type ViewRig = {joints: Record<string, Pt | null>; parts: Record<string, PartBox>};
type HandBox = PartBox & {wrist: Pt; dir: number; len: number};
const RIG = rigJson as unknown as Record<string, ViewRig>;
const HANDS = (rigJson as unknown as {hands: Record<string, HandBox>}).hands;
const HS = 0.56; // body-part hands are drawn bigger than the turnaround figures

export type ProView = 'front' | 'q_front' | 'side' | 'q_back' | 'back';
// angles in degrees, screen plane, clockwise positive, for the right-facing figure.
// u = upper arm, f = forearm (relative), t = thigh, s = shin (relative). A = screen-left limb, B = screen-right limb.
export type HandName = 'open' | 'fist' | 'up' | 'relax' | 'point';
export type ProPose = Partial<Record<'torso' | 'head' | 'uA' | 'fA' | 'uB' | 'fB' | 'tA' | 'sA' | 'tB' | 'sB' | 'ftA' | 'ftB' | 'dx' | 'dy' | 'hrA' | 'hrB', number>> & {
  // ftA/ftB = extra foot pitch about the ankle (deg, + = toes down), relative to the shin
  handA?: HandName; handB?: HandName; mirA?: boolean; mirB?: boolean; // swap-in hand sprites (hr = extra hand rotation)
};
const deg = (a: Pt, b: Pt) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

const rot = (p: Pt, c: Pt, a: number): Pt => {
  const r = (a * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)];
};

const restGround = (v: ProView) => {
  const j = RIG[v].joints;
  return Math.max(j.anA![1], j.anB ? j.anB[1] : 0) + 36;
};

// side view has a single visible arm/leg: the far ones reuse them (darkened)
const limbSrc = (v: ProView, s: 'A' | 'B') => (v === 'side' ? 'A' : s);

// forward kinematics: world joint positions in sheet coords (before placement)
export const proFK = (v: ProView, P: ProPose) => {
  const j = RIG[v].joints;
  const g = (k: string) => j[k] as Pt;
  const pel = g('pel');
  const T = (p: Pt) => rot(p, pel, P.torso ?? 0);
  const out: Record<string, Pt> = {pel, neck: T(g('neck'))};
  out.headTop = T(rot([g('neck')[0], g('neck')[1] - 70], g('neck'), P.head ?? 0));
  for (const s of ['A', 'B'] as const) {
    const L = limbSrc(v, s);
    const u = P[`u${s}`] ?? 0, f = P[`f${s}`] ?? 0, t = P[`t${s}`] ?? 0, sh = P[`s${s}`] ?? 0;
    const S = g('sh' + L), E = g('el' + L), W = g('wr' + L);
    const hn = P[`hand${s}`];
    let tip: Pt = [W[0] + (W[0] - E[0]) * 0.55, W[1] + (W[1] - E[1]) * 0.55];
    if (hn) {
      const a = ((deg(E, W) + (P[`hr${s}`] ?? 0)) * Math.PI) / 180, l = HANDS[hn].len * HS * 0.8;
      tip = [W[0] + Math.cos(a) * l, W[1] + Math.sin(a) * l];
    }
    out['sh' + s] = T(S);
    out['el' + s] = T(rot(E, S, u));
    out['wr' + s] = T(rot(rot(W, E, f), S, u));
    out['ha' + s] = T(rot(rot(tip, E, f), S, u));
    const Hh = g('hi' + L), K = g('kn' + L), An = g('an' + L);
    out['hi' + s] = Hh;
    out['kn' + s] = rot(K, Hh, t);
    out['an' + s] = rot(rot(An, K, sh), Hh, t);
  }
  return out;
};

export const viewOf = (yaw: number): {view: ProView; flip: boolean} => {
  let y = ((yaw % 360) + 540) % 360 - 180; // (-180, 180]
  const flip = y < 0;
  y = Math.abs(y);
  const views: ProView[] = ['front', 'q_front', 'side', 'q_back', 'back'];
  return {view: views[Math.min(4, Math.round(y / 45))], flip};
};

// world placement helpers so props (roller, labels) can follow the hands
export const proPlace = (v: ProView, P: ProPose, x: number, y: number, scale: number, flip = false, ground = true) => {
  const fk = proFK(v, P);
  const j = RIG[v].joints;
  const restAn = Math.max(j.anA![1], j.anB ? j.anB[1] : 0);
  const lowAn = Math.max(fk.anA[1], fk.anB[1]);
  const gy = ground ? restAn - lowAn : 0;
  // anchor on the middle of the hips, not the pelvis joint: the 3/4 views carry the pelvis off-centre, which made every
  // view swap (and the crossfade between views) jump sideways
  const ax = j.hiB ? ((j.hiA as Pt)[0] + (j.hiB as Pt)[0]) / 2 : (j.pel as Pt)[0], G = restGround(v);
  const map = (p: Pt) => ({x: x + (flip ? -1 : 1) * (p[0] - ax + (P.dx ?? 0)) * scale, y: y + (p[1] - G + gy + (P.dy ?? 0)) * scale});
  return {fk, gy, ax, G, map};
};

export const ProFigure: React.FC<{view: ProView; P: ProPose; x: number; y: number; scale: number; flip?: boolean; ground?: boolean; squash?: number}> = ({
  view: v, P, x, y, scale, flip = false, ground = true, squash = 1,
}) => {
  const R = RIG[v];
  const j = R.joints as Record<string, Pt>;
  const {gy, ax, G} = proPlace(v, P, x, y, scale, flip, ground);
  const tr = (p: Pt, a: number) => `rotate(${a.toFixed(3)} ${p[0]} ${p[1]})`;
  const torsoT = tr(j.pel, P.torso ?? 0);

  const img = (name: string, transform: string, dark = false, key?: string) => {
    const b = R.parts[name];
    if (!b) return null;
    return (
      <image key={key ?? name} href={staticFile('pro/' + b.file)} x={b.x} y={b.y} width={b.w} height={b.h} transform={transform}
        preserveAspectRatio="none" style={dark ? {filter: 'brightness(0.86) saturate(0.9)'} : undefined} />
    );
  };
  const arm = (s: 'A' | 'B') => {
    const L = limbSrc(v, s), dark = v === 'side' && s === 'B';
    const uT = `${torsoT} ${tr(j['sh' + L], P[`u${s}`] ?? 0)}`;
    const fT = `${uT} ${tr(j['el' + L], P[`f${s}`] ?? 0)}`;
    const hn = P[`hand${s}`];
    if (!hn) return [img('uarm' + L, uT, dark, 'u' + s), img('farm' + L, fT, dark, 'f' + s)];
    const H = HANDS[hn], W = j['wr' + L], E = j['el' + L];
    const a = deg(E, W) + (P[`hr${s}`] ?? 0) - H.dir;
    const hT = `${fT} translate(${W[0]} ${W[1]}) rotate(${a.toFixed(3)}) scale(${HS} ${HS * (P[`mir${s}`] ? -1 : 1)}) translate(${-H.wrist[0]} ${-H.wrist[1]})`;
    return [
      img('uarm' + L, uT, dark, 'u' + s), img('farm' + L + '_nh', fT, dark, 'f' + s),
      <image key={'h' + s} href={staticFile('pro/' + H.file)} x={H.x} y={H.y} width={H.w} height={H.h} transform={hT}
        preserveAspectRatio="none" style={dark ? {filter: 'brightness(0.86) saturate(0.9)'} : undefined} />,
    ];
  };
  const leg = (s: 'A' | 'B') => {
    const L = limbSrc(v, s), dark = v === 'side' && s === 'B';
    const tT = tr(j['hi' + L], P[`t${s}`] ?? 0);
    const sT = `${tT} ${tr(j['kn' + L], P[`s${s}`] ?? 0)}`;
    return [img('thigh' + L, (dark ? 'translate(-4 0) ' : '') + tT, dark, 't' + s), img('shin' + L, (dark ? 'translate(-4 0) ' : '') + sT, dark, 's' + s)];
  };
  const torso = img('torso', torsoT);
  // trouser fill between the thighs so the background never shows through the crotch seam
  const fk = proFK(v, P);
  const crotch = v === 'side' ? null : (() => {
    const a = fk.hiA, b = fk.hiB, ka = fk.knA, kb = fk.knB;
    const lerp = (p: Pt, q: Pt, k: number): Pt => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    const pts = [[a[0], a[1] - 6], [b[0], b[1] - 6], lerp(b, kb, 0.55), lerp(a, ka, 0.55)];
    return <polygon key="crotch" points={pts.map((p) => p.join(',')).join(' ')} fill="#1d2640" />;
  })();
  const head = img('head', `${torsoT} ${tr(j.neck, P.head ?? 0)}`);

  let order: React.ReactNode[];
  switch (v) {
    case 'front': order = [crotch, leg('A'), leg('B'), torso, head, arm('A'), arm('B')]; break;
    case 'q_front': order = [arm('B'), crotch, leg('B'), leg('A'), torso, head, arm('A')]; break;
    case 'side': order = [arm('B'), leg('B'), leg('A'), torso, head, arm('A')]; break;
    case 'q_back': order = [arm('A'), crotch, leg('A'), leg('B'), torso, arm('B'), head]; break;
    default: order = [crotch, leg('A'), leg('B'), torso, arm('A'), arm('B'), head];
  }
  const sx = (flip ? -1 : 1) * scale;
  return (
    <g transform={`translate(${x} ${y}) scale(${sx * (2 - squash)} ${scale * squash}) translate(${-ax + (P.dx ?? 0)} ${-G + gy + (P.dy ?? 0)})`}>
      {order}
    </g>
  );
};

// ---------- view blending (continuous turning) ----------
// yaw -> up to two neighbouring views + a crossfade weight. Front/back are never mirrored (the watch would jump hands).
const VIEWS: ProView[] = ['front', 'q_front', 'side', 'q_back', 'back'];
export const viewBlend = (yaw: number, half = 0.22) => {
  const y = ((yaw % 360) + 540) % 360 - 180; // (-180, 180]
  const c = Math.abs(y) / 45, i = Math.min(3, Math.floor(c)), f = c - i;
  const flipOf = (v: ProView) => (v === 'front' || v === 'back' ? false : y < 0);
  const w = smootherstep((f - (0.5 - half)) / (2 * half));
  const a = VIEWS[i], b = VIEWS[i + 1];
  // far side of the crossfade: only draw one view
  if (w <= 0) return {a, flipA: flipOf(a), b: null as ProView | null, flipB: false, w: 0, proj: Math.abs(Math.sin(yaw * Math.PI / 180))};
  if (w >= 1) return {a: b, flipA: flipOf(b), b: null as ProView | null, flipB: false, w: 0, proj: Math.abs(Math.sin(yaw * Math.PI / 180))};
  return {a, flipA: flipOf(a), b: b as ProView | null, flipB: flipOf(b), w, proj: Math.abs(Math.sin(yaw * Math.PI / 180))};
};

// ---------- pose library (u = phase in radians; every pose is a pure, continuous function of it) ----------
// leg geometry of a view, read lazily (the vector rig overrides some joints on import). The side view has one visible leg: B reuses A.
const legsOf = (v: ProView): {A: LegGeom; B: LegGeom} => {
  const j = RIG[v].joints as Record<string, Pt>;
  const g = (s: 'A' | 'B'): LegGeom => { const L = limbSrc(v, s); return {hip: j['hi' + L], knee: j['kn' + L], ankle: j['an' + L]}; };
  return {A: g('A'), B: g('B')};
};

// standing: breathing, weight shift and arms that trail the torso (overlapping action). Harmonics 1 and 2 only, so it loops cleanly.
export const proIdle = (u: number): ProPose => {
  const br = Math.sin(u - 0.35);
  return {
    torso: 0.55 * br, head: -1.0 * Math.sin(u - 0.9) + 0.4 * Math.sin(2 * u - 0.2),
    uA: 2 + 1.6 * Math.sin(u - 1.3), fA: -2 - 1.2 * Math.sin(u - 1.9), uB: -2 - 1.6 * Math.sin(u - 1.5), fB: 2 + 1.2 * Math.sin(u - 2.1),
    dx: 0.9 * Math.sin(u + 0.8), dy: -0.7 * (0.5 + 0.5 * br),
  };
};
// walk cycle: phi = phase (one cycle = two steps), amp = 0..1 gait amount (0 = standing), view = the view the pose is for,
// proj = share of the forward/back motion the camera sees (|sin yaw|)
export const proWalk = (phi: number, amp = 1, view: ProView = 'side', proj = 1): ProPose => {
  const L = legsOf(view);
  return gait(L.A, L.B, phi, WALK, amp * gaitGain(proj), proj);
};
export const proRun = (phi: number, amp = 1, view: ProView = 'side', proj = 1): ProPose => {
  const L = legsOf(view);
  const o = gait(L.A, L.B, phi, RUN, amp, proj);
  // the far arm stays tucked behind the body so its sleeve never sticks out of the back (smooth limit, no kink)
  return {...o, uB: softMin(o.uB, 8 * amp), handA: 'fist', handB: 'fist', hrA: -10 * amp, hrB: -10 * amp};
};
// walking <-> standing: k = 0..1 eased by the caller, the idle fades while the gait ramps in
export const proLoco = (uIdle: number, phi: number, k: number, view: ProView = 'side', proj = 1): ProPose =>
  mixLoco(proIdle(uIdle), proWalk(phi, k, view, proj), k * gaitGain(proj));

// back view: right arm raised holding the roller, left arm relaxed. The body leans into each stroke, the head and the free arm trail it.
export const proPaint = (u: number): ProPose => {
  const k = 0.5 - 0.5 * Math.cos(u * 2), kl = 0.5 - 0.5 * Math.cos(u * 2 - 0.7), br = Math.sin(u - 0.35);
  return {
    torso: 1.6 * Math.sin(u * 2 - 0.45) + 0.3 * br, head: -3 + 2 * kl,
    uB: -150 - 10 * k, fB: -40 + 34 * k, handB: 'fist', hrB: 0,
    uA: 4 + 2 * kl + 0.8 * br, fA: -3 - 1.5 * kl, tA: 2 + 0.8 * Math.sin(u * 2 - 0.5), tB: -3, sB: 2,
    dx: 1.1 * Math.sin(u * 2 - 0.4), dy: -0.6 * (0.5 + 0.5 * br),
  };
};
// 3/4 front, arm pointing to the right with the pointing hand; the head nods after the arm, the other arm settles after it
export const proTeach = (u: number): ProPose => {
  const p = Math.max(0, Math.sin(u * 2)) ** 2, pl = Math.max(0, Math.sin(u * 2 - 0.6)) ** 2, br = Math.sin(u - 0.35);
  return {
    torso: -1 - p + 0.35 * br, head: -3 - 2 * pl, uB: -84 + 4 * p, fB: -4 - 3 * pl, handB: 'point',
    uA: 5 + 0.9 * Math.sin(u - 1.2), fA: -8, tA: 1, tB: -2, dy: -0.5 * (0.5 + 0.5 * br),
  };
};
// scratching the head with the screen-left hand
export const proConfused = (u: number): ProPose => {
  const w = Math.sin(u * 2), wl = Math.sin(u * 2 - 0.8), br = Math.sin(u - 0.35);
  return {torso: -1.5 + 0.35 * br, head: 7 - 3 * wl, uA: 122 - 3 * w, fA: 114 - 6 * wl, uB: -3 - 0.8 * Math.sin(u - 1.3), fB: 2, dy: -0.5 * (0.5 + 0.5 * br)};
};
export const proProud = (u: number): ProPose => {
  const b = Math.sin(u * 2), bl = Math.sin(u * 2 - 0.7);
  return {torso: 0.4 * bl, head: 1.2 * bl, uA: 34 + 0.8 * b, fA: -66, uB: -34 - 0.8 * b, fB: 66, dy: -1.5 * (0.5 + 0.5 * b)};
};
export const proT: ProPose = {uA: 78, fA: 6, uB: -77, fB: -11, tA: 3, tB: -3};
