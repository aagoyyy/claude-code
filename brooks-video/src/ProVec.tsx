// "The Professional" redrawn as vectors: traced head / shirt / shoes / hands (from the character's own art)
// + smooth outlined tubes for sleeves, forearms and trousers so every joint bends without seams.
import React from 'react';
import rigJson from './proRig.json';
import vecJson from './proVec.json';
import {ProPose, ProView, proFK, proPlace} from './ProRig';
import {DESIGNS} from './ProBody';

// the hand-drawn bodies use their own measured joints (shared with the FK in ProRig)
const RJ = rigJson as unknown as Record<string, {joints: Record<string, unknown>}>;
for (const v of Object.keys(DESIGNS)) RJ[v].joints = {...RJ[v].joints, ...DESIGNS[v].joints};

type Pt = [number, number];
type Layers = [string, string][];
const RIG = rigJson as unknown as Record<string, {joints: Record<string, Pt | null>}>;
const VEC = vecJson as unknown as Record<string, Record<string, Layers>> & {hands: Record<string, {layers: Layers; wrist: Pt; dir: number; len: number}>};

const OL = '#1b1a20';
const OW = 1.35; // outline width (sheet units)
const C = {
  shirt: '#fbfbfd', shirtSh: '#d9dce6', skin: '#ffd9c2', skinSh: '#efbea3',
  pants: '#1f2943', pantsSh: '#172038', pantsHi: '#2f3c60', watch: '#1f1f25',
};
const HS = 0.56;

// per view limb radii (sheet units): sleeve shoulder/elbow, forearm elbow/wrist, trouser hip/knee/ankle
const RAD: Record<ProView, {sl: [number, number]; fa: [number, number]; pt: [number, number, number]}> = {
  front: {sl: [9.4, 9.0], fa: [7.4, 6.6], pt: [15, 13.4, 11]},
  q_front: {sl: [9.2, 8.8], fa: [7.2, 6.4], pt: [14.2, 12.8, 10.8]},
  side: {sl: [11, 9.6], fa: [7.4, 6.4], pt: [16, 13.4, 12]},
  q_back: {sl: [9.2, 8.8], fa: [7.2, 6.4], pt: [14.2, 12.8, 10.8]},
  back: {sl: [9.4, 9.0], fa: [7.4, 6.6], pt: [15, 13.4, 11]},
};
// which arm wears the watch (his left wrist)
const WATCH: Record<ProView, 'A' | 'B'> = {front: 'B', q_front: 'B', side: 'A', q_back: 'B', back: 'A'};

const lerp = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const deg = (a: Pt, b: Pt) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

// smooth variable-width tube through points (chaikin-smoothed centreline, round caps)
const tube = (pts: Pt[], radii: number[]) => {
  let Q: {x: number; y: number; r: number}[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    for (let j = 0; j < 10; j++) {
      const t = j / 10;
      Q.push({x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, r: radii[i] + (radii[i + 1] - radii[i]) * t});
    }
  }
  const z = pts[pts.length - 1];
  Q.push({x: z[0], y: z[1], r: radii[radii.length - 1]});
  for (let it = 0; it < 3; it++) {
    const N = [Q[0]];
    for (let i = 0; i < Q.length - 1; i++) {
      const a = Q[i], b = Q[i + 1];
      N.push({x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25, r: a.r * 0.75 + b.r * 0.25});
      N.push({x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75, r: a.r * 0.25 + b.r * 0.75});
    }
    N.push(Q[Q.length - 1]);
    Q = N;
  }
  const n = Q.length, L: string[] = [], R: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = Q[Math.max(0, i - 3)], b = Q[Math.min(n - 1, i + 3)];
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, tx = dx / l, ty = dy / l, q = Q[i];
    L.push(`${(q.x - ty * q.r).toFixed(2)},${(q.y + tx * q.r).toFixed(2)}`);
    R.push(`${(q.x + ty * q.r).toFixed(2)},${(q.y - tx * q.r).toFixed(2)}`);
  }
  const e = Q[n - 1], s = Q[0];
  return `M${L.join(' L')} A${e.r},${e.r} 0 0 0 ${R[n - 1]} L${R.slice().reverse().join(' L')} A${s.r},${s.r} 0 0 0 ${L[0]} Z`;
};
// offset a polyline sideways (for shading stripes inside a tube)
const offset = (pts: Pt[], o: number): Pt[] =>
  pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] - (dy / l) * o, p[1] + (dx / l) * o];
  });


