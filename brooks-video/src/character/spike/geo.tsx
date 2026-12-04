// Phase 0 / option B foundation: 3D geometry that renders as FLAT 2D vector.
// Surfaces are meshed, only camera-facing quads are drawn, each filled with ONE flat colour per region (+ a 2-tone cel shade),
// all sitting on one black outline underlay. No gradients, no lighting model: 3D is used only for geometry and rotation.
// Coordinates: V3 = [l, u, f] = [character's LEFT, UP, FORWARD] in character-sheet units (u = -sheetY).
// Camera: orthographic, yaw 0 = character faces the camera, +yaw turns the character toward screen-right.
import React from 'react';

export type V3 = [number, number, number];
export const TAU = Math.PI * 2;
export const OL = '#1c1b21';
export const OW = 1.35; // visible outline width, same as the existing vector art

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]) || 1;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (k: number) => { const t = clamp(k); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// camera-space light (x right, y up, z toward the camera): upper-left-front, like the lit side of the existing art
const LV: V3 = (() => { const v: V3 = [-0.5, 0.55, 0.68]; const l = len(v); return [v[0] / l, v[1] / l, v[2] / l]; })();

export type Surf = {
  s0: number; s1: number; ns: number; nt: number;       // s = along (height / latitude), t = around (0 = front, +pi/2 = character's left)
  pt: (s: number, t: number, lift?: number) => V3;
  ab: (s: number) => [number, number];                    // lateral / depth radius at s (for the horizon test)
  centre: (s: number) => V3;                              // axis point at s (outward-normal test)
  base: (s: number, t: number) => string;                 // region key (boundaries are subdivided: smooth edges)
  shade?: (key: string, n: V3, s: number, t: number) => string; // smooth camera-space normal -> final key (2-tone cel shade)
  sub?: number;                                           // boundary sub-division override (smoother region edges)
  sort?: boolean;                                         // self-overlapping surface: paint in depth bands
};

export type Mesh = {outline: string; bands: Record<string, string>[]};
const f1 = (v: number) => (Math.round(v * 10) / 10).toString();

// A parametrised surface has ONE orientation. Vote over the cells which way cross(ds,dt) points relative to the surface centre,
// so overhangs / steep steps (hair ledges) can never flip individually.
const SIGN = new WeakMap<Surf, number>();
const orientation = (S: Surf): number => {
  const c = SIGN.get(S); if (c !== undefined) return c;
  const ds = (S.s1 - S.s0) / S.ns, dt = TAU / S.nt; let vote = 0;
  for (let i = 0; i < S.ns; i += 2) for (let j = 0; j < S.nt; j += 2) {
    const sA = S.s0 + i * ds, tA = j * dt;
    const P00 = S.pt(sA, tA), P10 = S.pt(sA + ds, tA), P01 = S.pt(sA, tA + dt), P11 = S.pt(sA + ds, tA + dt);
    const n = cross(sub(P11, P00), sub(P01, P10));
    const pc: V3 = [(P00[0] + P11[0]) / 2, (P00[1] + P11[1]) / 2, (P00[2] + P11[2]) / 2];
    vote += dot(n, sub(pc, S.centre(sA + ds / 2))) > 0 ? 1 : -1;
  }
  const r = vote >= 0 ? 1 : -1; SIGN.set(S, r); return r;
};
const norm3 = (v: V3): V3 => { const l = len(v); return [v[0] / l, v[1] / l, v[2] / l]; };
const SUB = 4;           // boundary cells are split SUB x SUB so region edges (hair line, shade edge) are smooth
const BANDS = 96;        // depth bands for surfaces that overlap themselves (head: hair ledge at the nape vs the face)
const BAND_Z = 36;

// Mesh = one black outline underlay + flat colour regions. Region keys come from S.base (static regions) and S.shade (cel shade
// from a SMOOTH per-vertex normal, so shade edges are clean curves, not mesh stairs). Surfaces flagged `sort` are painted in
// depth bands (far -> near) so geometry hidden behind other parts of the same surface can never show through.
export const meshSurf = (S: Surf, yaw: number): Mesh => {
  const orient = orientation(S);
  const ct = Math.cos(yaw), st = Math.sin(yaw);
  const px = (p: V3) => `${f1(p[0] * ct + p[2] * st)},${f1(-p[1])}`;
  const ds = (S.s1 - S.s0) / S.ns, dt = TAU / S.nt, NS = S.ns, NT = S.nt;
  // vertex grid + smooth outward normals (central differences; poles fall back to the radial direction)
  const P: V3[][] = [], N: V3[][] = [];
  for (let i = 0; i <= NS; i++) { P[i] = []; for (let j = 0; j < NT; j++) P[i][j] = S.pt(S.s0 + i * ds, j * dt); }
  for (let i = 0; i <= NS; i++) {
    N[i] = [];
    for (let j = 0; j < NT; j++) {
      const du = sub(P[Math.min(NS, i + 1)][j], P[Math.max(0, i - 1)][j]), dv = sub(P[i][(j + 1) % NT], P[i][(j + NT - 1) % NT]);
      let n = cross(du, dv); const l = Math.hypot(n[0], n[1], n[2]);
      n = l < 1e-4 ? sub(P[i][j], S.centre(S.s0 + i * ds)) : [n[0] * orient, n[1] * orient, n[2] * orient];
      N[i][j] = norm3(n);
    }
  }
  const cam = (n: V3): V3 => [n[0] * ct + n[2] * st, n[1], -n[0] * st + n[2] * ct];
  const paths: Record<string, string>[] = Array.from({length: S.sort ? BANDS : 1}, () => ({}));
  let all = '';
  let rim = true;
  const emit = (key: string, z: number, a: V3, b: V3, c: V3, d: V3) => {
    if (key === 'skip') return;
    const q = `M${px(a)}L${px(b)}L${px(d)}L${px(c)}Z`; all += q;
    const band = S.sort ? Math.max(0, Math.min(BANDS - 1, Math.floor(((z + BAND_Z) / (2 * BAND_Z)) * BANDS))) : 0;
    paths[band][key] = (paths[band][key] ?? '') + q;
  };
  // which cells face the camera (geometric normal); the outline underlay is only needed on cells next to a non-facing cell
  // or the open end of the surface, because every interior outline stroke is covered by the fills painted on top of it
  const face: boolean[][] = [];
  for (let i = 0; i < NS; i++) {
    face[i] = [];
    for (let j = 0; j < NT; j++) {
      const j1 = (j + 1) % NT;
      let n = cross(sub(P[i + 1][j1], P[i][j]), sub(P[i][j1], P[i + 1][j]));
      if (orient < 0) n = [-n[0], -n[1], -n[2]];
      face[i][j] = (-n[0] * st + n[2] * ct) / len(n) > 0;
    }
  }
  const edge = (i: number, j: number) => i === 0 || i === NS - 1 || !face[i - 1][j] || !face[i + 1][j] || !face[i][(j + 1) % NT] || !face[i][(j + NT - 1) % NT];
  for (let i = 0; i < NS; i++) {
    const sA = S.s0 + i * ds, sB = sA + ds;
    for (let j = 0; j < NT; j++) {
      const j1 = (j + 1) % NT, tA = j * dt, tB = tA + dt;
      const P00 = P[i][j], P10 = P[i + 1][j], P01 = P[i][j1], P11 = P[i + 1][j1];
      if (!face[i][j]) continue; // faces away
      rim = edge(i, j);
      const z = ((P00[2] + P11[2]) / 2) * ct - ((P00[0] + P11[0]) / 2) * st;
      const nc = [N[i][j], N[i + 1][j], N[i][j1], N[i + 1][j1]].map(cam) as V3[];
      const keyAt = (s: number, t: number, w: V3) => { const k = S.base(s, t); return S.shade ? S.shade(k, w, s, t) : k; };
      const nm = norm3([nc[0][0] + nc[1][0] + nc[2][0] + nc[3][0], nc[0][1] + nc[1][1] + nc[2][1] + nc[3][1], nc[0][2] + nc[1][2] + nc[2][2] + nc[3][2]]);
      const k0 = keyAt(sA, tA, nc[0]), k1 = keyAt(sB, tA, nc[1]), k2 = keyAt(sA, tB, nc[2]), k3 = keyAt(sB, tB, nc[3]), kc = keyAt((sA + sB) / 2, (tA + tB) / 2, nm);
      if (k0 === k1 && k1 === k2 && k2 === k3 && k3 === kc) { emit(kc, z, P00, P10, P01, P11); continue; }
      // region boundary inside this cell: subdivide and key every sub-cell from the bilinearly interpolated normal
      const G: V3[][] = [];
      const SB = S.sub ?? SUB;
      for (let a = 0; a <= SB; a++) { G[a] = []; for (let b = 0; b <= SB; b++) G[a][b] = S.pt(sA + (a / SB) * ds, tA + (b / SB) * dt); }
      const nAt = (u: number, v: number): V3 => norm3([0, 1, 2].map((c) => (1 - u) * (1 - v) * nc[0][c] + u * (1 - v) * nc[1][c] + (1 - u) * v * nc[2][c] + u * v * nc[3][c]) as V3);
      for (let a = 0; a < SB; a++) for (let b = 0; b < SB; b++) {
        const uc = (a + 0.5) / SB, vc = (b + 0.5) / SB;
        emit(keyAt(sA + uc * ds, tA + vc * dt, nAt(uc, vc)), z, G[a][b], G[a + 1][b], G[a][b + 1], G[a + 1][b + 1]);
      }
    }
  }
  return {outline: all, bands: paths};
};

// ---- decals: shapes defined in surface coordinates, wrapped on the surface, clamped/cut at the horizon ----
export type Decal = {kind: 'fill' | 'line'; pts: [number, number][]; fill?: string; stroke?: string; w?: number; close?: boolean; lift?: number; cap?: 'round' | 'butt'};
const wrapAround = (t: number, c: number) => { let d = (t - c) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

export const Decals: React.FC<{S: Surf; yaw: number; list: Decal[]}> = ({S, yaw, list}) => {
  const ct = Math.cos(yaw), st = Math.sin(yaw);
  const px = (p: V3) => `${f1(p[0] * ct + p[2] * st)},${f1(-p[1])}`;
  return (
    <>
      {list.map((d, i) => {
        const sm = d.pts.reduce((a, p) => a + p[0], 0) / d.pts.length;
        const [a, b] = S.ab(sm);
        const c = -Math.atan2(st / a, ct / b); // centre of the visible interval of t
        const lift = d.lift ?? 0.4;
        const rel = d.pts.map(([s, t]) => [s, wrapAround(t, c)] as [number, number]);
        if (d.kind === 'fill') {
          if (rel.every((p) => Math.abs(p[1]) > Math.PI / 2)) return null;
          const pts = rel.map(([s, t]) => S.pt(s, c + clamp(t, -Math.PI / 2, Math.PI / 2), lift));
          return <path key={i} d={'M' + pts.map(px).join('L') + 'Z'} fill={d.fill ?? '#fff'} stroke={d.stroke ?? 'none'} strokeWidth={d.w ?? 0.8} strokeLinejoin="round" />;
        }
        const runs: string[] = []; let cur: V3[] = [];
        const flush = () => { if (cur.length > 1) runs.push('M' + cur.map(px).join('L') + (d.close && cur.length === rel.length ? 'Z' : '')); cur = []; };
        rel.forEach(([s, t]) => { if (Math.abs(t) < Math.PI / 2 - 0.04) cur.push(S.pt(s, c + t, lift)); else flush(); });
        flush();
        if (!runs.length) return null;
        return <path key={i} d={runs.join('')} fill="none" stroke={d.stroke ?? OL} strokeWidth={d.w ?? 0.8} strokeLinecap={d.cap ?? 'round'} strokeLinejoin="round" />;
      })}
    </>
  );
};

// one mesh -> outline underlay + flat colour regions
export const SurfLayer: React.FC<{S: Surf | Surf[]; yaw: number; fills: Record<string, string>; order: string[]; ow?: number; children?: React.ReactNode}> = ({S, yaw, fills, order, ow = 1, children}) => {
  // several surfaces (head + hair clumps) share one outline underlay and one set of depth bands
  const ms = (Array.isArray(S) ? S : [S]).map((s) => meshSurf(s, yaw));
  const outline = ms.map((m) => m.outline).join('');
  const bands: Record<string, string>[] = ms[0].bands.map((_, bi) => {
    const o: Record<string, string> = {};
    for (const m of ms) for (const k of Object.keys(m.bands[bi])) o[k] = (o[k] ?? '') + m.bands[bi][k];
    return o;
  });
  return (
    <g>
      <path d={outline} fill={OL} stroke={OL} strokeWidth={OW * 2 * ow} strokeLinejoin="round" />
      {bands.map((band, bi) => order.filter((k) => band[k]).map((k) => <path key={bi + k} d={band[k]} fill={fills[k]} stroke={fills[k]} strokeWidth={0.5} strokeLinejoin="round" />))}
      {children}
    </g>
  );
};

// ring-swept surface (torso, arms, neck, belt): rings along s, elliptical cross-section
export type Ring = {l: number; f: number; a: number; b: number};
export const ringSurf = (o: {s0: number; s1: number; ns: number; nt: number; u: (s: number) => number; ring: (s: number) => Ring;
  base?: Surf['base']; shade?: Surf['shade']}): Surf => ({
  s0: o.s0, s1: o.s1, ns: o.ns, nt: o.nt,
  pt: (s, t, lift = 0) => { const r = o.ring(s); return [r.l + (r.a + lift) * Math.sin(t), o.u(s), r.f + (r.b + lift) * Math.cos(t)]; },
  ab: (s) => { const r = o.ring(s); return [r.a, r.b]; },
  centre: (s) => { const r = o.ring(s); return [r.l, o.u(s), r.f]; },
  base: o.base ?? (() => 'main'), shade: o.shade,
});

// piecewise-smooth table lookup (monotone in x)
export const table = (rows: number[][], x: number, col: number) => {
  if (x <= rows[0][0]) return rows[0][col];
  for (let i = 1; i < rows.length; i++) if (x <= rows[i][0]) { const k = smooth((x - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0])); return lerp(rows[i - 1][col], rows[i][col], k); }
  return rows[rows.length - 1][col];
};
export const celLit = (n: V3) => n[0] * LV[0] + n[1] * LV[1] + n[2] * LV[2];
