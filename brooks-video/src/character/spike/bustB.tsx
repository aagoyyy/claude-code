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
// the scalp cap's own hairline sits ~0.1 rad ABOVE the visible one: the visible front/side hairline is formed by the (smooth) hair locks
const HLINE = [[0, 0.8], [0.35, 0.78], [0.7, 0.66], [1.0, 0.42], [1.2, 0.2], [1.4, 0.26], [1.57, 0.26], [1.8, 0.08], [2.1, -0.2], [2.5, -0.5], [Math.PI, -0.7]];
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
// the scalp is only a thin cap; the volume and the ragged silhouette come from the hair clumps below
const hairDelta = (mu: number, l: number) => 0.1 * smooth((mu - hairline(l)) / 0.25);
const faceDelta = (mu: number, l: number) => 0.2 * gauss(l, 0.15) * gauss(mu + 0.37, 0.17) + 0.07 * gauss(l, 0.38) * gauss(mu + 1.05, 0.22);

const headPt = (mu: number, t: number, lift = 0): V3 => {
  const l = wrap(t), d = 1 + hairDelta(mu, l) + faceDelta(mu, l) + lift / 24, cm = mu < 0 ? Math.pow(Math.cos(mu), 0.72) : Math.cos(mu);
  const low = smooth(-mu / 0.9), jaw = smooth(-mu / 0.8) * (1 - smooth((-mu - 0.85) / 0.7)) * smooth((Math.abs(l) - 0.9) / 1.3); // jaw tapers toward the chin and rises toward the ear (as in the reference)
  return [H.rl * d * Math.sin(l) * cm * (1 - 0.07 * low), H.cu + H.ru * d * Math.sin(mu) * (1 - 0.2 * jaw), H.cf + H.rf * d * Math.cos(l) * cm];
};
export const HEAD: Surf = {
  s0: -Math.PI / 2, s1: Math.PI / 2, ns: 56, nt: 128, sub: 6, sort: true, pt: headPt, ab: () => [H.rl, H.rf], centre: () => [0, H.cu, H.cf],
  base: (mu, t) => (mu > hairline(wrap(t)) ? 'hair' : 'skin'),
  
};


