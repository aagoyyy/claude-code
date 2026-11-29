import React from "react";
import { C, Caption, DUR, Headline, Scene, useIn } from "../lib";

const POINTS = [
  { n: "1", t: "Pecah teks jadi token", c: C.blue },
  { n: "2", t: "Tebak kata berikutnya", c: C.green },
  { n: "3", t: "Dilatih dan dinilai manusia", c: C.amber },
];

const Row: React.FC<{ i: number }> = ({ i }) => {
  const p = useIn(30 + i * 22);
  const { n, t, c } = POINTS[i];
  return (
    <div
      style={{
        position: "absolute",
        left: 140,
        top: 370 + i * 150,
        display: "flex",
        alignItems: "center",
        gap: 40,
        opacity: p,
        transform: `translateX(${(1 - p) * -80}px)`,
      }}
    >
      <div
        style={{
          width: 100,
          height: 100,
          borderRadius: 50,
          background: c,
          color: C.bg,
          fontSize: 60,
          fontWeight: 800,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {n}
      </div>
      <div style={{ fontSize: 76, fontWeight: 700 }}>{t}</div>
    </div>
  );
};

export const Outro: React.FC = () => (
  <Scene duration={DUR.outro}>
    <Headline kicker="RINGKASAN" title="Jadi, intinya…" />
    {POINTS.map((_, i) => (
      <Row key={i} i={i} />
    ))}
    <Caption top={900} delay={120} size={46} align="center">
      Bukan “mengerti” seperti manusia, tapi sangat jago menebak pola.
    </Caption>
  </Scene>
);
