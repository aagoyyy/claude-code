import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BTN_CLICK, Dashboard, prog } from "./Dashboard";

const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
const V = "#8b6cff";
const CY = "#22d3ee";
const GR = "#34e5a0";

const Orb: React.FC<{
  x: number;
  y: number;
  s: number;
  c: string;
  ph: number;
  a?: number;
}> = ({ x, y, s, c, ph, a = 0.55 }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x + Math.sin(f / 55 + ph) * 70,
        top: y + Math.cos(f / 65 + ph) * 60,
        width: s,
        height: s,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${c} 0%, transparent 68%)`,
        opacity: a,
      }}
    />
  );
};

const Words: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = [
    ["Kerja", "tim,"],
    ["tanpa", "ribet."],
  ];
  const exit = prog(frame, 76, 98);
  let k = 0;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        opacity: 1 - exit,
        transform: `scale(${1 + exit * 0.25})`,
        filter: `blur(${exit * 24}px)`,
      }}
    >
      {lines.map((ws, li) => (
        <div key={li} style={{ display: "flex", gap: 44, lineHeight: 1.05 }}>
          {ws.map((w) => {
            const i = k++;
            const p = spring({
              frame: frame - 6 - i * 8,
              fps,
              config: { damping: 200 },
            });
            const grad = w === "ribet.";
            return (
              <span
                key={w}
                style={{
                  fontSize: 230,
                  fontWeight: 800,
                  letterSpacing: -6,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 90}px)`,
                  filter: `blur(${(1 - p) * 26}px)`,
                  background: grad
                    ? `linear-gradient(90deg, ${V}, ${CY})`
                    : "none",
                  WebkitBackgroundClip: grad ? "text" : undefined,
                  backgroundClip: grad ? "text" : undefined,
                  color: grad ? "transparent" : "#fff",
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Toast: React.FC<{
  at: number;
  until: number;
  side: "left" | "right";
  top: number;
  edge: number;
  color: string;
  title: string;
  sub: string;
}> = ({ at, until, side, top, edge, color, title, sub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - at,
    fps,
    config: { damping: 14, stiffness: 110 },
  });
  const out = prog(frame, until - 14, until);
  if (frame < at || frame >= until) return null;
  return (
    <div
      style={{
        position: "absolute",
        [side]: edge,
        top: top + Math.sin(frame / 18 + at) * 6,
        width: 560,
        padding: "26px 30px",
        borderRadius: 26,
        background: "rgba(24,28,52,0.92)",
        border: "1px solid rgba(255,255,255,0.16)",
        boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 60px ${color}33`,
        display: "flex",
        alignItems: "center",
        gap: 24,
        opacity: p * (1 - out),
        transform: `translateX(${(side === "left" ? -1 : 1) * (1 - p) * 220}px) scale(${0.9 + p * 0.1})`,
      }}
    >
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: 22,
          background: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <svg width={40} height={40} viewBox="0 0 24 24">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="#0a0c1c"
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div>
        <div style={{ fontSize: 34, fontWeight: 800 }}>{title}</div>
        <div
          style={{
            fontSize: 26,
            color: "rgba(255,255,255,0.65)",
            marginTop: 4,
          }}
        >
          {sub}
        </div>
      </div>
    </div>
  );
};

const Cursor: React.FC = () => {
  const frame = useCurrentFrame();
  const t = prog(frame, 282, BTN_CLICK - 2);
  const x = interpolate(t, [0, 1], [1050, 1440]);
  const y = interpolate(t, [0, 1], [640, 74]) + Math.sin(t * Math.PI) * 60;
  const press = frame >= BTN_CLICK && frame < BTN_CLICK + 5 ? 0.82 : 1;
  const vis = prog(frame, 276, 290) * (1 - prog(frame, 346, 362));
  return (
    <svg
      width={60}
      height={70}
      viewBox="0 0 30 36"
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: vis,
        transform: `scale(${press * 1.5})`,
        transformOrigin: "0 0",
        filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.5))",
        zIndex: 5,
      }}
    >
      <path
        d="M2 2 L2 28 L9 22 L14 33 L19 31 L14 20 L24 20 Z"
        fill="#fff"
        stroke="#0a0c1c"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </svg>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 394, fps, config: { damping: 14 } });
  const b = spring({ frame: frame - 408, fps, config: { damping: 200 } });
  const c = spring({ frame: frame - 424, fps, config: { damping: 12 } });
  const pulse = 1 + 0.03 * Math.sin(frame / 6);
  if (frame < 392) return null;
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 34,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 36,
          transform: `scale(${a})`,
          opacity: a,
        }}
      >
        <div
          style={{
            width: 170,
            height: 170,
            borderRadius: 48,
            background: `linear-gradient(135deg, ${V}, ${CY})`,
            boxShadow: `0 0 120px ${V}99`,
          }}
        />
        <div style={{ fontSize: 190, fontWeight: 800, letterSpacing: -6 }}>
          Flowly
        </div>
      </div>
      <div
        style={{
          fontSize: 64,
          fontWeight: 600,
          color: "rgba(255,255,255,0.8)",
          opacity: b,
          transform: `translateY(${(1 - b) * 30}px)`,
        }}
      >
        Kerja lebih cepat. Hasil lebih besar.
      </div>
      <div
        style={{
          marginTop: 20,
          padding: "30px 80px",
          borderRadius: 999,
          fontSize: 56,
          fontWeight: 800,
          background: `linear-gradient(90deg, ${V}, #6a4dff)`,
          boxShadow: `0 20px 70px ${V}88`,
          opacity: c,
          transform: `scale(${c * pulse})`,
        }}
      >
        Coba gratis 14 hari
      </div>
    </AbsoluteFill>
  );
};

