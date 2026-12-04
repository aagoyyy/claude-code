// Option B prototype: head + torso (+ upper arms) of "The Professional" as a 3D skeleton/geometry rendered as flat 2D vector.
// Proportions, palette and details are measured from the existing vector art (ProFront/ProBody/ProVec), not invented.
import React from 'react';
import {COLS} from '../../ProFront';
import {Decal, Decals, Surf, SurfLayer, V3, TAU, OL, OW, celLit, clamp, lerp, ringSurf, smooth, table} from './geo';

const C = {...COLS, pants: '#1f2943', hair: '#2c2e38', hairhi: '#585a68'};
const wrap = (t: number) => { let d = t % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const gauss = (d: number, sg: number) => Math.exp(-(d * d) / (sg * sg));

// ---------------- head ----------------
const H = {cu: -90.5, cf: 1, rl: 21.5, ru: 28, rf: 25};
// hairline latitude vs |longitude| (0 = front): forehead, temple, sideburn, above the ear, behind the ear, nape
const HLINE = [[0, 0.66], [0.35, 0.60], [0.7, 0.5], [1.0, 0.24], [1.15, -0.12], [1.35, 0.1], [1.57, 0.1], [1.8, -0.02], [2.1, -0.28], [2.5, -0.55], [Math.PI, -0.75]];
const hermite = (pts: number[][], x: number) => {
  const n = pts.length;
  if (x <= pts[0][0]) return pts[0][1];
  if (x >= pts[n - 1][0]) return pts[n - 1][1];
  let i = 1; while (x > pts[i][0]) i++;
  const p0 = pts[Math.max(0, i - 2)], p1 = pts[i - 1], p2 = pts[i], p3 = pts[Math.min(n - 1, i + 1)];
  const h = p2[0] - p1[0], u = (x - p1[0]) / h;
  const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0])) * h, m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0])) * h;
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p1[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[1] + (u3 - u2) * m2;
};
export const hairline = (l: number) => hermite(HLINE, Math.abs(l)) + 0.18 * Math.sin(l) * (1 - smooth(Math.abs(l) / 1.5)); // lower on the character's right
// wavy volume: [lon, lat, amp, sigmaLon, sigmaLat]; the quiff is the big one
const LOBES: number[][] = [
  [0.15, 0.95, 0.26, 0.55, 0.32], [-0.5, 1.2, 0.10, 0.3, 0.25], [0.7, 1.22, 0.11, 0.3, 0.25], [-1.05, 0.62, 0.09, 0.35, 0.3], [1.1, 0.6, 0.09, 0.35, 0.3],
  [-1.8, 0.8, 0.10, 0.4, 0.35], [1.9, 0.85, 0.09, 0.4, 0.35], [Math.PI, 0.75, 0.10, 0.5, 0.35], [-2.5, -0.2, 0.08, 0.3, 0.2], [2.6, -0.25, 0.07, 0.3, 0.2],
  [3.0, -0.4, 0.06, 0.3, 0.18], [-0.9, 0.38, 0.05, 0.25, 0.2], [0.55, 0.85, 0.07, 0.3, 0.2],
];
// curl bumps: deterministic golden-angle scatter over the hair cap -> the ragged, wavy silhouette of the reference hair
const CURLS: number[][] = Array.from({length: 58}, (_, k) => [wrap(k * 2.39996), 0.05 + 1.05 * ((k * 0.618034) % 1), 0.09 + 0.1 * ((k * 0.37) % 1), 0.11 + 0.06 * ((k * 0.53) % 1)]);
const hairDelta = (mu: number, l: number) => {
  const k = smooth((mu - hairline(l)) / 0.25);
  if (k <= 0) return 0;
  let d = 0.25 + 0.05 * smooth((Math.abs(l) - 1.9) / 0.7);
  for (const [a, b, amp, sl, sm] of LOBES) d += amp * gauss(wrap(l - a), sl) * gauss(mu - b, sm);
  let cu = 0; for (const [a, b, amp, sg] of CURLS) cu += amp * gauss(wrap(l - a) * Math.cos(b), sg) * gauss(mu - b, sg);
  d += 0.17 * Math.tanh(cu / 0.17); // soft cap so overlapping curls near the crown cannot pile up into a tower
  return k * d;
};
const faceDelta = (mu: number, l: number) => 0.15 * gauss(l, 0.14) * gauss(mu + 0.27, 0.16) + 0.06 * gauss(l, 0.45) * gauss(mu + 1.05, 0.2);