// ---- continuous arm (opt-in "smoothArms"): one chaikin-smoothed centreline through shoulder-elbow-wrist; sleeve, rolled cuff and
// forearm are bands cut from it, so the bend is one continuous surface instead of rigid pieces that overlap at the elbow ----
type QP = {x: number; y: number; s: number};
const centreline = (pts: Pt[]): QP[] => {
  let Q: {x: number; y: number}[] = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 10; j++) { const t = j / 10; Q.push({x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t}); }
  Q.push({x: pts[pts.length - 1][0], y: pts[pts.length - 1][1]});
  for (let it = 0; it < 4; it++) {
    const N = [Q[0]];
    for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1]; N.push({x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25}, {x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75}); }
    N.push(Q[Q.length - 1]); Q = N;
  }
  let s = 0;
  return Q.map((q, i) => { if (i) s += Math.hypot(q.x - Q[i - 1].x, q.y - Q[i - 1].y); return {x: q.x, y: q.y, s}; });
};
const at = (Q: QP[], s: number) => {
  const t = Math.max(0, Math.min(Q[Q.length - 1].s, s));
  let lo = 0, hi = Q.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (Q[m].s <= t) lo = m; else hi = m; }
  const a = Q[lo], b = Q[hi], k = b.s > a.s ? (t - a.s) / (b.s - a.s) : 0;
  return {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k};
};
const frameAt = (Q: QP[], s: number) => {
  const p = at(Q, s), a = at(Q, s - 2.5), b = at(Q, s + 2.5), dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
  return {x: p.x, y: p.y, tx: dx / l, ty: dy / l};
};
// outline of the band s in [a0,a1] with half-width r(s); round caps where asked
const band = (Q: QP[], a0: number, a1: number, r: (s: number) => number, capA = false, capB = false, off = 0) => {
  const n = Math.max(2, Math.ceil((a1 - a0) / 1.2)), L: string[] = [], R: string[] = [];
  let f0: any = null, f1: any = null;
  for (let i = 0; i <= n; i++) {
    const s = a0 + ((a1 - a0) * i) / n, f = frameAt(Q, s), w = r(s);
    L.push(`${(f.x - f.ty * (w + off)).toFixed(2)},${(f.y + f.tx * (w + off)).toFixed(2)}`);
    R.push(`${(f.x + f.ty * (w - off)).toFixed(2)},${(f.y - f.tx * (w - off)).toFixed(2)}`);
    if (i === 0) f0 = {w}; if (i === n) f1 = {w};
  }
  const endB = capB ? `A${f1.w},${f1.w} 0 0 0 ${R[n]}` : `L${R[n]}`, endA = capA ? `A${f0.w},${f0.w} 0 0 0 ${L[0]}` : `L${L[0]}`;
  return `M${L.join(' L')} ${endB} L${R.slice().reverse().join(' L')} ${endA} Z`;
};
const line = (Q: QP[], a0: number, a1: number, off: number) => {
  const n = Math.max(2, Math.ceil((a1 - a0) / 2)); const o: string[] = [];
  for (let i = 0; i <= n; i++) { const f = frameAt(Q, a0 + ((a1 - a0) * i) / n); o.push(`${(f.x - f.ty * off).toFixed(2)},${(f.y + f.tx * off).toFixed(2)}`); }
  return 'M' + o.join(' L');
};