// ---------------- hair: individual 3D locks (teardrops) rooted on the skull ----------------
const hash = (k: number) => { const x = Math.sin(k * 12.9898 + 1.234) * 43758.5453; return x - Math.floor(x); };
type Clump = {mu: number; l: number; rot: number; len: number; wid: number; th: number; lift: number; taper: number};
const v3n = (v: V3): V3 => { const q = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / q, v[1] / q, v[2] / q]; };
const v3x = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const clumpSurf = (c: Clump): Surf => {
  const cm = Math.cos(c.mu), sm = Math.sin(c.mu), sl = Math.sin(c.l), cl = Math.cos(c.l);
  const P: V3 = [H.rl * sl * cm, H.cu + H.ru * sm, H.cf + H.rf * cl * cm];
  const n = v3n([P[0] / (H.rl * H.rl), (P[1] - H.cu) / (H.ru * H.ru), (P[2] - H.cf) / (H.rf * H.rf)]);
  const eM = v3n([-H.rl * sl * sm, H.ru * cm, -H.rf * cl * sm]), eL = v3n([H.rl * cl, 0, -H.rf * sl]);
  const a2 = v3n([Math.cos(c.rot) * eM[0] + Math.sin(c.rot) * eL[0], Math.cos(c.rot) * eM[1] + Math.sin(c.rot) * eL[1], Math.cos(c.rot) * eM[2] + Math.sin(c.rot) * eL[2]]);
  const e1 = v3n(v3x(a2, n)), e2 = v3x(n, e1);
  const lf = c.lift - 1.6 - 1.6 * Math.max(0, -Math.sin(c.l)) - 1.2 * Math.max(0, -Math.cos(c.l)), O: V3 = [P[0] + n[0] * lf + e2[0] * c.len * 0.3, P[1] + n[1] * lf + e2[1] * c.len * 0.3, P[2] + n[2] * lf + e2[2] * c.len * 0.3];
  return {
    s0: -Math.PI / 2, s1: Math.PI / 2, ns: 8, nt: 16, sort: true,
    pt: (mu, t, lift = 0) => {
      const a = Math.sin(t) * Math.cos(mu), b = Math.sin(mu), d = Math.cos(t) * Math.cos(mu), k = (1 - c.taper * (0.5 + 0.5 * b)) * (1 + lift / 8);
      return [O[0] + e1[0] * c.wid * k * a + e2[0] * c.len * b + n[0] * c.th * k * d, O[1] + e1[1] * c.wid * k * a + e2[1] * c.len * b + n[1] * c.th * k * d, O[2] + e1[2] * c.wid * k * a + e2[2] * c.len * b + n[2] * c.th * k * d];
    },
    ab: () => [c.wid, c.th], centre: () => O, base: () => 'hair',
    shade: (k, nn) => (celLit(nn) > 0.8 ? 'hairhi' : k),
  };
};
const CLUMPS: Clump[] = (() => {
  const L: Clump[] = []; let k = 0;
  const j = () => hash(k++) - 0.5;
  const add = (mu: number, l: number, rot: number, len: number, wid: number, th: number, lift: number, taper = 0.4) => L.push({mu, l, rot, len, wid, th, lift, taper});
  for (let i = 0; i < 3; i++) add(1.3, i * (TAU / 3) + 0.4, 1.2 + j() * 1.5, 12, 8.5, 7, 2.6);                                                           // crown
  for (let i = 0; i < 7; i++) add(0.98 + j() * 0.1, wrap(i * (TAU / 7) + j() * 0.12), 0.9 + j() * 1.6, 13, 10, 8, 4.8 + j() * 1.5);                      // upper ring
  for (let i = 0; i < 9; i++) { const l = wrap(i * (TAU / 9) + 0.1); if (Math.abs(l) < 1.0) continue; add(0.55 + j() * 0.08, l, Math.PI + j() * 0.8, 13, 10.5, 8.5, 7 + j() * 1.2); } // temples + back
  for (let i = 0; i < 8; i++) { const l = wrap(i * (TAU / 8) + 0.3); if (Math.abs(l) < 2.0) continue; add(0.12 + j() * 0.1, l, Math.PI + j() * 0.6, 12, 8.5, 6.5, 4.6 + j()); }       // behind the ears
  for (let i = 0; i < 6; i++) { const l = wrap(Math.PI + (i - 2.5) * 0.34 + 0.05); add(-0.22 + j() * 0.08, l, Math.PI + j() * 0.4, 10, 7.5, 6, 2.8); }
  for (let i = 0; i < 7; i++) { const l = wrap(Math.PI + (i - 3) * 0.28 + 0.1); add(-0.52 + j() * 0.08, l, Math.PI + j() * 0.4, 11, 7.5, 6, 2.4); }                  // nape
  // quiff: big sweep from the character's right-front over the crown
  add(1.0, -0.55, Math.PI * 0.85, 15, 9, 7.5, 6.3); add(1.08, 0.05, Math.PI * 0.9, 16, 10, 8.5, 7.3); add(0.98, 0.7, Math.PI * 0.8, 13, 8.5, 7.5, 6.3);
  // front hairline: a row of short locks hanging over the forehead; their lower edges (smooth ellipsoid edges) ARE the visible hairline
  add(0.9, -0.15, Math.PI, 5, 7, 4.5, 3.2, 0.5); add(0.92, 0.3, Math.PI, 4.5, 6.5, 4.5, 3.2, 0.5); add(0.9, 0.75, Math.PI, 5, 6.5, 4.5, 3.2, 0.5);
  add(0.75, 1.1, Math.PI, 9, 6, 5, 3.6, 0.55);                                                                   // character's left temple, falls toward the ear
  add(0.6, -1.15, Math.PI, 9, 6.5, 5, 3.8, 0.55);                                                                // character's right temple
  add(0.82, -0.62, Math.PI * 1.02, 11, 4.8, 4.5, 3.6, 0.75);                                                     // the long strand that falls over the right brow
  add(0.1, 1.3, Math.PI, 5, 4, 3.4, 2.4, 0.6); add(0.1, -1.3, Math.PI, 5, 4, 3.4, 2.4, 0.6);                     // sideburns
  return L;
})();
const S_CLUMPS = CLUMPS.map((c, i) => {
  const S = clumpSurf(c), patch = hash(i * 3.7 + 0.5) < 0.4, rim = hash(i * 5.1 + 0.2) < 0.75;
  // 3 flat tones like the reference: base, deep shadow pockets under the locks, and a thin light edge on the upper-left contour
  return {...S, shade: (k: string, nn: V3) => (celLit(nn) < -0.15 ? 'hairsh' : rim && nn[2] < 0.5 && -0.67 * nn[0] + 0.74 * nn[1] > 0.6 ? 'hairhi' : patch && celLit(nn) > 0.92 ? 'hairhi' : k)} as Surf;
});