const headPt = (mu: number, t: number, lift = 0): V3 => {
  const l = wrap(t), d = 1 + hairDelta(mu, l) + faceDelta(mu, l) + lift / 24, cm = Math.cos(mu);
  return [H.rl * d * Math.sin(l) * cm, H.cu + H.ru * d * Math.sin(mu), H.cf + H.rf * d * Math.cos(l) * cm];
};
export const HEAD: Surf = {
  s0: -Math.PI / 2, s1: Math.PI / 2, ns: 64, nt: 144, sort: true, pt: headPt, ab: () => [H.rl, H.rf], centre: () => [0, H.cu, H.cf],
  base: (mu, t) => (mu > hairline(wrap(t)) ? 'hair' : 'skin'),
  shade: (k, n, mu, t) => (k === 'hair' && celLit(n) + 0.12 * Math.sin(7 * wrap(t) + 3.3 * mu) > 0.84 ? 'hairhi' : k),
};

const ellipse = (mu: number, l: number, dl: number, dm: number, n = 18): [number, number][] =>
  Array.from({length: n}, (_, i) => [mu + dm * Math.sin((i / n) * TAU), l + dl * Math.cos((i / n) * TAU)]);
const faceDecals = (): Decal[] => {
  const out: Decal[] = [];
  for (const sg of [-1, 1]) {
    const le = 0.45 * sg, me = -0.05;
    out.push({kind: 'fill', pts: ellipse(me, le, 0.165, 0.185), fill: OL, lift: 0.5});
    out.push({kind: 'fill', pts: ellipse(me + 0.085, le + 0.055, 0.05, 0.05, 10), fill: '#fff', lift: 0.7});
    // brow: thick arch, higher toward the outside
    out.push({kind: 'line', pts: Array.from({length: 9}, (_, i) => { const k = i / 8; return [0.2 + 0.05 * Math.sin(Math.PI * k) + 0.02 * k, sg * (0.2 + 0.6 * k)] as [number, number]; }), w: 2.2, stroke: OL, lift: 0.5});
  }
  out.push({kind: 'line', pts: [[-0.3, 0.0], [-0.33, 0.03], [-0.3, 0.06]], w: 0.9, stroke: OL, lift: 0.6});
  out.push({kind: 'line', pts: Array.from({length: 9}, (_, i) => { const x = -1 + i / 4; return [-0.56 + 0.075 * x * x, 0.32 * x] as [number, number]; }), w: 1.25, stroke: OL, lift: 0.5});
  return out;
};
// ears: small ellipsoids that stick out of the head
const earSurf = (sg: number): Surf => {
  const c: V3 = [sg * 22.4, -100, -1.2], r: V3 = [2.8, 5.6, 3.6];
  return {
    s0: -Math.PI / 2, s1: Math.PI / 2, ns: 10, nt: 20,
    pt: (mu, t, lift = 0) => { const cm = Math.cos(mu), k = 1 + lift / 4; return [c[0] + r[0] * k * Math.sin(t) * cm, c[1] + r[1] * k * Math.sin(mu), c[2] + r[2] * k * Math.cos(t) * cm]; },
    ab: () => [r[0], r[2]], centre: () => c, base: () => 'skin',
  };
};