const Outlined: React.FC<{d: string; fill: string}> = ({d, fill}) => (
  <>
    <path d={d} fill={OL} stroke={OL} strokeWidth={OW * 2} strokeLinejoin="round" />
    <path d={d} fill={fill} />
  </>
);
const LayerSet: React.FC<{L?: Layers; transform?: string}> = ({L, transform}) =>
  L ? <g transform={transform}>{L.map(([c, d], i) => <path key={i} d={d} fill={c} fillRule="evenodd" />)}</g> : null;

// hand-drawn face details on top of the traced head (sheet coords of each view)
const FACE: Partial<Record<ProView, React.ReactNode>> = {
  front: (
    <g fill="none" stroke={OL} strokeLinecap="round">
      <path d="M367.6,99.6 q0.9,1.1 1.9,0.2" strokeWidth={0.9} />
      <path d="M363.6,105.2 q5.4,4.4 10.8,0" strokeWidth={1.2} />
      <circle cx={361.6} cy={91.4} r={0.9} fill="#fff" stroke="none" />
      <circle cx={380.6} cy={91.4} r={0.9} fill="#fff" stroke="none" />
    </g>
  ),
  q_front: (
    <g fill="none" stroke={OL} strokeLinecap="round">
      <path d="M519.2,100.3 q1.1,1 1.9,-0.2" strokeWidth={0.9} />
      <path d="M512.4,105.6 q4.8,3.8 9.6,-0.6" strokeWidth={1.2} />
    </g>
  ),
  side: (
    <g fill="none" stroke={OL} strokeLinecap="round">
      <path d="M641.2,105.4 q-2.6,1.9 -5.2,0.6" strokeWidth={1.1} />
    </g>
  ),
};

