// "The Professional": same 2.5D skeleton as Puppet25D, dressed as a young office worker
// (black hair, white rolled-sleeve shirt, navy trousers, brown belt, white sneakers, watch, face).
import React from 'react';
import {solve, project, tube, taper, closedSpline, lerpHex, add, mul, D2R, TORSO, HEAD_R, P3, V, Proj} from './Puppet25D';

const C = {
  skin: '#f2c6a0', skinD: '#d79f7b', skinFar: '#c99272', hair: '#16161c', hairHi: '#33333d',
  pants: '#22305e', pantsFar: '#141c3b', belt: '#4e3120', shoe: '#f7f7fa', sole: '#c4c5cf',
  line: '#c9cad6', lip: '#9a4a3a', watch: '#24242b',
};

export const PuppetPro: React.FC<{P: P3; x: number; y: number; scale?: number; id: string; shadow?: boolean}> = ({P, x, y, scale = 1, id, shadow = true}) => {
  const S = solve(P);
  const lift = -S.minU;
  const pr = (v: V) => project([v[0], v[1], v[2] + lift], P.yaw);
  const parts: {d: number; el: React.ReactNode}[] = [];
  const far = (d: number) => d < -6;

  // ---------- legs + sneakers
  (['legR', 'legL'] as const).forEach((k) => {
    const L = S[k];
    const hp = pr(add(L.Hp, [0, 0, -9])), kn = pr(L.K), an = pr(L.A), he = pr(L.heel), to = pr(L.toe);
    const dAvg = (hp.d + kn.d + an.d) / 3;
    const leg = tube([hp, kn, an], [12.5, 10.5, 9.4]);
    const shoe = taper(he, to, 8.4, 7.6);
    const sole = taper({...he, y: he.y + 3}, {...to, y: to.y + 3}, 6, 5.6);
    parts.push({d: dAvg, el: (
      <g key={k}>
        <path d={leg} fill={far(dAvg) ? `url(#${id}-pantsFar)` : `url(#${id}-pants)`} />
        <path d={sole} fill={C.sole} />
        <path d={shoe} fill={far(dAvg) ? '#cfd0da' : C.shoe} />
      </g>
    )});
  });

  // ---------- torso (shirt) + trousers seat + belt + collar/placket/pocket
  const levels = [
    {t: -0.2, W: 40, Dp: 26}, {t: 0.05, W: 42, Dp: 26}, {t: 0.4, W: 40, Dp: 25},
    {t: 0.75, W: 46, Dp: 27}, {t: 0.94, W: 45, Dp: 26},
  ];
  const sideR: {x: number; y: number}[] = [], sideL: {x: number; y: number}[] = [];
  levels.forEach(({t, W, Dp}) => {
    const tw = P.ptwist + (P.twist - P.ptwist) * Math.max(0, t);
    const yw = (P.yaw + tw) * D2R;
    const c = S.cRot([0, 0, TORSO * t]);
    const cen = pr(t < 0 ? [c[0], c[1], TORSO * t] : c);
    const ax = pr(S.cRot([0, 0, TORSO * (t + 0.05)]));
    let dx = ax.x - cen.x, dy = ax.y - cen.y; const Ln = Math.hypot(dx, dy) || 1; dx /= Ln; dy /= Ln;
    const hw = 0.5 * Math.sqrt((W * Math.cos(yw)) ** 2 + (Dp * Math.sin(yw)) ** 2);
    sideR.push({x: cen.x - dy * hw, y: cen.y + dx * hw});
    sideL.push({x: cen.x + dy * hw, y: cen.y - dx * hw});
  });
  const top = pr(S.cRot([0, 0, TORSO * 1.03]));
  const bot = pr([0, 0, -TORSO * 0.3]);
  const torsoPath = closedSpline([bot, ...sideR, top, ...sideL.reverse()]);
  const cen0 = pr([0, 0, 4]);
  const belt: Proj[] = [];
  for (let a = -180; a <= 180; a += 10) belt.push(pr(S.pRot([Math.cos(a * D2R) * 13.6, Math.sin(a * D2R) * 21.4, 4])));
  const beltNear = belt.filter((q) => q.d >= cen0.d - 0.5).sort((a, b) => a.x - b.x);
  const seat = beltNear.length > 1
    ? `M${beltNear[0].x},${beltNear[0].y} ` + beltNear.map((q) => `L${q.x},${q.y}`).join(' ') + ` L${beltNear[beltNear.length - 1].x},${beltNear[beltNear.length - 1].y + 80} L${beltNear[0].x},${beltNear[0].y + 80} Z`
    : '';
  const chestYaw = (P.yaw + P.twist) * D2R;
  const frontK = Math.cos(chestYaw); // >0 when the shirt front faces us
  const buckle = pr(S.pRot([13.6, 0, 4]));
  const fr = (t: number, l: number, dp: number) => pr(S.cRot([dp, l, TORSO * t]));
  const placket = [0.9, 0.7, 0.5, 0.3, 0.12].map((t) => fr(t, 0, 13.4 - 0.5 * Math.abs(t - 0.6) * 4));
  const collarRing: Proj[] = [];
  for (let a = 0; a <= 360; a += 15) collarRing.push(pr(S.cRot([Math.cos(a * D2R) * 9.5, Math.sin(a * D2R) * 10.5, TORSO * 1.0])));
  const ringNear = collarRing.filter((q) => q.d >= pr(S.cRot([0, 0, TORSO])).d - 0.5).sort((a, b) => a.x - b.x);
  const pocket = fr(0.7, -11, 13.2);
  parts.push({d: 0, el: (
    <g key="torso">
      <path d={torsoPath} fill={`url(#${id}-shirt)`} />
      <clipPath id={`${id}-tclip`}><path d={torsoPath} /></clipPath>
      <g clipPath={`url(#${id}-tclip)`}>
        {seat && <path d={seat} fill={`url(#${id}-pants)`} />}
        {/* back yoke seam */}
        {frontK < -0.3 && <path d={`M${fr(0.82, 18, -12).x},${fr(0.82, 18, -12).y} Q${fr(0.78, 0, -13.5).x},${fr(0.78, 0, -13.5).y + 3} ${fr(0.82, -18, -12).x},${fr(0.82, -18, -12).y}`} stroke={C.line} strokeWidth={1.2} fill="none" />}
      </g>
      {beltNear.length > 1 && <path d={'M' + beltNear.map((q) => `${q.x},${q.y}`).join(' L')} stroke={C.belt} strokeWidth={5} fill="none" strokeLinecap="round" />}
      {buckle.d > cen0.d + 6 && <rect x={buckle.x - 4 * Math.max(0.4, frontK)} y={buckle.y - 3.5} width={8 * Math.max(0.4, frontK)} height={7} rx={1.5} fill="#c9c9d3" stroke="#7d7d88" strokeWidth={0.8} />}
      {frontK > 0.2 && (
        <g opacity={Math.min(1, (frontK - 0.2) * 3)}>
          <path d={'M' + placket.map((q) => `${q.x},${q.y}`).join(' L')} stroke={C.line} strokeWidth={1.3} fill="none" />
          {placket.slice(0, 4).map((q, i) => <circle key={i} cx={q.x + 2.2} cy={q.y} r={1.2} fill="#b8b9c6" />)}
          <rect x={pocket.x - 5.5 * frontK} y={pocket.y - 4} width={11 * frontK} height={10} rx={1.5} fill="none" stroke={C.line} strokeWidth={1.2} />
        </g>
      )}
    </g>
  )});

  // neck (behind the collar)
  const neckTop = pr(add(S.head, S.hRot([0, 0, -HEAD_R * 0.55])));
  const neckBot = pr(S.cRot([0, 0, TORSO * 1.02]));
  // collar on top of the torso
  parts.push({d: 0.3, el: (
    <g key="collar">
      {ringNear.length > 1 && <path d={'M' + ringNear.map((q) => `${q.x},${q.y - 2}`).join(' L')} stroke="#ffffff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      {frontK > 0.15 && [1, -1].map((sd) => {
        const a = fr(1.0, sd * 9, 9), b = fr(0.86, sd * 6, 13), c = fr(0.93, 0, 12.5);
        return <path key={sd} d={`M${a.x},${a.y} L${b.x},${b.y} L${c.x},${c.y} Z`} fill="#ffffff" stroke={C.line} strokeWidth={1.1} strokeLinejoin="round" opacity={Math.min(1, (frontK - 0.15) * 3)} />;
      })}
    </g>
  )});

  // ---------- arms: sleeve rolled just below the elbow, skin forearm, hand, watch on the left wrist
  (['armR', 'armL'] as const).forEach((k) => {
    const A = S[k];
    const s = pr(A.S), e = pr(A.E), h = pr(A.H);
    const at = (u: number): Proj => ({x: e.x + (h.x - e.x) * u, y: e.y + (h.y - e.y) * u, d: e.d + (h.d - e.d) * u});
    const dAvg = (s.d + e.d + h.d) / 3 + 1.5;
    const F = far(dAvg);
    const fore = tube([e, h], [7.4, 6.2]);
    const sleeve = tube([s, e, at(0.26)], [9.6, 8.6, 8.6]);
    const cuff = taper(at(0.18), at(0.32), 9.4, 9.4);
    const hd = pr(add(A.H, mul([A.H[0] - A.E[0], A.H[1] - A.E[1], A.H[2] - A.E[2]], 0.18)));
    parts.push({d: dAvg, el: (
      <g key={k}>
        <path d={fore} fill={F ? C.skinFar : `url(#${id}-skinL)`} />
        {k === 'armL' && <path d={taper(at(0.8), at(0.9), 6.9, 6.9)} fill={C.watch} />}
        <circle cx={hd.x} cy={hd.y} r={7.2} fill={F ? C.skinFar : C.skin} />
        <path d={sleeve} fill={F ? `url(#${id}-shirtFar)` : `url(#${id}-shirtL)`} />
        <path d={cuff} fill={F ? '#c3c4cf' : '#e9e9f0'} />
      </g>
    )});
  });

  // ---------- head: skin, hair, face, ears
  const R = 21.5;
  const hc = pr(S.head);
  const hp = (f: number, l: number, u: number) => pr(add(S.head, S.hRot([f, l, u])));
  const vis = (q: Proj, m = 0) => q.d > hc.d + m;
  // hairline: high at the forehead, low at the nape
  const line: Proj[] = [];
  for (let a = 0; a <= 360; a += 10) {
    const c = Math.cos(a * D2R);
    const aa = Math.abs(((a + 180) % 360) - 180); // 0 = forehead, 180 = nape
    const prof: [number, number][] = [[0, 0.52], [50, 0.42], [85, 0.18], [110, -0.25], [180, -0.78]];
    let hk = prof[prof.length - 1][1];
    for (let j = 0; j < prof.length - 1; j++) if (aa >= prof[j][0] && aa <= prof[j + 1][0]) { const u = (aa - prof[j][0]) / (prof[j + 1][0] - prof[j][0]); hk = prof[j][1] + (prof[j + 1][1] - prof[j][1]) * u; }
    const hgt = R * hk;
    const rr = Math.sqrt(Math.max(0, R * R - hgt * hgt)) * 1.05;
    line.push(hp(c * rr, Math.sin(a * D2R) * rr, hgt));
  }
  const near = line.filter((q) => q.d >= hc.d - 0.5).sort((a, b) => a.x - b.x);
  const up = hp(0, 0, R * 4);
  const ux = up.x - hc.x, uy = up.y - hc.y;
  const hairPoly = near.length > 1
    ? `M${near[0].x},${near[0].y} ` + near.map((q) => `L${q.x},${q.y}`).join(' ') + ` L${near[near.length - 1].x + ux},${near[near.length - 1].y + uy} L${near[0].x + ux},${near[0].y + uy} Z`
    : '';
  const tufts: {q: Proj; r: number}[] = [];
  for (let a = 0; a < 360; a += 40) tufts.push({q: hp(Math.cos(a * D2R) * R * 0.66, Math.sin(a * D2R) * R * 0.66, R * 0.76), r: 7.8});
  tufts.push({q: hp(R * 0.62, -R * 0.2, R * 0.78), r: 8.4}, {q: hp(R * 0.78, R * 0.18, R * 0.6), r: 6.2}, {q: hp(R * 0.2, -R * 0.1, R * 1.02), r: 7});
  const ear = (sd: number) => hp(-1.5, sd * R * 0.98, -R * 0.05);
  const earEl = (sd: number) => {
    const q = ear(sd);
    return <ellipse key={sd} cx={q.x} cy={q.y} rx={3.6 + 1.4 * Math.abs(Math.sin((P.yaw + P.hYaw) * D2R))} ry={5.4} fill={C.skinD} />;
  };
  const eye = (sd: number) => hp(R * 0.86, sd * R * 0.36, R * 0.02);
  const brow = (sd: number) => [hp(R * 0.84, sd * R * 0.2, R * 0.27), hp(R * 0.8, sd * R * 0.52, R * 0.25)];
  const mouth: Proj[] = [];
  for (let l = -0.26; l <= 0.261; l += 0.065) mouth.push(hp(R * 0.9, l * R, -R * 0.42 + l * l * R * 1.6));
  const nose = hp(R * 1.02, 0, -R * 0.12);
  const faceOn = (q: Proj) => Math.max(0, Math.min(1, (q.d - hc.d) / R));
  parts.push({d: Math.max(hc.d + 2, 0.6), el: (
    <g key="head">
      <path d={taper(neckBot, neckTop, 7.6, 7)} fill={C.skinD} />
      {!vis(ear(1), 4) && earEl(1)}{!vis(ear(-1), 4) && earEl(-1)}
      <circle cx={hc.x} cy={hc.y} r={R} fill={`url(#${id}-skin)`} />
      {vis(ear(1), 4) && earEl(1)}{vis(ear(-1), 4) && earEl(-1)}
      {/* face */}
      {[1, -1].map((sd) => {
        const q = eye(sd);
        if (!vis(q, R * 0.22)) return null;
        const k = faceOn(q);
        const [b0, b1] = brow(sd);
        return (
          <g key={sd}>
            <ellipse cx={q.x} cy={q.y} rx={1.2 + 1.3 * k} ry={2.9} fill="#1c1416" />
            <circle cx={q.x + 0.6} cy={q.y - 1} r={0.8} fill="#fff" opacity={k} />
            <line x1={b0.x} y1={b0.y} x2={b1.x} y2={b1.y} stroke={C.hair} strokeWidth={2.2} strokeLinecap="round" />
          </g>
        );
      })}
      {vis(nose, 2) && <circle cx={nose.x} cy={nose.y} r={2.3} fill={C.skinD} />}
      {vis(mouth[4], R * 0.3) && <path d={'M' + mouth.filter((q) => vis(q, R * 0.15)).map((q) => `${q.x},${q.y}`).join(' L')} stroke={C.lip} strokeWidth={1.9} fill="none" strokeLinecap="round" />}
      {/* hair: clipped to a slightly bigger sphere for volume, plus tufts on top */}
      <clipPath id={`${id}-hair`}><circle cx={hc.x} cy={hc.y} r={R * 1.08} /></clipPath>
      {hairPoly && <path d={hairPoly} fill={`url(#${id}-hairG)`} clipPath={`url(#${id}-hair)`} />}
      {tufts.map((t, i) => <circle key={i} cx={t.q.x} cy={t.q.y} r={t.r} fill={i % 3 === 0 ? C.hairHi : C.hair} />)}
    </g>
  )});

  parts.sort((a, b) => a.d - b.d);
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={`${id}-shirt`} x1="0" x2="1" y1="0" y2="0.2">
          <stop offset="0" stopColor="#ffffff" /><stop offset="0.55" stopColor="#f2f2f6" /><stop offset="1" stopColor="#c2c3cf" />
        </linearGradient>
        <linearGradient id={`${id}-shirtL`} x1="0" x2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#f0f0f4" /><stop offset="1" stopColor="#c6c7d3" /></linearGradient>
        <linearGradient id={`${id}-shirtFar`} x1="0" x2="1"><stop offset="0" stopColor="#d5d6df" /><stop offset="1" stopColor="#a2a3b4" /></linearGradient>
        <linearGradient id={`${id}-pants`} x1="0" x2="1"><stop offset="0" stopColor="#2e3d74" /><stop offset="0.6" stopColor="#22305e" /><stop offset="1" stopColor="#151d40" /></linearGradient>
        <linearGradient id={`${id}-pantsFar`} x1="0" x2="1"><stop offset="0" stopColor="#1a2349" /><stop offset="1" stopColor="#0f1530" /></linearGradient>
        <linearGradient id={`${id}-skinL`} x1="0" x2="1"><stop offset="0" stopColor="#f6d0ae" /><stop offset="1" stopColor="#d9a17d" /></linearGradient>
        <radialGradient id={`${id}-skin`} cx="0.4" cy="0.4" r="0.7"><stop offset="0" stopColor="#f8d5b6" /><stop offset="0.7" stopColor="#efc19b" /><stop offset="1" stopColor="#d49c78" /></radialGradient>
        <linearGradient id={`${id}-hairG`} x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#3a3a46" /><stop offset="0.45" stopColor="#17171d" /><stop offset="1" stopColor="#0c0c10" /></linearGradient>
      </defs>
      {shadow && <ellipse cx={0} cy={4} rx={52} ry={8.5} fill="#000" opacity={0.42} />}
      {parts.map((p) => p.el)}
    </g>
  );
};
