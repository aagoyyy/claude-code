import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const prog = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

export const fmt = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const BTN_CLICK = 322;

const P = {
  card: "rgba(255,255,255,0.045)",
  border: "rgba(255,255,255,0.10)",
  dim: "rgba(255,255,255,0.55)",
  violet: "#8b6cff",
  cyan: "#22d3ee",
  green: "#34e5a0",
};

const NAV = ["Beranda", "Proyek", "Tim", "Laporan", "Pengaturan"];

const Kpi: React.FC<{
  label: string;
  value: string;
  delta: string;
  delay: number;
}> = ({ label, value, delta, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 200 } });
  return (
    <div
      style={{
        flex: 1,
        height: 150,
        borderRadius: 22,
        background: P.card,
        border: `1px solid ${P.border}`,
        padding: "22px 26px",
        boxSizing: "border-box",
        opacity: p,
        transform: `translateY(${(1 - p) * 24}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ fontSize: 24, color: P.dim, fontWeight: 500 }}>
          {label}
        </div>
        <div
          style={{
            fontSize: 21,
            fontWeight: 700,
            color: P.green,
            background: "rgba(52,229,160,0.14)",
            borderRadius: 999,
            padding: "3px 11px",
          }}
        >
          {delta}
        </div>
      </div>
      <div
        style={{
          marginTop: 16,
          fontSize: 48,
          fontWeight: 800,
          letterSpacing: -1,
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </div>
    </div>
  );
};

const POINTS = [30, 42, 36, 58, 52, 70, 64, 86, 80, 104, 98, 128];

export const Dashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const kpi = prog(frame, 120, 190);
  const hours = 38 + 14 * prog(frame, BTN_CLICK + 4, BTN_CLICK + 34);
  const on = frame >= BTN_CLICK + 4;
  const chart = prog(frame, 135, 215);

  const W = 717;
  const H = 400;
  const max = 140;
  const pts = POINTS.map((v, i) => [
    (i / (POINTS.length - 1)) * W,
    H - (v / max) * H + 0,
  ]);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;

  const ripple = prog(frame, BTN_CLICK, BTN_CLICK + 22);

  return (
    <div
      style={{
        width: 1600,
        height: 900,
        borderRadius: 30,
        background: "linear-gradient(160deg, #11142a 0%, #0a0c1c 100%)",
        border: `1px solid ${P.border}`,
        boxShadow:
          "0 60px 140px rgba(0,0,0,0.65), 0 0 120px rgba(124,92,255,0.25)",
        display: "flex",
        overflow: "hidden",
        color: "#fff",
        fontFamily: "Inter, 'Helvetica Neue', Arial, sans-serif",
        position: "relative",
      }}
    >
      {/* sidebar */}
      <div
        style={{
          width: 250,
          borderRight: `1px solid ${P.border}`,
          padding: "34px 24px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginBottom: 44,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: `linear-gradient(135deg, ${P.violet}, ${P.cyan})`,
            }}
          />
          <div style={{ fontSize: 34, fontWeight: 800 }}>Flowly</div>
        </div>
        {NAV.map((n, i) => (
          <div
            key={n}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "16px 18px",
              borderRadius: 16,
              marginBottom: 8,
              fontSize: 26,
              fontWeight: 600,
              color: i === 0 ? "#fff" : P.dim,
              background: i === 0 ? "rgba(139,108,255,0.22)" : "transparent",
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: 7,
                background: i === 0 ? P.violet : "rgba(255,255,255,0.22)",
              }}
            />
            {n}
          </div>
        ))}
      </div>

      {/* main */}
      <div style={{ flex: 1, padding: 36, boxSizing: "border-box" }}>
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 28,
          }}
        >
          <div style={{ fontSize: 40, fontWeight: 800 }}>
            Selamat pagi, Dina
          </div>
          <div
            style={{
              position: "relative",
              height: 64,
              width: 220,
              borderRadius: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              fontSize: 26,
              fontWeight: 700,
              background: on
                ? "rgba(52,229,160,0.18)"
                : `linear-gradient(135deg, ${P.violet}, #6a4dff)`,
              border: on ? `1.5px solid ${P.green}` : "1.5px solid transparent",
              color: on ? P.green : "#fff",
              boxShadow: on ? "none" : "0 10px 30px rgba(124,92,255,0.5)",
            }}
          >
            {on && (
              <svg width={28} height={28} viewBox="0 0 24 24">
                <path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  stroke={P.green}
                  strokeWidth={3}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            {on ? "Aktif" : "Otomatiskan"}
            {ripple > 0 && ripple < 1 && (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 60 + ripple * 280,
                  height: 60 + ripple * 280,
                  marginLeft: -(30 + ripple * 140),
                  marginTop: -(30 + ripple * 140),
                  borderRadius: "50%",
                  border: `3px solid ${P.green}`,
                  opacity: 1 - ripple,
                }}
              />
            )}
          </div>
        </div>

        <div style={{ display: "flex", gap: 24, marginBottom: 28 }}>
          <Kpi
            label="Pendapatan"
            value={`Rp ${(128.4 * kpi).toFixed(1).replace(".", ",")} jt`}
            delta="+12%"
            delay={112}
          />
          <Kpi
            label="Pelanggan"
            value={fmt(2847 * kpi)}
            delta="+8%"
            delay={120}
          />
          <Kpi
            label="Tugas selesai"
            value={fmt(1264 * kpi)}
            delta="+24%"
            delay={128}
          />
          <Kpi
            label="Waktu hemat"
            value={`${Math.round(hours)} jam`}
            delta={on ? "+37%" : "+5%"}
            delay={136}
          />
        </div>

        <div style={{ display: "flex", gap: 24, height: 558 }}>
          <div
            style={{
              flex: 1.7,
              borderRadius: 24,
              background: P.card,
              border: `1px solid ${P.border}`,
              padding: 36,
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 22 }}>
              Pendapatan bulanan
            </div>
            <svg
              width={W}
              height={H}
              viewBox={`0 0 ${W} ${H}`}
              style={{ overflow: "visible" }}
            >
              <defs>
                <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={P.violet} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={P.violet} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="stroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={P.violet} />
                  <stop offset="100%" stopColor={P.cyan} />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3].map((g) => (
                <line
                  key={g}
                  x1={0}
                  x2={W}
                  y1={(g / 3) * H}
                  y2={(g / 3) * H}
                  stroke="rgba(255,255,255,0.08)"
                />
              ))}
              <path d={area} fill="url(#fill)" opacity={chart} />
              <path
                d={line}
                fill="none"
                stroke="url(#stroke)"
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - chart}
              />
              {chart > 0.98 && (
                <circle
                  cx={pts[pts.length - 1][0]}
                  cy={pts[pts.length - 1][1]}
                  r={11 + 3 * Math.sin(frame / 5)}
                  fill={P.cyan}
                />
              )}
            </svg>
          </div>
          <div
            style={{
              flex: 1,
              borderRadius: 24,
              background: P.card,
              border: `1px solid ${P.border}`,
              padding: 36,
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 22 }}>
              Aktivitas tim
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: 17,
                height: 360,
              }}
            >
              {[0.5, 0.72, 0.6, 0.9, 0.78, 0.4, 0.95].map((h, i) => {
                const g = spring({
                  frame: frame - 150 - i * 6,
                  fps,
                  config: { damping: 15 },
                });
                return (
                  <div key={i} style={{ flex: 1, textAlign: "center" }}>
                    <div
                      style={{
                        height: h * 320 * g,
                        borderRadius: 12,
                        background: `linear-gradient(180deg, ${P.cyan}, ${P.violet})`,
                      }}
                    />
                    <div style={{ marginTop: 12, fontSize: 22, color: P.dim }}>
                      {"SSRKJSM"[i]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