export const ProVecFigure: React.FC<{view: ProView; P: ProPose; x: number; y: number; scale: number; flip?: boolean; ground?: boolean; squash?: number; smoothArms?: boolean}> = ({
  view: v, P, x, y, scale, flip = false, ground = true, squash = 1, smoothArms = false,
}) => {
  const j = RIG[v].joints as Record<string, Pt>;
  const V = VEC[v];
  const D = DESIGNS[v];
  const {gy, ax, G} = proPlace(v, P, x, y, scale, flip, ground);
  const fk = proFK(v, P);
  const rad = RAD[v];
  const tr = (p: Pt, a: number) => `rotate(${a.toFixed(3)} ${p[0]} ${p[1]})`;
  const torsoT = tr(j.pel, P.torso ?? 0);
  const src = (s: 'A' | 'B') => (v === 'side' ? 'A' : s);
  const W = (n: React.ReactNode, t: string, k: string) => <g key={k} transform={t}><g transform={D.wrap}>{n}</g></g>;

  const armParts = (s: 'A' | 'B') => {
    const L = src(s);
    const uT = `${torsoT} ${tr(j['sh' + L], P[`u${s}`] ?? 0)}`;
    const fT = `${uT} ${tr(j['el' + L], P[`f${s}`] ?? 0)}`;
    const hn = P[`hand${s}`] ?? D.hand?.(s) ?? null;
    let hand: React.ReactNode;
    if (hn) {
      const H = VEC.hands[hn], rw = j['wr' + L], re = j['el' + L];
      const mir = hn === 'relax' ? s === 'B' : !!P[`mir${s}`];
      hand = <LayerSet L={H.layers} transform={`${fT} translate(${rw[0]} ${rw[1]}) rotate(${(deg(re, rw) + (P[`hr${s}`] ?? 0)).toFixed(3)}) scale(${HS} ${HS * (mir ? -1 : 1)}) rotate(${-H.dir}) translate(${-H.wrist[0]} ${-H.wrist[1]})`} />;
    } else hand = null; // drawn by the design itself (side view)
    if (smoothArms) {
      const Sh = fk['sh' + s], El = fk['el' + s], Wr = fk['wr' + s];
      const Q = centreline([Sh, El, Wr]);
      const tot = Q[Q.length - 1].s, lu = Math.hypot(El[0] - Sh[0], El[1] - Sh[1]);
      const sc = Math.min(lu - 4, tot - 8);                     // cuff centre: just above the elbow, so the bend happens in bare forearm
      const [s0, s1] = rad.sl, [f0, f1] = rad.fa, cuffR = s1 + 1.1;
      const rSleeve = (t: number) => s0 + (s1 - s0) * Math.min(1, t / Math.max(1, lu));
      const rFore = (t: number) => { const k = Math.max(0, Math.min(1, (t - sc) / Math.max(1, tot - sc))); return f0 + (f1 - f0) * k; };
      const out = flip ? 1 : 1, side = (s === 'A' ? -1 : 1) * out;
      const watchOn = (D.watch === s) || v === 'side';
      const seamCol = '#d6dae6';
      const sleeve = (
        <g key={'sl' + s}>
          <Outlined d={band(Q, 2, sc + 5, rSleeve, true, false)} fill={C.shirt} />
          <path d={band(Q, 4, sc + 3, (t) => rSleeve(t) * 0.3, false, false, side * rSleeve(sc) * 0.62)} fill={C.shirtSh} />
          <path d={line(Q, 8, sc - 6, -side * rSleeve(sc) * 0.35)} stroke={seamCol} strokeWidth={0.8} fill="none" strokeLinecap="round" />
        </g>
      );
      const fa = (
        <g key={'fa' + s}>
          <Outlined d={band(Q, sc - 2, tot + 1, rFore, false, true)} fill={C.skin} />
          <path d={band(Q, sc + 6, tot - 4, (t) => rFore(t) * 0.3, false, false, side * rFore(tot) * 0.55)} fill={C.skinSh} />
          {watchOn && <path d={band(Q, tot - 15, tot - 8.5, (t) => rFore(t) + 0.9)} fill={C.watch} stroke={OL} strokeWidth={0.7} strokeLinejoin="round" />}
        </g>
      );
      const cuff = (
        <g key={'cf' + s}>
          <Outlined d={band(Q, sc - 6.5, sc + 6.5, () => cuffR)} fill={C.shirt} />
          <path d={band(Q, sc + 1, sc + 6.5, () => cuffR)} fill={C.shirtSh} />
          <path d={line(Q, sc + 0.9, sc + 0.9, 0)} stroke={OL} strokeWidth={0.0} fill="none" />
        </g>
      );
      const hn = P[`hand${s}`] ?? D.hand?.(s) ?? (v === 'side' ? 'relax' : null);
      let hand: React.ReactNode = null;
      if (hn) {
        const H = VEC.hands[hn], rw = j['wr' + L], re = j['el' + L], mir = hn === 'relax' ? s === 'B' : !!P[`mir${s}`];
        hand = <LayerSet L={H.layers} transform={`${fT} translate(${rw[0]} ${rw[1]}) rotate(${(deg(re, rw) + (P[`hr${s}`] ?? 0)).toFixed(3)}) scale(${HS} ${HS * (mir ? -1 : 1)}) rotate(${-H.dir}) translate(${-H.wrist[0]} ${-H.wrist[1]})`} />;
      }
      return {sleeve, lower: <g key={'lo' + s}>{fa}{hand}{cuff}</g>};
    }
    return {
      sleeve: W(D.sleeve(s), uT, 'sl' + s),
      lower: (
        <g key={'lo' + s}>
          {W(D.forearm(s, D.watch === s || (v === 'side'), !hn), fT, 'fa')}
          {hand}
          {W(D.cuff(s), uT, 'cf')}
        </g>
      ),
    };
  };

  const leg = (s: 'A' | 'B') => {
    const L = src(s);
    const Hh = fk['hi' + s], K = fk['kn' + s], An = fk['an' + s];
    const sT = `${tr(j['hi' + L], P[`t${s}`] ?? 0)} ${tr(j['kn' + L], P[`s${s}`] ?? 0)}`;
    const pts: Pt[] = [[Hh[0], Hh[1] - 6], Hh, K, lerp(K, An, 1.06)];
    const r = [rad.pt[0], rad.pt[0], rad.pt[1], rad.pt[2]];
    const inner = (v === 'front' || v === 'back') ? (s === 'A' ? -1 : 1) : -1;
    const h0 = lerp(K, An, 0.9), ang = (deg(K, An) + 90) * Math.PI / 180, w = rad.pt[2] * 0.98;
    return (
      <g key={'leg' + s}>
        {/* the traced shoe keeps a sliver of sock/hem above the ankle that the pants hide at rest: clip it so a pitched foot never shows it */}
        <clipPath id={`shoe-${v}-${s}`}><rect x={j['an' + L][0] - 60} y={j['an' + L][1] + 4} width={120} height={80} /></clipPath>
        <g transform={`${sT} rotate(${(P[`ft${s}`] ?? 0).toFixed(3)} ${j['an' + L][0]} ${j['an' + L][1]})`}>
          <g clipPath={`url(#shoe-${v}-${s})`}><LayerSet L={V['shoe' + L]} /></g>
        </g>
        <Outlined d={tube(pts, r)} fill={C.pants} />
        <path d={tube(offset(pts.slice(1), inner * rad.pt[1] * 0.6), [rad.pt[0] * 0.24, rad.pt[1] * 0.22, rad.pt[2] * 0.22])} fill={C.pantsSh} />
        <path d={`M${h0[0] - Math.cos(ang) * w},${h0[1] - Math.sin(ang) * w} L${h0[0] + Math.cos(ang) * w},${h0[1] + Math.sin(ang) * w}`} stroke={OL} strokeWidth={0.9} />
      </g>
    );
  };

  const torso = W(D.torso(), torsoT, 'torso');
  const headT = `${torsoT} ${tr(j.neck, P.head ?? 0)}`;
  const head = (
    <g key="head">
      <LayerSet L={V.head} transform={headT} />
      <g transform={headT}>{FACE[v]}</g>
    </g>
  );
  const dark = (n: React.ReactNode, k: string) => <g key={k} style={{filter: v === 'side' ? 'brightness(0.86)' : 'brightness(0.95)'}}>{n}</g>;
  const crotch = v === 'side' ? null : (() => {
    const pts = [[fk.hiA[0], fk.hiA[1] - 8], [fk.hiB[0], fk.hiB[1] - 8], lerp(fk.hiB, fk.knB, 0.45), lerp(fk.hiA, fk.knA, 0.45)];
    return <polygon key="crotch" points={pts.map((p) => p.join(',')).join(' ')} fill={C.pantsSh} />;
  })();

  const A = armParts('A'), B = armParts('B');
  let order: React.ReactNode[];
  if (v === 'side') {
    order = [dark(<g>{B.sleeve}{B.lower}</g>, 'fb'), dark(leg('B'), 'fl'), leg('A'), torso, head, A.sleeve, A.lower];
  } else if (D.far) {
    const F = D.far === 'A' ? A : B, N = D.far === 'A' ? B : A, nl = D.far === 'A' ? 'B' : 'A';
    const back = v === 'q_back';
    order = [dark(<g>{F.sleeve}{F.lower}</g>, 'far'), N.sleeve, crotch, leg(D.far), leg(nl as 'A' | 'B'), torso, ...(back ? [N.lower, head] : [head, N.lower])];
  } else if (v === 'back') {
    order = [A.sleeve, B.sleeve, crotch, leg('A'), leg('B'), torso, A.lower, B.lower, head];
  } else {
    order = [A.sleeve, B.sleeve, crotch, leg('A'), leg('B'), torso, head, A.lower, B.lower];
  }
  const sx = (flip ? -1 : 1) * scale;
  return (
    <g transform={`translate(${x} ${y}) scale(${sx * (2 - squash)} ${scale * squash}) translate(${-ax + (P.dx ?? 0)} ${-G + gy + (P.dy ?? 0)})`}>
      {order}
    </g>
  );
};
