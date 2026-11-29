import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, Caption, clamp, DUR, Headline, Scene } from "../lib";

const ROWS = [
  { w: "goreng", p: 62 },
  { w: "padang", p: 18 },
  { w: "uduk", p: 11 },
  { w: "bakar", p: 9 },
];

export const Predict: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pick = interpolate(frame, [170, 190], [0, 1], clamp);
  const slot = spring({ frame: frame - 190, fps, config: { damping: 12 } });
  const cursor = Math.floor(frame / 15) % 2 === 0;

  return (
    <Scene duration={DUR.predict}>
      <Headline kicker="BAB 2 · PREDIKSI" title="Menebak kata berikutnya" />
      <div
        style={{
          position: "absolute",
          left: 140,
          top: 340,
          fontSize: 90,
          fontWeight: 700,
          display: "flex",
          gap: 28,
          alignItems: "baseline",
        }}
      >
        <span>Saya suka makan nasi</span>
        <span
          style={{
            display: "inline-block",
            minWidth: 320,
            borderBottom: `6px solid ${pick > 0 ? C.green : C.dim}`,
            color: C.green,
            textAlign: "center",
            transform: `scale(${pick > 0 ? 0.8 + slot * 0.2 : 1})`,
          }}
        >
          {pick > 0 ? "goreng" : cursor ? "|" : " "}
        </span>
      </div>
      {ROWS.map((r, i) => {
        const g = spring({ frame: frame - 40 - i * 8, fps, config: { damping: 200 } });
        const win = i === 0;
        const color = pick > 0 ? (win ? C.green : C.line) : C.blue;
        return (
          <div
            key={r.w}
            style={{
              position: "absolute",
              left: 140,
              top: 520 + i * 84,
              height: 64,
              display: "flex",
              alignItems: "center",
              opacity: win ? 1 : 1 - pick * 0.55,
            }}
          >
            <div style={{ width: 260, fontSize: 56, fontWeight: 600 }}>{r.w}</div>
            <div
              style={{
                height: 52,
                width: r.p * 14 * g,
                borderRadius: 12,
                background: color,
              }}
            />
            <div style={{ marginLeft: 24, fontSize: 52, fontWeight: 700, color: C.text }}>
              {Math.round(r.p * g)}%
            </div>
          </div>
        );
      })}
      <Caption top={885} delay={200} size={52}>
        Pilih yang paling mungkin, lalu ulangi untuk kata berikutnya.
      </Caption>
    </Scene>
  );
};