export const SaasPromo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: frame - 88,
    fps,
    durationInFrames: 55,
    config: { damping: 200 },
  });
  const tilt =
    interpolate(enter, [0, 1], [42, 7]) * (1 - prog(frame, 190, 260));
  const cam = prog(frame, 190, 380);
  const scale = (0.8 + 0.2 * enter) * (1 + cam * 0.06);
  const exit = prog(frame, 372, 404);
  const camX = interpolate(cam, [0, 1], [0, -40]);
  const dashOpacity = enter * (1 - exit);

  return (
    <AbsoluteFill
      style={{
        background: "#070914",
        fontFamily: FONT,
        color: "#fff",
        overflow: "hidden",
      }}
    >
      <Orb x={-200} y={-150} s={1100} c={V} ph={0} />
      <Orb x={1100} y={450} s={1000} c={CY} ph={2} a={0.4} />
      <Orb x={700} y={-300} s={700} c="#ff5fa2" ph={4} a={0.22} />
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.10) 1.5px, transparent 1.5px)",
          backgroundSize: "56px 56px",
          opacity: 0.5,
        }}
      />
      <Words />
      {frame >= 86 && frame < 410 && (
        <AbsoluteFill style={{ perspective: 2400 }}>
          <div
            style={{
              position: "absolute",
              left: 160,
              top: 90,
              opacity: dashOpacity,
              transform: `translate(${camX}px, ${(1 - enter) * 520}px) rotateX(${tilt}deg) scale(${scale * (1 - exit * 0.18)})`,
              transformOrigin: "50% 60%",
              filter: `blur(${exit * 18}px)`,
            }}
          >
            <Dashboard />
            <Cursor />
          </div>
        </AbsoluteFill>
      )}
      <Toast
        at={236}
        until={326}
        side="left"
        top={800}
        edge={40}
        color={GR}
        title="Invoice dibayar"
        sub="+ Rp 12.400.000 dari PT Maju Jaya"
      />
      <Toast
        at={262}
        until={376}
        side="right"
        top={800}
        edge={40}
        color={CY}
        title="Tugas selesai"
        sub="Desain landing page oleh Rafi"
      />
      <Toast
        at={BTN_CLICK + 14}
        until={384}
        side="left"
        top={800}
        edge={40}
        color={V}
        title="Otomatisasi aktif"
        sub="Laporan mingguan terkirim ke tim"
      />
      <Outro />
    </AbsoluteFill>
  );
};
