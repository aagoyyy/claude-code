// Hand-drawn vector body for the FRONT view of "The Professional" (sheet coordinates, measured from the character sheet).
// Upper arm (sleeve + rolled cuff) is rigid on the shoulder bone, forearm rigid on the elbow bone, so shapes stay clean.
import React from 'react';

export const OL = '#1c1b21';
export const OWD = 1.25;
export const COLS = {
  shirt: '#ffffff', shirtSh: '#e6e8f0', shirtSh2: '#d5d8e3', seam: '#c4c7d3',
  skin: '#ffd9c2', skinSh: '#f1c1a6', belt: '#27221f', buckle: '#c3c6cf', watch: '#1f1f25',
};
const C = 368.8; // vertical axis of symmetry of the front drawing
type FX = (x: number) => number;
export const mirror: FX = (x) => 2 * C - x;
const id: FX = (x) => x;

// path template: numbers written as "x,y" pairs get their x mapped
const P = (fx: FX, d: string) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${fx(+x).toFixed(2)},${y}`);

const S = (d: string, fill: string, stroke = true, w = OWD) => <path d={d} fill={fill} stroke={stroke ? OL : 'none'} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />;

export const FRONT_JOINTS = {
  shA: [334.5, 140] as [number, number], elA: [330.6, 188] as [number, number], wrA: [328.8, 226] as [number, number],
  shB: [mirror(334.5), 140] as [number, number], elB: [mirror(330.6), 188] as [number, number], wrB: [mirror(328.8), 226] as [number, number],
  hiA: [353.5, 213] as [number, number], knA: [352, 290] as [number, number], anA: [349.5, 360] as [number, number],
  hiB: [385, 213] as [number, number], knB: [386.5, 290] as [number, number], anB: [389.5, 360] as [number, number],
};

// sleeve: goes UNDER the torso (its top hides beneath the shoulder cap)
export const frontSleeve = (s: 'A' | 'B') => {
  const f = s === 'A' ? id : mirror;
  return (
    <g>
      {S(P(f, 'M331,138 C328,143.5 326.3,150 324.8,157 C323.4,165 322.4,173 321.8,182 L341.8,182 C341.8,172 341.3,160 340.4,149 C339.8,144 338.6,140 335.6,138 Z'), COLS.shirt)}
      {S(P(f, 'M336.6,149 C338,159 338.8,170 339.2,182 L341.6,182 C341.6,171 341.2,159 340.3,149.4 Z'), COLS.shirtSh, false)}
    </g>
  );
};
// rolled cuff: drawn over the forearm, rigid with the upper arm
export const frontCuff = (s: 'A' | 'B') => {
  const f = s === 'A' ? id : mirror;
  return (
    <g>
      {S(P(f, 'M318.6,182 C326,180.2 335,180.2 342.6,181.4 L342.8,194.6 C335,195.9 326,195.9 319.2,194.8 Z'), COLS.shirt)}
      {S(P(f, 'M319.1,188.4 C327,187 335,187 342.7,188.2 L342.8,194.6 C335,195.9 326,195.9 319.2,194.8 Z'), COLS.shirtSh, false)}
      <path d={P(f, 'M319,188.2 C327,186.8 335,186.8 342.7,188')} fill="none" stroke={OL} strokeWidth={0.9} strokeLinecap="round" />
      <path d={P(f, 'M318.6,182 C326,180.2 335,180.2 342.6,181.4 L342.8,194.6 C335,195.9 326,195.9 319.2,194.8 Z')} fill="none" stroke={OL} strokeWidth={OWD} strokeLinejoin="round" />
    </g>
  );
};
// forearm (skin), rigid with the elbow bone; the wrist is at wrA
export const frontForearm = (s: 'A' | 'B', watch: boolean) => {
  const f = s === 'A' ? id : mirror;
  return (
    <g>
      {S(P(f, 'M320.6,190 L337.4,190 C336.6,202 335.8,214 335,228 L322.6,228 C321.8,214 321.2,202 320.6,190 Z'), COLS.skin)}
      {S(P(f, 'M332.6,192 L337.2,192 C336.4,204 335.6,215 334.9,227 L332.4,227 C332.6,215 332.8,204 332.6,192 Z'), COLS.skinSh, false)}
      {watch && S(P(f, 'M321.6,218.5 L335.8,218.5 L335.6,226 L322,226 Z'), COLS.watch, true, 0.8)}
      {watch && <path d={P(f, 'M326,219.6 L331.6,219.6')} stroke="#4a4a55" strokeWidth={0.8} strokeLinecap="round" />}
    </g>
  );
};

export const frontTorso = () => (
  <g>
    {/* neck */}
    {S('M361.2,108 L376.4,108 L376.8,124.5 C372,127.2 365.6,127.2 360.8,124.5 Z', COLS.skin)}
    {S('M361.2,108 L376.4,108 L376.5,116.5 C372.2,119.6 365.4,119.6 361.1,116.5 Z', COLS.skinSh, false)}
    {/* shirt body with shoulder caps */}
    {S(
      'M358,121.6 C350,123.6 343,128 338,131.8 C333,135.4 330,139.4 329,143.8 C328.6,146 329.6,147.8 331.8,148.8 C335,150.2 338.4,150.8 341.2,151 C341.6,160 342.4,170 343.4,180 L345,200.4 L392.6,200.4 L394.2,180 C395.2,170 396,160 396.4,151 C399.2,150.8 402.6,150.2 405.8,148.8 C408,147.8 409,146 408.6,143.8 C407.6,139.4 404.6,135.4 399.6,131.8 C394.6,128 387.6,123.6 379.6,121.6 C374,124.8 364,124.8 358,121.6 Z',
      COLS.shirt, false,
    )}
    {/* soft side shading */}
    {S('M341.2,151 C341.6,160 342.4,170 343.4,180 L345,200.4 L350.4,200.4 C349,184 347.6,166 346.6,151.2 Z', COLS.shirtSh, false)}
    {S('M396.4,151 C396,160 395.2,170 394.2,180 L392.6,200.4 L389.4,200.4 C390.6,184 391.6,166 392.2,151.2 Z', COLS.shirtSh, false)}
    {S('M345,196 L392.6,196 L392.6,200.4 L345,200.4 Z', COLS.shirtSh, false)}
    {/* shoulder seams (soft) + outline without the cap bottoms so sleeves read as one silhouette */}
    <path d="M331.8,148.8 C335,150.2 338.4,150.8 341.2,151 M405.8,148.8 C402.6,150.2 399.2,150.8 396.4,151" fill="none" stroke={COLS.seam} strokeWidth={0.9} />
    <path
      d="M341.2,151 C341.6,160 342.4,170 343.4,180 L345,200.4 L392.6,200.4 L394.2,180 C395.2,170 396,160 396.4,151 M405.8,148.8 C408,147.8 409,146 408.6,143.8 C407.6,139.4 404.6,135.4 399.6,131.8 C394.6,128 387.6,123.6 379.6,121.6 M358,121.6 C350,123.6 343,128 338,131.8 C333,135.4 330,139.4 329,143.8 C328.6,146 329.6,147.8 331.8,148.8"
      fill="none" stroke={OL} strokeWidth={OWD} strokeLinecap="round" strokeLinejoin="round"
    />
    {/* open neckline (skin V) */}
    {S('M359.6,122 L378,122 L368.8,134.4 Z', COLS.skin, false)}
    {/* collar band + wings */}
    {S('M357,121.2 C362,117.8 375.6,117.8 380.6,121.2 L379.4,124 C374,121.8 363.6,121.8 358.2,124 Z', COLS.shirt)}
    {S('M357.4,120.8 L368.8,133.6 L361.4,138.8 C358.4,135 355.2,129.8 352.4,125.4 Z', COLS.shirt)}
    {S('M380.2,120.8 L368.8,133.6 L376.2,138.8 C379.2,135 382.4,129.8 385.2,125.4 Z', COLS.shirt)}
    {S('M362,131.4 L368.4,133.8 L361.6,138.4 C360.6,136.6 361,133.6 362,131.4 Z', COLS.shirtSh, false)}
    {S('M375.6,131.4 L369.2,133.8 L376,138.4 C377,136.6 376.6,133.6 375.6,131.4 Z', COLS.shirtSh, false)}
    {/* placket, buttons, pocket */}
    <path d="M368.8,134.6 L368.8,200 M371.6,137 L371.6,200" fill="none" stroke={COLS.seam} strokeWidth={0.8} />
    {[146, 160, 174, 188].map((y) => <circle key={y} cx={370.2} cy={y} r={0.95} fill="#dfe1e9" stroke="#aeb1bd" strokeWidth={0.45} />)}
    <path d="M377.8,151 L393,151 L393,166.6 C393,168.8 391.4,170 385.4,170.6 C379.4,170 377.8,168.8 377.8,166.6 Z M377.8,154.6 L393,154.6" fill="none" stroke="#b6b9c6" strokeWidth={0.85} strokeLinejoin="round" />
    {/* belt */}
    {S('M344.4,200.4 L393.2,200.4 L393.4,209.4 L344.2,209.4 Z', COLS.belt)}
    <rect x={364} y={201.2} width={10.2} height={7.4} rx={1} fill="none" stroke={COLS.buckle} strokeWidth={1.5} />
    <path d="M369.6,204.9 L374.2,204.9" stroke={COLS.buckle} strokeWidth={1.1} />
  </g>
);