const ellipse = (mu: number, l: number, dl: number, dm: number, n = 18): [number, number][] =>
  Array.from({length: n}, (_, i) => [mu + dm * Math.sin((i / n) * TAU), l + dl * Math.cos((i / n) * TAU)]);
const faceDecals = (): Decal[] => {
  const out: Decal[] = [];
  for (const sg of [-1, 1]) {
    const le = 0.42 * sg, me = -0.11;
    out.push({kind: 'fill', pts: ellipse(me, le, 0.15, 0.175), fill: OL, lift: 0.5});
    out.push({kind: 'fill', pts: ellipse(me + 0.085, le + 0.055 * sg * sg, 0.05, 0.05, 10), fill: '#fff', lift: 0.7});
    out.push({kind: 'fill', pts: ellipse(me - 0.085, le - 0.05, 0.022, 0.022, 8), fill: '#fff', lift: 0.7});            // second, small glint
    // upper lid: thick line over the eye that flicks out at the outer corner
    out.push({kind: 'line', pts: Array.from({length: 11}, (_, i) => { const a = Math.PI * (1.08 + (i / 10) * 0.84); return [me + 0.185 * -Math.sin(a) * 0.9 + 0.02, le + sg * 0.17 * Math.cos(a) + sg * 0.03 * (i / 10)] as [number, number]; }), w: 1.5, stroke: OL, lift: 0.55});
    // brow: thick arch, higher toward the outside
    out.push({kind: 'line', pts: Array.from({length: 9}, (_, i) => { const k = i / 8; return [0.24 + 0.07 * Math.sin(Math.PI * k) + 0.015 * k, sg * (0.2 + 0.58 * k)] as [number, number]; }), w: 1.5, stroke: OL, lift: 0.5});
  }
  out.push({kind: 'line', pts: [[-0.4, 0.0], [-0.43, 0.03], [-0.4, 0.06]], w: 0.9, stroke: OL, lift: 0.6});
  out.push({kind: 'line', pts: Array.from({length: 9}, (_, i) => { const x = -1 + i / 4; return [-0.66 + 0.075 * x * x, 0.28 * x] as [number, number]; }), w: 1.25, stroke: OL, lift: 0.5});
  return out;
};
// ears: small ellipsoids that stick out of the head
const earSurf = (sg: number): Surf => {
  const c: V3 = [sg * 23, -97.6, -2], r: V3 = [3.3, 6.8, 4.6];
  return {
    s0: -Math.PI / 2, s1: Math.PI / 2, ns: 10, nt: 20,
    pt: (mu, t, lift = 0) => { const cm = Math.cos(mu), k = 1 + lift / 4; return [c[0] + r[0] * k * Math.sin(t) * cm, c[1] + r[1] * k * Math.sin(mu), c[2] + r[2] * k * Math.cos(t) * cm]; },
    ab: () => [r[0], r[2]], centre: () => c, base: () => 'skin',
  };
};

