// Cut-out rig for "The Professional": the part images were cut from the character's own
// turnaround (assets/pro/cut_parts.py) and are rotated rigidly about their joints.
import React from 'react';
import {staticFile} from 'remotion';
import rigJson from './proRig.json';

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
export type ProPose = Partial<Record<'torso' | 'head' | 'uA' | 'fA' | 'uB' | 'fB' | 'tA' | 'sA' | 'tB' | 'sB' | 'dx' | 'dy' | 'hrA' | 'hrB', number>> & {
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
  const ax = (j.pel as Pt)[0], G = restGround(v);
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

// ---------- pose library (u = phase in radians) ----------
export const proIdle = (u: number): ProPose => {
  const b = Math.sin(u);
  return {torso: 0.6 * b, head: -1.2 * Math.sin(u + 0.6), uA: 2 + 1.5 * b, fA: -2, uB: -2 - 1.5 * b, fB: 2, dy: -0.8 * (0.5 + 0.5 * Math.sin(u * 2))};
};
export const proWalk = (phi: number, amp = 1): ProPose => {
  const leg = (ph: number) => {
    const a = 24 * amp * Math.sin(ph);
    const knee = 4 + 50 * amp * Math.pow(Math.max(0, Math.cos(ph + Math.PI / 6)), 1.5);
    return {t: -a, s: knee};
  };
  const LA = leg(phi), LB = leg(phi + Math.PI);
  const sA = Math.sin(phi);
  return {
    torso: -3, head: 2 + Math.sin(phi * 2) * 0.8,
    tA: LA.t, sA: LA.s, tB: LB.t, sB: LB.s,
    uA: 20 * amp * sA, fA: -(10 + 14 * Math.max(0, -sA)), uB: -20 * amp * sA, fB: -(10 + 14 * Math.max(0, sA)),
  };
};
export const proRun = (phi: number): ProPose => {
  const leg = (ph: number) => {
    const a = 6 + 38 * Math.sin(ph);
    const knee = 16 + 96 * Math.pow(Math.max(0, Math.cos(ph + Math.PI / 6)), 1.3);
    return {t: -a, s: knee};
  };
  const LA = leg(phi), LB = leg(phi + Math.PI);
  const sA = Math.sin(phi);
  return {
    torso: -14, head: 9, tA: LA.t, sA: LA.s, tB: LB.t, sB: LB.s,
    uA: -16 + 34 * sA, fA: -92 - 10 * Math.max(0, -sA),
    // far arm stays tucked behind the body so its sleeve never sticks out of the back
    uB: Math.min(6, -16 - 34 * sA), fB: -100 - 10 * Math.max(0, sA),
    handA: 'fist', handB: 'fist', hrA: -10, hrB: -10, dy: -6 * Math.abs(Math.cos(phi)),
  };
};
// back view: right arm raised holding the roller, left arm relaxed
export const proPaint = (u: number): ProPose => {
  const k = 0.5 - 0.5 * Math.cos(u * 2);
  return {
    torso: 1.5 * Math.sin(u * 2), head: -3 + 2 * k,
    uB: -150 - 10 * k, fB: -40 + 34 * k, handB: 'fist', hrB: 0,
    uA: 4 + 2 * k, fA: -3, tA: 2, tB: -3, sB: 2,
  };
};
// 3/4 front, arm pointing to the right with the pointing hand
export const proTeach = (u: number): ProPose => {
  const p = Math.max(0, Math.sin(u * 2)) ** 2;
  return {torso: -1 - p, head: -3 - 2 * p, uB: -84 + 4 * p, fB: -4 - 3 * p, handB: 'point', uA: 5, fA: -8, tA: 1, tB: -2};
};
// scratching the head with the screen-left hand
export const proConfused = (u: number): ProPose => {
  const w = Math.sin(u * 2);
  return {torso: -1.5, head: 7 - 3 * w, uA: 122 - 3 * w, fA: 114 - 6 * w, uB: -3, fB: 2};
};
export const proProud = (u: number): ProPose => {
  const b = Math.sin(u * 2);
  return {torso: 0, head: 1.2 * b, uA: 34, fA: -66, uB: -34, fB: 66, dy: -1.5 * (0.5 + 0.5 * b)};
};
export const proT: ProPose = {uA: 78, fA: 6, uB: -77, fB: -11, tA: 3, tB: -3};
