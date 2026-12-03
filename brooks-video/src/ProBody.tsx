// Hand-drawn vector bodies for every view of "The Professional" (sheet coordinates).
import React from 'react';
import {OL, OWD, COLS, FRONT_JOINTS, frontSleeve, frontCuff, frontForearm, frontTorso, mirror} from './ProFront';

type Pt = [number, number];
const S = (d: string, fill: string, stroke = true, w = OWD) => <path d={d} fill={fill} stroke={stroke ? OL : 'none'} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />;

// ---------- back ----------
const backTorso = () => (
  <g>
    {S('M361.2,108 L376.4,108 L376.8,124.5 C372,127.2 365.6,127.2 360.8,124.5 Z', COLS.skin)}
    {S(
      'M358,121.6 C350,123.6 343,128 338,131.8 C333,135.4 330,139.4 329,143.8 C328.6,146 329.6,147.8 331.8,148.8 C335,150.2 338.4,150.8 341.2,151 C341.6,160 342.4,170 343.4,180 L345,200.4 L392.6,200.4 L394.2,180 C395.2,170 396,160 396.4,151 C399.2,150.8 402.6,150.2 405.8,148.8 C408,147.8 409,146 408.6,143.8 C407.6,139.4 404.6,135.4 399.6,131.8 C394.6,128 387.6,123.6 379.6,121.6 C374,119.6 364,119.6 358,121.6 Z',
      COLS.shirt, false,
    )}
    {S('M341.2,151 C341.6,160 342.4,170 343.4,180 L345,200.4 L351,200.4 C349.4,184 348,166 347,151.2 Z', COLS.shirtSh, false)}
    {S('M396.4,151 C396,160 395.2,170 394.2,180 L392.6,200.4 L386.6,200.4 C388.2,184 389.6,166 390.6,151.2 Z', COLS.shirtSh, false)}
    {S('M345,195 L392.6,195 L392.6,200.4 L345,200.4 Z', COLS.shirtSh, false)}
    <path d="M331.8,148.8 C335,150.2 338.4,150.8 341.2,151 M405.8,148.8 C402.6,150.2 399.2,150.8 396.4,151" fill="none" stroke={COLS.seam} strokeWidth={0.9} />
    {/* yoke seam + box pleat */}
    <path d="M338.4,139 C352,142.4 385.6,142.4 399.2,139 M368.8,141.8 L368.8,150 M366.4,141.6 L366.6,147 M371.2,141.6 L371,147" fill="none" stroke={COLS.seam} strokeWidth={0.9} strokeLinecap="round" />
    <path
      d="M341.2,151 C341.6,160 342.4,170 343.4,180 L345,200.4 L392.6,200.4 L394.2,180 C395.2,170 396,160 396.4,151 M405.8,148.8 C408,147.8 409,146 408.6,143.8 C407.6,139.4 404.6,135.4 399.6,131.8 C394.6,128 387.6,123.6 379.6,121.6 M358,121.6 C350,123.6 343,128 338,131.8 C333,135.4 330,139.4 329,143.8 C328.6,146 329.6,147.8 331.8,148.8"
      fill="none" stroke={OL} strokeWidth={OWD} strokeLinecap="round" strokeLinejoin="round"
    />
    {/* collar band seen from behind */}
    {S('M356.6,121.4 C362,116.6 375.6,116.6 381,121.4 L380.4,127 C375,124.2 362.6,124.2 357.2,127 Z', COLS.shirt)}
    {S('M357,124.6 C362.6,122 375,122 380.6,124.6 L380.4,127 C375,124.2 362.6,124.2 357.2,127 Z', COLS.shirtSh, false)}
    {/* belt with loops */}
    {S('M344.4,200.4 L393.2,200.4 L393.4,209.4 L344.2,209.4 Z', COLS.belt)}
    {[352, 368.8, 385.6].map((x) => <rect key={x} x={x - 1.4} y={199.8} width={2.8} height={10.2} rx={0.6} fill="#1e2a44" stroke={OL} strokeWidth={0.7} />)}
  </g>
);

