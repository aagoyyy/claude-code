import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, Caption, clamp, DUR, Headline, Scene, useIn } from "../lib";

const Answer: React.FC<{
  x: number;
  title: string;
  body: string;
  good?: boolean;
  delay: number;
}> = ({ x, title, body, good, delay }) => {
  const frame = useCurrentFrame();
  const p = useIn(delay);
  const pick = interpolate(frame, [110, 130], [0, 1], clamp);
  const color = good ? C.green : C.pink;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 340,
        width: 740,
        height: 340,
        borderRadius: 32,
        background: C.panel,
        border: `4px solid ${good && pick > 0 ? C.green : C.line}`,
        padding: 44,
        boxSizing: "border-box",
        opacity: (good ? 1 : 1 - pick * 0.65) * p,
        transform: `translateY(${(1 - p) * 40}px) scale(${good ? 1 + pick * 0.03 : 1})`,
        boxShadow: good && pick > 0 ? `0 0 70px ${C.green}55` : "none",
      }}
    >
      <div style={{ fontSize: 48, fontWeight: 700, color: C.dim }}>{title}</div>
      <div style={{ fontSize: 56, fontWeight: 600, marginTop: 24, lineHeight: 1.25 }}>
        {body}
      </div>
      <svg
        width={96}
        height={96}
        viewBox="0 0 24 24"
        style={{ position: "absolute", right: 32, top: 24, opacity: pick }}
      >
        <circle cx={12} cy={12} r={11} fill={color} />
        {good ? (
          <path d="M6.5 12.5l4 4 7-8" stroke={C.bg} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M8 8l8 8M16 8l-8 8" stroke={C.bg} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
};

export const Feedback: React.FC = () => (
  <Scene duration={DUR.feedback}>
    <Headline kicker="BAB 5 · MANUSIA" title="Disempurnakan manusia" />
    <Answer x={140} title="Jawaban A" body="Entahlah, cari sendiri." delay={30} />
    <Answer x={1040} title="Jawaban B" body="Tentu! Begini caranya, langkah demi langkah…" good delay={40} />
    <Caption top={770} delay={140} align="center">
      Manusia menilai → model belajar jadi lebih berguna
    </Caption>
  </Scene>
);
