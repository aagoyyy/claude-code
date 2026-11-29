import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, Caption, clamp, DUR, Headline, Scene, useIn } from "../lib";

const SOURCES = [
  { label: "Buku", color: C.amber },
  { label: "Situs web", color: C.blue },
  { label: "Kode program", color: C.green },
  { label: "Percakapan", color: C.pink },
];
const LAYERS = [3, 5, 5, 3];
const LX = [1000, 1230, 1460, 1690];
const nodeY = (n: number, j: number) => 550 + (j - (n - 1) / 2) * 85;

const Card: React.FC<{ i: number }> = ({ i }) => {
  const p = useIn(10 + i * 8);
  return (
    <div
      style={{
        position: "absolute",
        left: 140,
        top: 340 + i * 130,
        width: 430,
        height: 100,
        borderRadius: 24,
        background: C.panel,
        border: `3px solid ${SOURCES[i].color}`,
        fontSize: 52,
        fontWeight: 700,
        display: "flex",
        alignItems: "center",
        paddingLeft: 36,
        opacity: p,
        transform: `translateX(${(1 - p) * -60}px)`,
      }}
    >
      {SOURCES[i].label}
    </div>
  );
};

export const Training: React.FC = () => {
  const frame = useCurrentFrame();
  const flow = interpolate(frame, [30, 50], [0, 1], clamp);
  const lines: React.ReactNode[] = [];
  let k = 0;
  for (let l = 0; l < LAYERS.length - 1; l++) {
    for (let a = 0; a < LAYERS[l]; a++) {
      for (let b = 0; b < LAYERS[l + 1]; b++) {
        lines.push(
          <line
            key={k}
            x1={LX[l]}
            y1={nodeY(LAYERS[l], a)}
            x2={LX[l + 1]}
            y2={nodeY(LAYERS[l + 1], b)}
            stroke={C.green}
            strokeWidth={2}
            opacity={0.12 + 0.12 * Math.sin(frame * 0.1 + k)}
          />,
        );
        k++;
      }
    }
  }
  return (
    <Scene duration={DUR.training}>
      <Headline kicker="BAB 3 · BELAJAR" title="Belajar dari data raksasa" />
      {SOURCES.map((_, i) => (
        <Card key={i} i={i} />
      ))}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {lines}
        {LAYERS.map((n, l) =>
          Array.from({ length: n }).map((_, j) => (
            <circle
              key={`${l}-${j}`}
              cx={LX[l]}
              cy={nodeY(n, j)}
              r={20 + 5 * Math.sin(frame * 0.15 + l * 1.3 + j)}
              fill={C.panel}
              stroke={C.green}
              strokeWidth={4}
            />
          )),
        )}
        {SOURCES.map((s, c) =>
          [0, 1, 2].map((d) => {
            const t = (frame * 0.015 + d / 3 + c * 0.13) % 1;
            const cy = 390 + c * 130;
            return (
              <circle
                key={`${c}-${d}`}
                cx={575 + (940 - 575) * t}
                cy={cy + (550 - cy) * t}
                r={10}
                fill={s.color}
                opacity={Math.sin(Math.PI * t) * flow}
              />
            );
          }),
        )}
      </svg>
      <Caption top={880} delay={90} align="center">
        Triliunan kata → miliaran angka yang disetel
      </Caption>
    </Scene>
  );
};