// ---------- side (facing right) ----------
const SIDE_J = {shA: [618.5, 139] as Pt, elA: [618.6, 189.5] as Pt, wrA: [630, 223] as Pt};
const sideTorso = () => (
  <g>
    {S('M617.6,106 L632.6,106 L635.6,125.4 C628,126.8 621,124.8 615.6,121.4 Z', COLS.skin)}
    {S('M617.6,106 L632.6,106 L633.8,115.6 C628,117.4 622.4,116.2 617.2,113.4 Z', COLS.skinSh, false)}
    {/* hips / seat of the trousers (fixed with the pelvis) */}
    {S('M604.8,208 C603,215 602.4,222 603.4,229 C604.4,234 606,238.6 608,242 L636.8,242 C640.2,237 643.4,230.6 645.2,224 C646.6,218.6 647.6,213.6 648.2,208 Z', '#1f2943')}
    {S('M605.6,212 C604.4,219 604.2,226 605.4,232 C606.4,236 607.6,239 609,241 L614,241 C611.6,235 610,226 610.4,212 Z', '#172038', false)}
    {/* shirt body */}
    {S(
      'M610.8,120.8 C608,123 606.8,125.5 606.4,128.5 C603.4,134 601.8,140 601.6,146 C600.8,153 600.6,158 600.8,163 C601,170 601.6,175 602.5,180 L604.2,195 L605,200.4 L648.4,200.4 L648.3,191.7 C647.8,184 647.4,178 646.7,171.7 C645.8,163 645.2,155 644.2,148.3 C643,143.5 641.6,139.5 640,136.7 L635,123.3 C627,121 618,120 610.8,120.8 Z',
      COLS.shirt,
    )}
    {S('M640,136.7 C641.6,139.5 643,143.5 644.2,148.3 C645.2,155 645.8,163 646.7,171.7 C647.4,178 647.8,184 648.3,191.7 L648.4,200.4 L644,200.4 C643.6,184 642.6,165 641.4,150 C640.8,144 639.8,140 638.4,137.4 Z', COLS.shirtSh, false)}
    <path d="M642.6,139 L645.4,199.6" stroke={COLS.seam} strokeWidth={0.8} fill="none" />
    {/* collar */}
    {S('M610.6,121.2 C610.6,119.2 611.2,117.6 612.2,116.6 C620,115.8 629.6,117.4 635.6,120 L641.4,136.8 L638,137.6 C635.4,131.6 632.4,126.8 628.8,124.6 C622.4,123.4 616.4,123 610.6,124.6 Z', COLS.shirt)}
    <path d="M613,119.8 C620,119 628,120.2 633.6,122.4" stroke={COLS.seam} strokeWidth={0.8} fill="none" />
    {/* belt */}
    {S('M604.8,200.4 L648.6,200.4 L648.4,209.6 L604.6,209.6 Z', COLS.belt)}
    <rect x={639.2} y={199.8} width={3.4} height={10.4} rx={0.6} fill="#1e2a44" stroke={OL} strokeWidth={0.7} />
  </g>
);
const sideSleeve = () => (
  <g>
    {S('M606,136 C608.5,132.6 613,131.4 618.6,131.6 C625,131.8 630,133.2 632.4,137 C634.2,143 634.6,152 634.4,160 C634.2,168 633.8,175 633.6,184 L603.6,184 C603,175 602.6,166 602.8,158 C603,150 604,142 606,136 Z', COLS.shirt)}
    {S('M603.6,184 C603,175 602.6,166 602.8,158 C603,150 604,142 606,136 C607.2,134.6 608.6,133.6 610,133 C607.8,140 607,150 607,160 C607,170 607.4,177 608,184 Z', COLS.shirtSh, false)}
    <path d="M613.4,139 C612.2,151 612.2,166 613.2,181 M627.6,140 C629,150 629.2,162 628.6,176" stroke={COLS.seam} strokeWidth={0.8} fill="none" strokeLinecap="round" />
  </g>
);
const sideCuff = () => (
  <g>
    {S('M603,183.4 C612,182 625,182 634.4,183 L634.6,197.6 C625,198.8 612,198.8 603.6,197.6 Z', COLS.shirt)}
    {S('M603.3,190.8 C612,189.6 625,189.6 634.5,190.6 L634.6,197.6 C625,198.8 612,198.8 603.6,197.6 Z', COLS.shirtSh, false)}
    <path d="M603.2,190.6 C612,189.4 625,189.4 634.5,190.4" stroke={OL} strokeWidth={0.9} fill="none" strokeLinecap="round" />
    <path d="M603,183.4 C612,182 625,182 634.4,183 L634.6,197.6 C625,198.8 612,198.8 603.6,197.6 Z" fill="none" stroke={OL} strokeWidth={OWD} strokeLinejoin="round" />
  </g>
);
const sideHand = () => (
  <g>
    {S('M623.6,223.6 C621.4,231 621.8,239 624.6,245.4 C626.8,250.4 631,253.4 635.6,252.8 C639.8,252 641.6,248.4 640.8,244.2 C640.2,240.2 639,236.4 639.2,232.4 C639.4,229 638.2,225.8 636.6,223.6 Z', COLS.skin)}
    {S('M624.2,226 C622.8,232 623,238 624.8,243.6 L628.2,243 C626.8,237.6 626.8,231.6 627.6,226 Z', COLS.skinSh, false)}
    <path d="M636.4,229.6 C640,231.6 641.8,235.6 641,239.6 C640.4,242.4 638.4,243.6 636.4,243 M627.6,245.6 C630.4,248.2 634,249.4 637.6,248.6 M626.2,241.4 C629,243.8 632.4,244.8 635.6,244.4" fill="none" stroke={OL} strokeWidth={0.9} strokeLinecap="round" />
  </g>
);
const sideForearm = (watch: boolean, hand: boolean) => (
  <g>
    {S('M613.6,190 L631,190 C632.8,201 634.6,212 636.4,224.8 L623.4,224.8 C621.2,213 617.6,201 613.6,190 Z', COLS.skin)}
    {S('M613.8,191 L618.4,191 C621.4,201 624.2,212 626.4,224.6 L623.4,224.6 C621.2,213 617.8,201.6 613.8,191 Z', COLS.skinSh, false)}
    {hand && sideHand()}
    {watch && S('M622.4,217.4 L636,216.6 L637.4,225.6 L623.8,226.4 Z', COLS.watch, true, 0.8)}
    {watch && <rect x={628.4} y={218.4} width={6} height={5.6} rx={1.2} fill="#3a3a44" />}
  </g>
);

