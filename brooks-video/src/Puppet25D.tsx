// 2.5D puppet: 3D skeleton (forward/lateral/up), orthographic camera with yaw + slight pitch,
// drawn with flat 2D shapes sorted by depth. Same character can be shown front, 3/4, side, back.
import React from 'react';

export const D2R = Math.PI / 180;
export type V = [number, number, number]; // [f, l, u]  f=forward, l=character's right, u=up

export type Limb = {s: number; ab: number; s2: number; ab2: number; fp?: number}; // upper swing/abduct, lower swing/abduct (absolute), foot pitch
export type P3 = {
  yaw: number; lean: number; twist: number; ptwist: number; side: number; // side = sideways body tilt
  hYaw: number; hPitch: number; hRoll: number;
  armR: Limb; armL: Limb; legR: Limb; legL: Limb;
  brush?: boolean; brushAng?: number;
};

export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const rotFU = (v: V, a: number): V => { // tip forward around lateral axis
  const c = Math.cos(a * D2R), s = Math.sin(a * D2R);
  return [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s];
};
const rotFL = (v: V, a: number): V => { // yaw around up axis (turn toward the character's right for +a)
  const c = Math.cos(a * D2R), s = Math.sin(a * D2R);
  return [v[0] * c - v[1] * s, v[1] * c + v[0] * s, v[2]];
};
const rotLU = (v: V, a: number): V => { // roll around forward axis
  const c = Math.cos(a * D2R), s = Math.sin(a * D2R);
  return [v[0], v[1] * c - v[2] * s, v[2] * c + v[1] * s];
};
export const dirOf = (s: number, ab: number, side: number): V => [
  Math.sin(s * D2R) * Math.cos(ab * D2R), side * Math.sin(ab * D2R), -Math.cos(s * D2R) * Math.cos(ab * D2R),
];

// dimensions (model units)
const THIGH = 44, SHIN = 42, ANK = 11, HIPW = 13;
export const TORSO = 60, SHW = 23, UARM = 31, FARM = 29, HEAD_R = 24, NECK = 7;

export const PITCH = 11;
export type Proj = {x: number; y: number; d: number};
export const project = (p: V, yaw: number): Proj => {
  const c = Math.cos(yaw * D2R), s = Math.sin(yaw * D2R);
  const X = -p[1] * c + p[0] * s;
  const d0 = p[0] * c + p[1] * s;
  const cp = Math.cos(PITCH * D2R), sp = Math.sin(PITCH * D2R);
  const up = p[2] * cp - d0 * sp;
  return {x: X, y: -up, d: d0};
};

// ----- shapes -----
export const taper = (a: Proj, b: Proj, r0: number, r1: number) => {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 0.001;
  const nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L;
  const k = Math.max(-0.95, Math.min(0.95, (r0 - r1) / L));
  const c = Math.sqrt(1 - k * k);
  const p = (o: Proj, r: number, sg: number) => `${o.x + (sg * nx * c + ux * k) * r},${o.y + (sg * ny * c + uy * k) * r}`;
  const circ = (o: Proj, r: number) => `M${o.x - r},${o.y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z`;
  return `M${p(a, r0, 1)} L${p(b, r1, 1)} L${p(b, r1, -1)} L${p(a, r0, -1)} Z ` + circ(a, r0) + ' ' + circ(b, r1);
};
// one smooth variable-width tube through joints (no seams / bumps at knees and elbows)
export const tube = (pts: Proj[], radii: number[]) => {
  const P: {x: number; y: number; r: number}[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    for (let j = 0; j < 14; j++) {
      const t = j / 14; P.push({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, r: radii[i] + (radii[i + 1] - radii[i]) * t});
    }
  }
  const z = pts[pts.length - 1]; P.push({x: z.x, y: z.y, r: radii[radii.length - 1]});
  // chaikin-smooth the centreline so bends are round
  let Q = P;
  for (let it = 0; it < 3; it++) {
    const N: typeof P = [Q[0]];
    for (let i = 0; i < Q.length - 1; i++) {
      const a = Q[i], b = Q[i + 1];
      N.push({x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25, r: a.r * 0.75 + b.r * 0.25});
      N.push({x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75, r: a.r * 0.25 + b.r * 0.75});
    }
    N.push(Q[Q.length - 1]); Q = N;
  }
  const n = Q.length, Lf: string[] = [], Rt: string[] = [];
  const tan = (i: number) => {
    const a = Q[Math.max(0, i - 4)], b = Q[Math.min(n - 1, i + 4)];
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l];
  };
  for (let i = 0; i < n; i++) {
    const [tx, ty] = tan(i), q = Q[i];
    Lf.push(`${q.x - ty * q.r},${q.y + tx * q.r}`); Rt.push(`${q.x + ty * q.r},${q.y - tx * q.r}`);
  }
  const e = Q[n - 1], s0 = Q[0];
  return `M${Lf.join(' L')} A${e.r},${e.r} 0 0 0 ${Rt[n - 1]} L${Rt.slice().reverse().join(' L')} A${s0.r},${s0.r} 0 0 0 ${Lf[0]} Z`;
};
export const closedSpline = (pts: {x: number; y: number}[]) => {
  const n = pts.length;
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
  }
  return d + ' Z';
};