// ---------------- torso / arms ----------------
const TORSO_ROWS = [[126, 11.2, 10.4], [129, 17, 11.5], [131.7, 23, 12.5], [135.5, 31, 14.5], [138.7, 36.5, 16.5], [141.8, 40.5, 18], [146, 43, 19.5], [151, 42, 21], [156, 34, 22], [161, 30, 22.4], [170, 29, 22.2], [185, 27.4, 21.6], [197, 25.4, 20.6], [210, 24.8, 20.0]];
const torsoSurf = (): Surf => ringSurf({
  s0: -204, s1: -127, ns: 100, nt: 72, u: (s) => s,
  ring: (s) => ({l: 0, f: 0, a: table(TORSO_ROWS, -s, 1), b: table(TORSO_ROWS, -s, 2)}),
  // V neckline: skin on the upper chest between the collar wings
  base: (s, t) => {
    const y = -s, ax = table(TORSO_ROWS, y, 1) * Math.abs(Math.sin(t));
    if (y < 146 && Math.cos(t) > 0 && ax < 9.5 * clamp((146 - y) / 18)) return 'skin';   // V neckline: fixed width in the sheet plane
    const sn = Math.abs(Math.sin(t)), c = Math.cos(t);   // shadow the arm casts on the flank of the torso (a 3D band that turns with the body)
    return y > 156 && c > -0.2 && sn > 0.64 && sn < 0.9 ? 'shirtSh' : 'shirt';
  },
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
  s0: -131, s1: -126.8, ns: 3, nt: 56, u: (s) => s, ring: () => ({l: 0, f: -0.6, a: 11.9, b: 11.1}),
  base: () => 'shirt', shade: (k, n) => (k === 'shirt' && celLit(n) < 0 ? 'shirtSh' : k),
});
// arm hanging straight: sleeve, rolled cuff, forearm. sg = +1 character's left
const ARM_LAT = [[134.5, 28], [139.5, 31.5], [146, 34.2], [154, 36], [188, 37.2], [230, 38.6]];
const ARM_R = [[134.5, 1.5], [136.5, 4.5], [139.5, 7.6], [144, 9.6], [150, 10.4], [178, 10.4], [180.5, 12.2], [196, 12.2], [198, 8.4], [230, 6.6]];
const armSurf = (sg: number): Surf => ringSurf({
  s0: -232, s1: -134.5, ns: 72, nt: 32, u: (s) => s,
  ring: (s) => { const y = -s, r = table(ARM_R, y, 1); return {l: sg * table(ARM_LAT, y, 1), f: 1, a: r, b: r}; },
  base: (s) => (-s < 180 ? 'shirt' : -s < 197.5 ? 'cuff' : 'skin'),
  shade: (k, n) => (celLit(n) < 0.0 ? (k === 'skin' ? 'skinsh' : 'shirtSh') : k),
});

const FILL = {skin: C.skin, skinsh: C.skinSh, hair: C.hair, hairsh: '#1f1f27', hairhi: C.hairhi, shirt: C.shirt, shirtSh: C.shirtSh, cuff: C.shirt, belt: C.belt, pants: C.pants, pantsSh: '#172038'};
const circle = (s: number, t: number, ds: number, dt: number, n = 8): [number, number][] => Array.from({length: n}, (_, i) => [s + ds * Math.sin((i / n) * TAU), t + dt * Math.cos((i / n) * TAU)]);

