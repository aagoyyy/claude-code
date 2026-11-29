import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, Caption, clamp, DUR, Headline, Scene } from "../lib";

const WORDS = ["Kucing", "itu", "lari", "karena", "dia", "takut"];
const SRC = 4;
const W = 260;
const X0 = 180;
const cx = (i: number) => X0 + i * W + W / 2;
const Y = 650;
// target word index, attention weight, delay
const ARCS = [
  { t: 1, w: 0.1, d: 60 },
  { t: 2, w: 0.15, d: 68 },
  { t: 3, w: 0.2, d: 76 },
  { t: 5, w: 0.35, d: 84 },
  { t: 0, w: 0.9, d: 130 },
];

export const Attention: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mark = interpolate(frame, [40, 55], [0, 1], clamp);
  const strong = interpolate(frame, [140, 155], [0, 1], clamp);
  const label = interpolate(frame, [165, 185], [0, 1], clamp);
  return (
    <Scene duration={DUR.attention}>
      <Headline kicker="BAB 4 · ATTENTION" title="Menimbang konteks" />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {ARCS.map((a) => {
          const p = spring({ frame: frame - a.d, fps, config: { damping: 200 } });
          const dist = Math.abs(a.t - SRC);
          const h = 50 + dist * 40;
          const xs = cx(SRC);
          const xt = cx(a.t);
          return (
            <path
              key={a.t}
              d={`M ${xs} ${Y} Q ${(xs + xt) / 2} ${Y - 2 * h} ${xt} ${Y}`}
              fill="none"
              stroke={a.t === 0 ? C.green : C.amber}
              strokeWidth={2 + a.w * 14}
              strokeLinecap="round"
              opacity={0.3 + a.w * 0.7}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - p}
            />
          );
        })}
      </svg>
      {WORDS.map((w, i) => (
        <div
          key={w}
          style={{
            position: "absolute",
            left: X0 + i * W,
            width: W,
            top: 680,
            textAlign: "center",
            fontSize: 72,
            fontWeight: 700,
            color:
              i === SRC && mark > 0
                ? C.amber
                : i === 0 && strong > 0
                  ? C.green
                  : C.text,
          }}
        >
          {w}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: (cx(0) + cx(SRC)) / 2 - 120,
          width: 240,
          top: Y - (50 + 4 * 40) - 85,
          textAlign: "center",
          fontSize: 64,
          fontWeight: 800,
          color: C.green,
          opacity: label,
        }}
      >
        90%
      </div>
      <Caption top={850} delay={190} align="center">
        “dia” merujuk ke siapa? Model menimbang konteks.
      </Caption>
    </Scene>
  );
};