export const COL = {
  gap: '#16060b', red: '#ff1f3d', redD: '#8f0019', sole: '#ff1f3d',
};

// ----- solve skeleton -----
export const solve = (P: P3) => {
  const pel: V = [0, 0, 0];
  const pRot = (v: V) => rotFL(v, P.ptwist);
  const cRot = (v: V) => rotFL(rotLU(rotFU(v, P.lean), P.side), P.twist);
  const hRot = (v: V) => cRot(rotFL(rotLU(rotFU(v, -P.hPitch), P.hRoll), P.hYaw));
  const chestTop = add(pel, cRot([0, 0, TORSO]));
  const neck = add(chestTop, cRot([0, 0, NECK * 0.4]));
  const head = add(neck, hRot([2, 0, HEAD_R + NECK * 0.6]));
  const sh = (side: number) => add(chestTop, cRot([0, side * SHW, -9]));
  const arm = (side: number, L: Limb) => {
    const S = sh(side);
    const E = add(S, mul(cRot(dirOf(L.s, L.ab, side)), UARM));
    const H = add(E, mul(cRot(dirOf(L.s2, L.ab2, side)), FARM));
    return {S, E, H};
  };
  const leg = (side: number, L: Limb) => {
    const Hp = add(pel, pRot([0, side * HIPW, -4]));
    const K = add(Hp, mul(pRot(dirOf(L.s, L.ab, side)), THIGH));
    const A = add(K, mul(pRot(dirOf(L.s2, L.ab2, side)), SHIN));
    const fp = L.fp || 0;
    const fwd = pRot(rotFU([1, 0, 0], fp));
    const down: V = [0, 0, -1];
    const heel = add(add(A, mul(down, ANK * 0.75)), mul(fwd, -9));
    const toe = add(add(A, mul(down, ANK * 0.75)), mul(fwd, 15));
    return {Hp, K, A, heel, toe};
  };
  const legR = leg(1, P.legR), legL = leg(-1, P.legL);
  const minU = Math.min(legR.heel[2], legR.toe[2], legL.heel[2], legL.toe[2]) - 5;
  return {pel, chestTop, neck, head, armR: arm(1, P.armR), armL: arm(-1, P.armL), legR, legL, minU, hRot, cRot, pRot};
};

export const lerpHex = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