// ---------- design table ----------
export type Design = {
  joints: Record<string, Pt>;
  wrap: string; // transform from design coords to sheet coords
  torso: () => React.ReactNode;
  sleeve: (s: 'A' | 'B') => React.ReactNode;
  cuff: (s: 'A' | 'B') => React.ReactNode;
  forearm: (s: 'A' | 'B', watch: boolean, ownHand?: boolean) => React.ReactNode;
  watch: 'A' | 'B';
  far?: 'A' | 'B'; // limb side behind the torso
  sleeveOver?: boolean; // near sleeve drawn over the torso (side view)
  hand?: (s: 'A' | 'B') => string | null; // default hand sprite (null = traced turnaround hand)
};
const shiftJ = (J: Record<string, Pt>, f: (p: Pt) => Pt) => Object.fromEntries(Object.entries(J).map(([k, p]) => [k, f(p)]));
const sq = (cx: number, k: number) => (p: Pt): Pt => [cx + (p[0] - 368.8) * k, p[1]];
const ARMS = ['shA', 'elA', 'wrA', 'shB', 'elB', 'wrB'];
const armsOnly = (J: Record<string, Pt>) => Object.fromEntries(Object.entries(J).filter(([k]) => ARMS.includes(k)));

export const DESIGNS: Record<string, Design> = {
  front: {joints: FRONT_JOINTS, wrap: '', torso: frontTorso, sleeve: frontSleeve, cuff: frontCuff, forearm: frontForearm, watch: 'B', hand: () => 'relax'},
  back: {
    joints: shiftJ(FRONT_JOINTS, (p) => [p[0] + 501.2, p[1]]), wrap: 'translate(501.2 0)',
    torso: backTorso, sleeve: frontSleeve, cuff: frontCuff, forearm: frontForearm, watch: 'A', hand: () => 'relax',
  },
  q_front: {
    joints: shiftJ(armsOnly(FRONT_JOINTS), sq(506, 0.86)), wrap: `translate(506 0) scale(0.86 1) translate(-368.8 0)`,
    torso: frontTorso, sleeve: frontSleeve, cuff: frontCuff, forearm: frontForearm, watch: 'B', far: 'B', hand: () => 'relax',
  },
  q_back: {
    joints: {...shiftJ(armsOnly(FRONT_JOINTS), sq(739, 0.86)), hiA: [727, 213], knA: [722, 292], anA: [716, 362], hiB: [752, 213], knB: [750, 292], anB: [755, 362]}, wrap: `translate(739 0) scale(0.86 1) translate(-368.8 0)`,
    torso: backTorso, sleeve: frontSleeve, cuff: frontCuff, forearm: frontForearm, watch: 'B', far: 'A', hand: () => 'relax',
  },
  side: {
    joints: {...SIDE_J, shB: SIDE_J.shA, elB: SIDE_J.elA, wrB: SIDE_J.wrA}, wrap: '',
    torso: sideTorso, sleeve: () => sideSleeve(), cuff: () => sideCuff(), forearm: (_s, w, h) => sideForearm(w, h !== false), watch: 'A', far: 'B', sleeveOver: true, hand: () => null,
  },
};
export {mirror};