// ---------------- torso / arms ----------------
const TORSO_ROWS = [[128, 11.2, 10.4], [134, 13, 11.5], [138, 19, 14], [142, 28, 17], [147, 33, 19], [152, 33, 20], [158, 30.5, 21], [170, 29, 21], [185, 27.4, 20.6], [197, 25.4, 19.6], [210, 24.8, 19.2]];
const torsoSurf = (): Surf => ringSurf({
  s0: -204, s1: -128, ns: 44, nt: 80, u: (s) => s,
  ring: (s) => ({l: 0, f: 0, a: table(TORSO_ROWS, -s, 1), b: table(TORSO_ROWS, -s, 2)}),
  // V neckline: skin on the upper chest between the collar wings
  base: (s, t) => { const y = -s, w = 0.62 * clamp((150 - y) / 13); return y < 150 && Math.abs(wrap(t)) < w ? 'skin' : 'shirt'; },
  shade: (k, n) => (celLit(n) < 0.0 ? (k === 'skin' ? 'skinsh' : 'shirtSh') : k),
});
const beltSurf = (): Surf => ringSurf({
  s0: -210, s1: -200.4, ns: 3, nt: 72, u: (s) => s,
  ring: (s) => ({l: 0, f: 0, a: table(TORSO_ROWS, -s, 1) + 1.3, b: table(TORSO_ROWS, -s, 2) + 1.3}),
  base: () => 'belt',
});
const hipsSurf = (): Surf => ringSurf({
  s0: -218, s1: -207, ns: 3, nt: 72, u: (s) => s,
  ring: () => ({l: 0, f: 0, a: 25.6, b: 19.8}), base: () => 'pants', shade: (k, n) => (celLit(n) < 0 ? 'pantsSh' : k),
});
const neckSurf = (): Surf => ringSurf({
  s0: -132, s1: -108, ns: 6, nt: 40, u: (s) => s, ring: () => ({l: 0, f: -1.2, a: 8.6, b: 8.2}),
  base: () => 'skin', shade: (k, n) => (celLit(n) < -0.1 ? 'skinsh' : k),
});
const collarSurf = (): Surf => ringSurf({
  s0: -135, s1: -126, ns: 4, nt: 56, u: (s) => s, ring: () => ({l: 0, f: -0.6, a: 11.6, b: 10.8}),
  base: (_s, t) => (Math.abs(wrap(t)) < 0.5 ? 'skip' : 'shirt'), shade: (k, n) => (k === 'shirt' && celLit(n) < 0 ? 'shirtSh' : k),
});
// arm hanging straight: sleeve, rolled cuff, forearm. sg = +1 character's left
const ARM_LAT = [[146, 33], [152, 35.5], [188, 38.2], [230, 40]];
const ARM_R = [[146, 5], [151, 10.3], [178, 10.4], [180.5, 12.2], [196, 12.2], [198, 8.4], [230, 6.6]];
const armSurf = (sg: number): Surf => ringSurf({
  s0: -232, s1: -146, ns: 86, nt: 44, u: (s) => s,
  ring: (s) => { const y = -s, r = table(ARM_R, y, 1); return {l: sg * table(ARM_LAT, y, 1), f: 1, a: r, b: r}; },
  base: (s) => (-s < 180 ? 'shirt' : -s < 197.5 ? 'cuff' : 'skin'),
  shade: (k, n) => (celLit(n) < 0.0 ? (k === 'skin' ? 'skinsh' : 'shirtSh') : k),
});

const FILL = {skin: C.skin, skinsh: C.skinSh, hair: C.hair, hairhi: C.hairhi, shirt: C.shirt, shirtSh: C.shirtSh, cuff: C.shirt, belt: C.belt, pants: C.pants, pantsSh: '#172038'};
const circle = (s: number, t: number, ds: number, dt: number, n = 8): [number, number][] => Array.from({length: n}, (_, i) => [s + ds * Math.sin((i / n) * TAU), t + dt * Math.cos((i / n) * TAU)]);

const torsoDecals = (): Decal[] => {
  const L: Decal[] = [];
  const seam = C.seam;
  // placket + buttons
  L.push({kind: 'line', pts: [[-146, 0], [-200, 0]], stroke: seam, w: 0.7, lift: 0.3});
  for (const y of [146, 160, 174, 188]) L.push({kind: 'fill', pts: circle(-y, 0, 1.1, 1.1 / table(TORSO_ROWS, y, 1)), fill: '#fff', stroke: seam, w: 0.5, lift: 0.4});
  // chest pocket on the character's left (screen right in front view)
  const pa = table(TORSO_ROWS, 160, 1), t0 = Math.asin(9 / pa), t1 = Math.asin(24.2 / pa);
  L.push({kind: 'line', pts: [[-151, t0], [-151, t1], [-168.5, t1], [-170.6, t1 - 0.06], [-170.6, t0 + 0.06], [-168.5, t0], [-151, t0]], stroke: seam, w: 0.8, close: true, lift: 0.4});
  // collar wings (outlined white flaps lying on the chest)
  for (const sg of [-1, 1]) {
    L.push({kind: 'fill', pts: [[-127, sg * 0.95], [-143, sg * 0.56], [-150.5, sg * 0.04], [-137, sg * 0.2], [-129.5, sg * 0.45]], fill: '#fff', stroke: OL, w: 0.9, lift: 0.7});
  }
  // back: yoke seam, pleat
  L.push({kind: 'line', pts: Array.from({length: 11}, (_, i) => { const x = -1 + i / 5; return [-(151 + 7 * (1 - x * x)), Math.PI + x * 0.95] as [number, number]; }), stroke: seam, w: 0.8, lift: 0.4});
  L.push({kind: 'line', pts: [[-162, Math.PI - 0.05], [-172, Math.PI - 0.05]], stroke: seam, w: 0.7, lift: 0.4});
  L.push({kind: 'line', pts: [[-162, Math.PI + 0.05], [-172, Math.PI + 0.05]], stroke: seam, w: 0.7, lift: 0.4});
  return L;
};
const beltDecals = (): Decal[] => {
  const L: Decal[] = [];
  const a = table(TORSO_ROWS, 205, 1) + 1.3, w = 5.5 / a;
  L.push({kind: 'line', pts: [[-202.5, -w], [-202.5, w], [-207.3, w], [-207.3, -w], [-202.5, -w]], stroke: C.buckle, w: 1.2, close: true, lift: 0.5});
  L.push({kind: 'line', pts: [[-204.9, -w * 0.4], [-204.9, w * 0.4]], stroke: C.buckle, w: 1.2, lift: 0.5});
  for (const x of [-1.05, -0.5, 0.5, 1.05]) L.push({kind: 'line', pts: [[-200.6, Math.PI + x], [-209.4, Math.PI + x]], stroke: '#17120f', w: 1.1, lift: 0.5});
  return L;
};
const cuffDecal = (): Decal[] => [{kind: 'line', pts: Array.from({length: 24}, (_, i) => [-188, (i / 23) * TAU] as [number, number]), stroke: C.seam, w: 0.8, lift: 0.3}];
const earDecal = (sg: number): Decal[] => [{kind: 'line', pts: Array.from({length: 7}, (_, i) => { const k = -0.5 + i / 6; return [k * 0.9, sg * 1.45] as [number, number]; }), stroke: C.skinSh, w: 0.9, lift: 0.2}];

