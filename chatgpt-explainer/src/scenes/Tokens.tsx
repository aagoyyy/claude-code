import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, Caption, clamp, DUR, Headline, MONO, Scene, useIn } from "../lib";

const TOKENS = ["Saya", "suka", "makan", "nasi", "gor", "eng", "."];
const IDS = [18204, 9031, 4412, 27755, 3106, 1620, 13];
const COLORS = [C.blue, C.green, C.amber, C.pink, C.blue, C.green, C.amber];

const Chip: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const p = useIn(55 + i * 6);
  const idOpacity = interpolate(frame, [130 + i * 6, 150 + i * 6], [0, 1], clamp);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div
        style={{
          fontSize: 76,
          fontWeight: 700,
          padding: "18px 26px",
          borderRadius: 24,
          background: `${COLORS[i]}26`,
          border: `3px solid ${COLORS[i]}`,
          opacity: p,
          transform: `translateY(${(1 - p) * 40}px) scale(${0.85 + p * 0.15})`,
        }}
      >
        {TOKENS[i]}
      </div>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 44,
          color: C.amber,
          opacity: idOpacity,
        }}
      >
        {IDS[i]}
      </div>
    </div>
  );
};

export const Tokens: React.FC = () => {
  const frame = useCurrentFrame();
  const sentence = interpolate(frame, [38, 54], [1, 0], clamp);
  return (
    <Scene duration={DUR.tokens}>
      <Headline kicker="BAB 1 · TOKEN" title="Teks dipecah jadi token" />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 470,
          textAlign: "center",
          fontSize: 96,
          fontWeight: 700,
          opacity: sentence,
        }}
      >
        Saya suka makan nasi goreng.
      </div>
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          top: 440,
          display: "flex",
          justifyContent: "center",
          gap: 20,
        }}
      >
        {TOKENS.map((_, i) => (
          <Chip key={i} i={i} />
        ))}
      </div>
      <Caption top={800} delay={165} align="center">
        Komputer tidak membaca huruf. Ia membaca angka.
      </Caption>
    </Scene>
  );
};
