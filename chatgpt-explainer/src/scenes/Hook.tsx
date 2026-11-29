import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, clamp, DUR, Scene, useIn } from "../lib";

const PROMPT = "Jelaskan relativitas untuk anak SD";
const ANSWER =
  "Bayangkan kamu naik kereta super cepat. Waktu di dalam kereta berjalan sedikit lebih lambat dari di stasiun...";

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const typed = PROMPT.slice(0, Math.max(0, Math.floor((frame - 10) * 0.9)));
  const answered = ANSWER.slice(0, Math.max(0, Math.floor((frame - 78) * 1.7)));
  const dots = frame > 52 && frame < 78;
  const panel = useIn(0);
  const bottom = interpolate(frame, [112, 132], [0, 1], clamp);

  return (
    <Scene duration={DUR.hook}>
      <div
        style={{
          position: "absolute",
          left: 260,
          top: 90,
          width: 1400,
          height: 580,
          padding: 48,
          borderRadius: 36,
          background: C.panel,
          border: `2px solid ${C.line}`,
          display: "flex",
          flexDirection: "column",
          gap: 32,
          opacity: panel,
          transform: `translateY(${(1 - panel) * 40}px)`,
        }}
      >
        <div style={{ alignSelf: "flex-end" }}>
          <div
            style={{
              background: C.blue,
              borderRadius: 40,
              padding: "26px 44px",
              fontSize: 56,
              fontWeight: 600,
              minHeight: 80,
              minWidth: 120,
            }}
          >
            {typed}
          </div>
        </div>
        <div style={{ display: "flex", gap: 28, alignItems: "flex-start" }}>
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: 42,
              background: C.green,
              flexShrink: 0,
            }}
          />
          <div
            style={{
              background: C.bg,
              border: `2px solid ${C.line}`,
              borderRadius: 40,
              padding: "26px 44px",
              fontSize: 52,
              lineHeight: 1.3,
              minHeight: 84,
              maxWidth: 1100,
            }}
          >
            {dots ? "● ● ●" : answered}
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          top: 730,
          textAlign: "center",
          fontSize: 84,
          fontWeight: 800,
          lineHeight: 1.1,
          opacity: bottom,
          transform: `translateY(${(1 - bottom) * 30}px)`,
        }}
      >
        Dan semua itu hanya satu trik:
        <br />
        <span style={{ color: C.green }}>menebak kata berikutnya.</span>
      </div>
    </Scene>
  );
};
