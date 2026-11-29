import React from "react";

export const PAPER = "#F2EFE8";
export const SAND = "#E2DCCD";
export const INK = "#10100E";
export const INK2 = "#23231F";
export const ACC = "#FF4A1C";
export const SKIN = "#E7C4A2";

/** Flat storefront. Origin = bottom-left of the building, 300 wide. */
export const Store: React.FC<{
  x: number;
  y: number;
  s?: number;
  build?: number;
  shutter?: number;
  body?: string;
  awnA?: string;
  awnB?: string;
  win?: string;
  door?: string;
  roof?: string;
}> = ({
  x,
  y,
  s = 1,
  build = 1,
  shutter = 0,
  body = SAND,
  awnA = INK,
  awnB = PAPER,
  win = PAPER,
  door = INK,
  roof = INK,
}) => {
  const clipId = `cl-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * build})`}>
      <rect x={0} y={-280} width={300} height={280} fill={body} />
      <rect x={-10} y={-304} width={320} height={28} fill={roof} />
      <rect x={70} y={-352} width={160} height={52} fill={roof} />
      <rect x={92} y={-336} width={116} height={8} fill={awnB} opacity={0.5} />
      <rect x={92} y={-318} width={70} height={8} fill={awnB} opacity={0.5} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <rect
          key={k}
          x={k * 50}
          y={-272}
          width={50}
          height={62}
          fill={k % 2 ? awnB : awnA}
        />
      ))}
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <circle
          key={k}
          cx={25 + k * 50}
          cy={-210}
          r={25}
          fill={k % 2 ? awnB : awnA}
        />
      ))}
      <rect
        x={30}
        y={-170}
        width={118}
        height={104}
        fill={win}
        stroke={INK}
        strokeWidth={6}
      />
      <rect x={186} y={-172} width={86} height={172} fill={door} />
      <circle cx={256} cy={-88} r={5} fill={PAPER} />
      <clipPath id={clipId}>
        <rect x={20} y={-182} width={260} height={182} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <g transform={`translate(0 ${-182 * (1 - shutter)})`}>
          <rect x={20} y={-182} width={260} height={182} fill="#3A3A35" />
          {Array.from({ length: 10 }).map((_, k) => (
            <rect
              key={k}
              x={20}
              y={-182 + k * 18.2}
              width={260}
              height={3}
              fill={INK}
            />
          ))}
        </g>
      </g>
    </g>
  );
};

/** Flat person. Origin = feet, centre. */
export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  body?: string;
  walk?: number; // radians phase, 0 = standing
  flip?: boolean;
  hair?: string;
}> = ({ x, y, s = 1, body = ACC, walk = 0, flip = false, hair = INK }) => {
  const sw = walk === 0 ? 0 : Math.sin(walk) * 16;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g transform={`rotate(${sw} -14 -48)`}>
        <rect x={-28} y={-48} width={24} height={48} rx={6} fill={INK} />
      </g>
      <g transform={`rotate(${-sw} 14 -48)`}>
        <rect x={4} y={-48} width={24} height={48} rx={6} fill={INK} />
      </g>
      <path d="M -44 -44 L -35 -120 Q 0 -134 35 -120 L 44 -44 Z" fill={body} />
      <rect x={-12} y={-142} width={24} height={26} fill={SKIN} />
      <circle cx={0} cy={-162} r={31} fill={SKIN} />
      <path
        d="M -32 -166 A 32 32 0 0 1 32 -166 Q 6 -184 -32 -166 Z"
        fill={hair}
      />
    </g>
  );
};

export const Bubble: React.FC<{
  x: number;
  y: number;
  r: number;
  fill: string;
  ink: string;
  glyph: string;
  op?: number;
}> = ({ x, y, r, fill, ink, glyph, op = 1 }) => (
  <g opacity={op} transform={`translate(${x} ${y})`}>
    <circle r={r} fill={fill} />
    <text
      textAnchor="middle"
      dominantBaseline="central"
      y={r * 0.06}
      fontSize={r * 1.25}
      fontWeight={800}
      fill={ink}
      fontFamily="Inter, Arial, sans-serif"
    >
      {glyph}
    </text>
  </g>
);

/** simple line icons, 120x120 box */
export const IconDoc: React.FC<{ c: string; a: string }> = ({ c, a }) => (
  <svg
    width={130}
    height={130}
    viewBox="0 0 120 120"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M30 10h42l22 22v78H30z" stroke={c} strokeWidth={6} />
    <path d="M72 10v22h22" stroke={c} strokeWidth={6} />
    <path d="M44 56h36M44 74h36M44 92h22" stroke={a} strokeWidth={6} />
  </svg>
);
export const IconHand: React.FC<{ c: string; a: string }> = ({ c, a }) => (
  <svg
    width={130}
    height={130}
    viewBox="0 0 120 120"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx={28} cy={60} r={18} stroke={c} strokeWidth={6} />
    <circle cx={92} cy={60} r={18} stroke={c} strokeWidth={6} />
    <path d="M52 60h16M60 50l10 10-10 10" stroke={a} strokeWidth={6} />
  </svg>
);
export const IconGauge: React.FC<{ c: string; a: string }> = ({ c, a }) => (
  <svg
    width={130}
    height={130}
    viewBox="0 0 120 120"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 84a46 46 0 1 1 92 0" stroke={c} strokeWidth={6} />
    <path d="M60 84L82 46" stroke={a} strokeWidth={7} />
    <circle cx={60} cy={84} r={7} fill={a} />
  </svg>
);