const torsoDecals = (): Decal[] => {
  const L: Decal[] = [];
  const seam = C.seam;
  // placket + buttons
  L.push({kind: 'line', pts: [[-146, 0], [-200, 0]], stroke: seam, w: 0.7, lift: 0.3});
  for (const y of [146, 160, 174, 188]) L.push({kind: 'fill', pts: circle(-y, 0, 1.1, 1.1 / table(TORSO_ROWS, y, 1)), fill: '#fff', stroke: seam, w: 0.5, lift: 0.4});
  // chest pocket on the character's left (screen right in front view): drawn in the sheet plane, then wrapped onto the torso
  const onT = (x: number, y: number): [number, number] => [-y, Math.asin(clamp(x / table(TORSO_ROWS, y, 1), -0.97, 0.97))];
  const pk: [number, number][] = [[9, 153], [24.2, 153], [24.2, 168.3], [22.6, 170.4], [10.6, 170.4], [9, 168.3], [9, 153]];
  L.push({kind: 'line', pts: pk.map(([x, y]) => onT(x, y)), stroke: seam, w: 0.8, close: true, lift: 0.4});
  // collar wings: two flaps lying on the shoulders, meeting in a V (measured in the sheet plane, then wrapped onto the torso)
  const onTorso = onT;
  for (const sg of [-1, 1]) {
    L.push({kind: 'fill', pts: [onTorso(sg * 8, 128.2), onTorso(sg * 16.5, 133), onTorso(sg * 9, 144.5), onTorso(sg * 0.6, 141)], fill: '#fff', stroke: OL, w: 0.9, lift: 0.8});
    L.push({kind: 'fill', pts: [onTorso(sg * 3, 137), onTorso(sg * 0.6, 141), onTorso(sg * 5.5, 141)], fill: C.shirtSh, lift: 0.85}); // soft shadow where the wings meet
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
  const bk = (x: number, y: number): [number, number] => [-y, Math.asin(clamp(x / a, -0.97, 0.97))];
  const rr = (x0: number, x1: number, y0: number, y1: number, r: number): [number, number][] => [[x0 + r, y0], [x1 - r, y0], [x1, y0 + r], [x1, y1 - r], [x1 - r, y1], [x0 + r, y1], [x0, y1 - r], [x0, y0 + r], [x0 + r, y0]];
  L.push({kind: 'line', pts: rr(-5.4, 5.4, 201.9, 209.0, 1.6).map(([x, y]) => bk(x, y)), stroke: C.buckle, w: 1.1, close: true, lift: 0.5});
  L.push({kind: 'line', pts: ([[3, 205.8], [3, 204], [-3, 204], [-3, 207.4], [3, 207.4], [3, 205.9]] as [number, number][]).map(([x, y]) => bk(x, y)), stroke: C.buckle, w: 1.0, lift: 0.5});
  for (const x of [-1.05, -0.5, 0.5, 1.05]) L.push({kind: 'line', pts: [[-200.6, Math.PI + x], [-209.4, Math.PI + x]], stroke: '#17120f', w: 1.1, lift: 0.5});
  return L;
};
const cuffRing = (y: number, stroke: string, w: number): Decal => ({kind: 'line', pts: Array.from({length: 32}, (_, i) => [-y, (i / 31) * TAU] as [number, number]), stroke, w, lift: 0.3});
const cuffDecal = (): Decal[] => [cuffRing(188.4, C.seam, 0.8), cuffRing(180.6, OL, 1.0), cuffRing(197.4, OL, 1.0)];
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
      <SurfLayer key={'ear' + sg} S={S_EAR[sg]} yaw={th} fills={FILL} order={['skin']} ow={0.55}>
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
      <SurfLayer S={[HEAD, ...S_CLUMPS]} yaw={th} fills={FILL} order={['skin', 'hair', 'hairsh', 'hairhi']}>
        <Decals S={HEAD} yaw={th} list={FACE} />
      </SurfLayer>
      {ear(-1, true)}{ear(1, true)}
    </g>
  );
};
export {OW};
export const S_CLUMPS_X = S_CLUMPS; export const S_TORSO_X = S_TORSO; export const S_ARM_X = S_ARM[1];