const FACE = faceDecals();
const TD = torsoDecals(), BD = beltDecals(), CD = cuffDecal();
const S_TORSO = torsoSurf(), S_BELT = beltSurf(), S_HIPS = hipsSurf(), S_NECK = neckSurf(), S_COLLAR = collarSurf();
const S_ARM = {1: armSurf(1), [-1]: armSurf(-1)} as Record<number, Surf>;
const S_EAR = {1: earSurf(1), [-1]: earSurf(-1)} as Record<number, Surf>;

export const BustB: React.FC<{yaw: number; x: number; yBottom: number; scale: number}> = ({yaw, x, yBottom, scale}) => {
  const th = (yaw * Math.PI) / 180, st = Math.sin(th), ct = Math.cos(th);
  const arms = [-1, 1].map((sg) => ({sg, near: -sg * 37 * st > 3}));
  const arm = (sg: number) => (
    <SurfLayer key={'arm' + sg} S={S_ARM[sg]} yaw={th} fills={FILL} order={['skin', 'skinsh', 'shirt', 'shirtSh', 'cuff']}>
      <Decals S={S_ARM[sg]} yaw={th} list={CD} />
    </SurfLayer>
  );
  const ear = (sg: number, over: boolean) => {
    const z = -1.2 * ct - sg * 22.4 * st;
    if (over !== z >= 0) return null;
    return (
      <SurfLayer key={'ear' + sg} S={S_EAR[sg]} yaw={th} fills={FILL} order={['skin']}>
        <Decals S={S_EAR[sg]} yaw={th} list={earDecal(sg)} />
      </SurfLayer>
    );
  };
  return (
    <g transform={`translate(${x} ${yBottom}) scale(${scale}) translate(0 -215)`}>
      {arms.filter((a) => !a.near).map((a) => arm(a.sg))}
      <SurfLayer S={S_NECK} yaw={th} fills={FILL} order={['skin', 'skinsh']} />
      <SurfLayer S={S_HIPS} yaw={th} fills={FILL} order={['pants', 'pantsSh']} />
      <SurfLayer S={S_TORSO} yaw={th} fills={FILL} order={['skin', 'skinsh', 'shirt', 'shirtSh']}>
        <Decals S={S_TORSO} yaw={th} list={TD} />
      </SurfLayer>
      <SurfLayer S={S_BELT} yaw={th} fills={FILL} order={['belt']}>
        <Decals S={S_BELT} yaw={th} list={BD} />
      </SurfLayer>
      <SurfLayer S={S_COLLAR} yaw={th} fills={FILL} order={['shirt', 'shirtSh']} />
      {arms.filter((a) => a.near).map((a) => arm(a.sg))}
      {ear(-1, false)}{ear(1, false)}
      <SurfLayer S={HEAD} yaw={th} fills={FILL} order={['skin', 'hair', 'hairhi']}>
        <Decals S={HEAD} yaw={th} list={FACE} />
      </SurfLayer>
      {ear(-1, true)}{ear(1, true)}
    </g>
  );
};
export {OW};