export const Puppet: React.FC<{P: P3; x: number; y: number; scale?: number; id: string; shadow?: boolean; paintTip?: string}> = ({P, x, y, scale = 1, id, shadow = true, paintTip}) => {
  const S = solve(P);
  const lift = -S.minU;
  const pr = (v: V) => project([v[0], v[1], v[2] + lift], P.yaw);
  const parts: {d: number; el: React.ReactNode}[] = [];
  const edge = (d: number) => (d < -6 ? '#7d7e92' : '#d3d4de');
  const tone = (d: number) => lerpHex('#ffffff', '#a9aab9', Math.min(1, Math.max(0, -d / 26)) * 0.85);
  const gr = (d: number) => (d < -6 ? `url(#${id}-limbFar)` : `url(#${id}-limb)`);

  // legs
  (['legR', 'legL'] as const).forEach((k) => {
    const L = S[k];
    const hp = pr(L.Hp), kn = pr(L.K), an = pr(L.A), he = pr(L.heel), to = pr(L.toe);
    const dAvg = (hp.d + kn.d + an.d) / 3;
    const leg = tube([hp, kn, an], [13.5, 11, 9.5]);
    const foot = taper(he, to, 11.5, 10.5);
    parts.push({d: dAvg, el: (
      <g key={k}>
        <path d={leg} fill={edge(dAvg)} stroke={edge(dAvg)} strokeWidth={2.6} strokeLinejoin="round" />
        <path d={leg} fill={gr(dAvg)} />
        <path d={foot} fill={dAvg < -6 ? COL.redD : `url(#${id}-cap)`} />
      </g>
    )});
  });

  // torso: elliptic cross sections projected
  const levels = [
    {t: -0.2, W: 44, Dp: 28}, {t: 0.05, W: 50, Dp: 30}, {t: 0.4, W: 47, Dp: 29},
    {t: 0.75, W: 52, Dp: 31}, {t: 0.94, W: 50, Dp: 29},
  ];
  const sideR: {x: number; y: number}[] = [], sideL: {x: number; y: number}[] = [];
  levels.forEach(({t, W, Dp}) => {
    const tw = P.ptwist + (P.twist - P.ptwist) * Math.max(0, t);
    const yw = (P.yaw + tw) * D2R;
    const c = S.cRot([0, 0, TORSO * t]);
    const cen = pr(t < 0 ? [c[0], c[1], TORSO * t] : c);
    const ax = pr(S.cRot([0, 0, TORSO * (t + 0.05)]));
    let dx = ax.x - cen.x, dy = ax.y - cen.y; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const hw = 0.5 * Math.sqrt((W * Math.cos(yw)) ** 2 + (Dp * Math.sin(yw)) ** 2);
    sideR.push({x: cen.x - dy * hw, y: cen.y + dx * hw});
    sideL.push({x: cen.x + dy * hw, y: cen.y - dx * hw});
  });
  const top = pr(S.cRot([0, 0, TORSO * 1.04]));
  const bot = pr([0, 0, -TORSO * 0.3]);
  const torsoPath = closedSpline([bot, ...sideR, top, ...sideL.reverse()]);
  const torsoD = 0;
  parts.push({d: torsoD, el: (
    <g key="torso">
      <path d={torsoPath} fill={`url(#${id}-torso)`} />
      {/* belt line wraps around the hips */}
      {(() => {
        const pts: string[] = [];
        for (let a = -180; a <= 180; a += 12) {
          const v = S.pRot([Math.cos(a * D2R) * 15.6, Math.sin(a * D2R) * 25.4, 2]);
          const q = pr(v);
          pts.push(`${q.d > pr([0, 0, 4]).d - 1 ? 'L' : 'M'}${q.x},${q.y}`);
        }
        return <path d={pts.join(' ').replace(/^L/, 'M')} fill="none" stroke={COL.red} strokeWidth={6} strokeLinecap="round" opacity={0.95} />;
      })()}
    </g>
  )});

  // arms
  (['armR', 'armL'] as const).forEach((k) => {
    const A = S[k];
    const s = pr(A.S), e = pr(A.E), h = pr(A.H);
    const dAvg = (s.d + e.d + h.d) / 3 + 1.5;
    const arm = tube([s, e, h], [10.5, 9, 8]);
    let brush: React.ReactNode = null;
    if (k === 'armR' && P.brush) {
      const dir = S.cRot(dirOf(P.armR.s2 + (P.brushAng ?? 0), P.armR.ab2, 1));
      const b0 = pr(add(A.H, mul(dir, -6))), b1 = pr(add(A.H, mul(dir, 20))), b2 = pr(add(A.H, mul(dir, 34)));
      brush = (
        <g>
          <path d={taper(b0, b1, 2.6, 2.6)} fill="#3a2a2e" stroke="#2a0a12" strokeWidth={1} />
          <path d={taper(b1, b2, 5.2, 6.4)} fill={paintTip || COL.red} stroke="#2a0a12" strokeWidth={1} />
        </g>
      );
    }
    parts.push({d: dAvg, el: (
      <g key={k}>
        <path d={arm} fill={edge(dAvg)} stroke={edge(dAvg)} strokeWidth={2.6} strokeLinejoin="round" />
        <path d={arm} fill={gr(dAvg)} />
        <circle cx={h.x} cy={h.y} r={10} fill={tone(dAvg)} />
        {brush}
      </g>
    )});
  });

  // head with cap, visor, ear
  const hc = pr(S.head);
  const R = HEAD_R;
  const visorPts: string[] = [];
  for (let a = -95; a <= 95; a += 10) {
    const v = S.hRot([Math.cos(a * D2R) * R * 1.62, Math.sin(a * D2R) * R * 0.93, R * 0.3 - Math.max(0, Math.cos(a * D2R)) * R * 0.2]);
    const q = pr(add(S.head, v)); visorPts.push(`${q.x},${q.y}`);
  }
  const visorC = pr(add(S.head, S.hRot([R * 1.2, 0, R * 0.28])));
  const visorFront = visorC.d > hc.d;
  const rim: {x: number; y: number; d: number}[] = [];
  for (let a = 0; a <= 360; a += 10) {
    const v = S.hRot([Math.cos(a * D2R) * R * 1.02, Math.sin(a * D2R) * R * 1.02, R * 0.32 - Math.cos(a * D2R) * R * 0.06]);
    rim.push(pr(add(S.head, v)));
  }
  // cap: everything of the head circle above the rim (approx by polygon of rim front half + far top)
  const capUp = pr(add(S.head, S.hRot([0, 0, R * 3])));
  const capPoly = (() => {
    const front = rim.filter((q) => q.d >= hc.d - 0.5);
    const sorted = rim.slice().sort((a, b) => a.x - b.x);
    const left = sorted[0], right = sorted[sorted.length - 1];
    const ux = capUp.x - hc.x, uy = capUp.y - hc.y;
    return `M${left.x},${left.y} ` + front.sort((a, b) => a.x - b.x).map((q) => `L${q.x},${q.y}`).join(' ') +
      ` L${right.x},${right.y} L${right.x + ux},${right.y + uy} L${left.x + ux},${left.y + uy} Z`;
  })();
  const ear = (side: number) => {
    const q = pr(add(S.head, S.hRot([-1, side * R * 0.97, -1])));
    return q.d > hc.d + 4 ? <ellipse key={side} cx={q.x} cy={q.y} rx={3.4 + 1.2 * Math.abs(Math.sin(P.yaw * D2R))} ry={5.2} fill="#d9d9e2" /> : null;
  };
  const strap = pr(add(S.head, S.hRot([-R * 0.98, 0, R * 0.2])));
  const btn = pr(add(S.head, S.hRot([0, 0, R * 1.0])));
  const visor = (
    <g>
      <polygon points={visorPts.join(' ')} fill={`url(#${id}-visor)`} stroke="#7a0016" strokeWidth={1.2} strokeLinejoin="round" />
    </g>
  );
  parts.push({d: hc.d + 2, el: (
    <g key="head">
      {!visorFront && visor}
      <circle cx={hc.x} cy={hc.y} r={R} fill={`url(#${id}-head)`} />
      <clipPath id={`${id}-hclip`}><circle cx={hc.x} cy={hc.y} r={R} /></clipPath>
      <g clipPath={`url(#${id}-hclip)`}>
        <path d={capPoly} fill={`url(#${id}-cap)`} />
        {strap.d > hc.d + 6 ? <rect x={strap.x - 5} y={strap.y - 3} width={10} height={6} rx={3} fill="#ffffff" opacity={0.85} /> : null}
      </g>
      {btn.d > hc.d - 14 ? <circle cx={btn.x} cy={btn.y} r={2.6} fill={COL.redD} /> : null}
      {ear(1)}{ear(-1)}
      {visorFront && visor}
    </g>
  )});

  parts.sort((a, b) => a.d - b.d);
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={`${id}-torso`} x1="0" x2="1" y1="0" y2="0.25">
          <stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#f3f3f7" /><stop offset="1" stopColor="#b9bac8" />
        </linearGradient>
        <linearGradient id={`${id}-limb`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="0.55" stopColor="#f1f1f5" /><stop offset="1" stopColor="#c3c4d1" />
        </linearGradient>
        <linearGradient id={`${id}-limbFar`} x1="0" x2="1">
          <stop offset="0" stopColor="#d4d5df" /><stop offset="1" stopColor="#9c9daf" />
        </linearGradient>
        <radialGradient id={`${id}-head`} cx="0.36" cy="0.34" r="0.75">
          <stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#f0f0f4" /><stop offset="1" stopColor="#b4b5c4" />
        </radialGradient>
        <linearGradient id={`${id}-cap`} x1="0" x2="1" y1="0" y2="0.6">
          <stop offset="0" stopColor="#ff4a62" /><stop offset="0.55" stopColor="#ff1f3d" /><stop offset="1" stopColor="#a8001c" />
        </linearGradient>
        <linearGradient id={`${id}-visor`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ff3651" /><stop offset="1" stopColor="#99001a" />
        </linearGradient>
      </defs>
      {shadow && <ellipse cx={0} cy={4} rx={58} ry={9} fill="#000" opacity={0.42} />}
      {parts.map((p) => p.el)}
    </g>
  );
};

// ----- pose library -----
const L = (s: number, ab: number, s2: number, ab2: number, fp = 0): Limb => ({s, ab, s2, ab2, fp});
export const base = (yaw: number): P3 => ({
  yaw, lean: 2, twist: 0, ptwist: 0, side: 0, hYaw: 0, hPitch: 0, hRoll: 0,
  armR: L(4, 9, 12, 6), armL: L(4, 9, 12, 6), legR: L(0, 3, 0, 2), legL: L(0, 3, 0, 2),
});
export const walk = (yaw: number, phi: number): P3 => {
  const sR = Math.sin(phi);
  const leg = (ph: number) => {
    const a = 26 * Math.sin(ph);
    const knee = 5 + 52 * Math.pow(Math.max(0, Math.cos(ph + Math.PI / 6)), 1.5);
    return L(a, 3, a - knee, 2, Math.cos(ph) > 0 && Math.sin(ph) < -0.3 ? -14 : 0);
  };
  return {
    ...base(yaw), lean: 5, twist: -7 * sR, ptwist: 8 * sR, hYaw: 4 * sR,
    legR: leg(phi), legL: leg(phi + Math.PI),
    armR: L(-24 * sR, 8, -24 * sR + 22 + 10 * Math.max(0, -sR), 6), armL: L(24 * sR, 8, 24 * sR + 22 + 10 * Math.max(0, sR), 6),
  };
};
export const paintUp = (yaw: number): P3 => ({
  ...base(yaw), lean: -5, twist: 12, ptwist: 4, hPitch: 16,
  armR: L(148, 12, 172, 6), armL: L(18, 12, 70, 0),
  legR: L(14, 4, 6, 2), legL: L(-12, 4, -16, 2, 10), brush: true, brushAng: -10,
});
export const teach = (yaw: number): P3 => ({
  ...base(yaw), lean: 3, twist: -16, ptwist: 0, hYaw: 10,
  armR: L(80, 30, 88, 26), armL: L(-18, 38, 18, -42),
  legR: L(6, 6, 2, 3), legL: L(-6, 6, -8, 3),
});
export const confused = (yaw: number): P3 => ({
  ...base(yaw), lean: 1, side: -5, hRoll: 14, hPitch: -4, twist: 6,
  armR: L(150, 55, 197, -55), armL: L(2, 10, 20, 4),
  legR: L(2, 4, 0, 2), legL: L(-3, 9, -5, 6),
});
export const proud = (yaw: number): P3 => ({
  ...base(yaw), lean: -6, hPitch: 9,
  armR: L(-14, 40, 14, -44), armL: L(-14, 40, 14, -44),
  legR: L(0, 9, 0, 6), legL: L(0, 9, 0, 6),
});

// screen-space joints (model units, before the Puppet's translate/scale) for overlays / props
export const joints = (P: P3) => {
  const S = solve(P); const lift = -S.minU;
  const pr = (v: V) => project([v[0], v[1], v[2] + lift], P.yaw);
  return {
    head: pr(S.head), neck: pr(S.chestTop), pel: pr(S.pel),
    shR: pr(S.armR.S), elR: pr(S.armR.E), haR: pr(S.armR.H), shL: pr(S.armL.S), elL: pr(S.armL.E), haL: pr(S.armL.H),
    hiR: pr(S.legR.Hp), knR: pr(S.legR.K), anR: pr(S.legR.A), hiL: pr(S.legL.Hp), knL: pr(S.legL.K), anL: pr(S.legL.A),
  };
};
