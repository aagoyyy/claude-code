import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { prog } from "../saas/Dashboard";

export const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
export const V = "#8b6cff";
export const CY = "#22d3ee";
export const GR = "#34e5a0";
export const PK = "#ff4d6d";
export const AM = "#ffb547";
export const DIM = "rgba(255,255,255,0.62)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const usePop = (delay: number, damping = 200) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping } });
};

export const Sc: React.FC<{
  a: number;
  b: number;
  children: React.ReactNode;
}> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const o = interpolate(f, [a, a + 10, b - 10, b], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const Orb: React.FC<{
  x: number;
  y: number;
  s: number;
  c: string;
  ph: number;
  a: number;
}> = ({ x, y, s, c, ph, a }) => {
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

export const Check: React.FC<{ size: number; color: string }> = ({
  size,
  color,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M5 12.5l4.5 4.5L19 7.5"
      stroke={color}
      strokeWidth={3}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const GradText: React.FC<{
  children: React.ReactNode;
  from?: string;
  to?: string;
}> = ({ children, from = V, to = CY }) => (
  <span
    style={{
      background: `linear-gradient(90deg, ${from}, ${to})`,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
    }}
  >
    {children}
  </span>
);

export const Big: React.FC<{
  delay: number;
  size?: number;
  children: React.ReactNode;
  top: number;
  align?: "left" | "center";
}> = ({ delay, size = 120, children, top, align = "left" }) => {
  const p = usePop(delay);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top,
        textAlign: align,
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.05,
        letterSpacing: -3,
        opacity: p,
        transform: `translateY(${(1 - p) * 70}px)`,
        filter: `blur(${(1 - p) * 20}px)`,
      }}
    >
      {children}
    </div>
  );
};

/* ---------- Scene 1: chat overload ---------- */
const CHATS: [string, string, string][] = [
  ["Bu Rina", "Kak, pesanan saya mana?", PK],
  ["Pak Andi", "Stoknya masih ada?", AM],
  ["Sinta", "Sudah transfer ya kak", CY],
  ["Toko Manis", "Bisa kirim hari ini?", V],
  ["Dewi", "Minta nota ya", GR],
  ["Bu Rina", "Kok belum dibalas?", PK],
];

const Chats: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const badge = usePop(96, 10);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 110,
          padding: "14px 34px",
          borderRadius: 999,
          fontSize: 48,
          fontWeight: 700,
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.18)",
        }}
      >
        23:07
      </div>
      <div
        style={{
          position: "absolute",
          right: 70,
          top: 90,
          width: 120,
          height: 120,
          borderRadius: 60,
          background: PK,
          fontSize: 46,
          fontWeight: 800,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${badge * (1 + 0.05 * Math.sin(f / 4))})`,
          boxShadow: `0 0 60px ${PK}aa`,
        }}
      >
        99+
      </div>
      <Big delay={4} top={270} size={126}>
        Jam 11 malam.
      </Big>
      <Big delay={16} top={420} size={70}>
        <span style={{ color: DIM, fontWeight: 600, letterSpacing: -1 }}>
          Dina masih balas chat pelanggan.
        </span>
      </Big>
      {CHATS.map(([name, msg, c], i) => {
        const p = spring({
          frame: f - (40 + i * 12),
          fps,
          config: { damping: 14 },
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 70,
              top: 680 + i * 150 + Math.sin(f / 14 + i) * 4,
              width: 940,
              height: 128,
              borderRadius: 30,
              background: "rgba(24,28,52,0.92)",
              border: "1px solid rgba(255,255,255,0.14)",
              boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 50px ${c}22`,
              display: "flex",
              alignItems: "center",
              gap: 26,
              padding: "0 30px",
              boxSizing: "border-box",
              opacity: p,
              transform: `translateX(${(1 - p) * 300}px) scale(${0.92 + p * 0.08})`,
            }}
          >
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: 38,
                background: c,
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ fontSize: 34, fontWeight: 800 }}>{name}</div>
              <div style={{ fontSize: 34, color: DIM, marginTop: 4 }}>
                {msg}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ---------- Scene 2: manual chaos ---------- */
const TASKS = [
  "Rekap penjualan manual",
  "Hitung omzet di kalkulator",
  "Catat stok di buku",
];

const Chaos: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mins = interpolate(f, [160, 320], [0, 240], clamp);
  const total = 23 * 60 + mins;
  const hh = Math.floor(total / 60) % 24;
  const mm = Math.floor(total % 60);
  const time = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  return (
    <>
      <Big delay={152} top={140} size={250} align="center">
        <GradText from={PK} to={AM}>
          {time}
        </GradText>
      </Big>
      <Big delay={170} top={450} size={66} align="center">
        <span style={{ color: DIM, fontWeight: 600, letterSpacing: -1 }}>
          5 jam per hari habis untuk hal yang sama.
        </span>
      </Big>
      {TASKS.map((t, i) => {
        const p = spring({
          frame: f - (180 + i * 12),
          fps,
          config: { damping: 14 },
        });
        const rot = [-2.2, 1.6, -1.2][i] + Math.sin(f / 10 + i * 2) * 0.8;
        const bar = ((f * 0.9 + i * 33) % 100) / 100;
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              left: 70,
              top: 700 + i * 220,
              width: 940,
              height: 180,
              borderRadius: 30,
              background: "rgba(24,28,52,0.92)",
              border: `1px solid ${PK}55`,
              padding: "34px 40px",
              boxSizing: "border-box",
              opacity: p,
              transform: `translateY(${(1 - p) * 120}px) rotate(${rot}deg)`,
            }}
          >
            <div style={{ fontSize: 48, fontWeight: 700 }}>{t}</div>
            <div
              style={{
                marginTop: 28,
                height: 16,
                borderRadius: 8,
                background: "rgba(255,255,255,0.1)",
              }}
            >
              <div
                style={{
                  width: `${bar * 100}%`,
                  height: 16,
                  borderRadius: 8,
                  background: `linear-gradient(90deg, ${PK}, ${AM})`,
                }}
              />
            </div>
          </div>
        );
      })}
      <Big delay={262} top={1400} size={74}>
        Capeknya bukan di bisnisnya.{" "}
        <GradText from={PK} to={AM}>
          Tapi di kerjaan manual.
        </GradText>
      </Big>
    </>
  );
};

/* ---------- Scene 3: turning point ---------- */
const Turn: React.FC = () => {
  const f = useCurrentFrame();
  const a = usePop(340);
  const out = prog(f, 388, 400);
  const logo = usePop(404, 14);
  const sub = usePop(424);
  return (
    <>
      <div style={{ opacity: a * (1 - out) }}>
        <Big delay={338} top={820} size={130} align="center">
          Sampai suatu hari…
        </Big>
      </div>
      {f >= 400 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 40,
          }}
        >
          <div
            style={{
              width: 260,
              height: 260,
              borderRadius: 72,
              background: `linear-gradient(135deg, ${V}, ${CY})`,
              boxShadow: `0 0 160px ${V}aa`,
              transform: `scale(${logo})`,
            }}
          />
          <div
            style={{
              fontSize: 190,
              fontWeight: 800,
              letterSpacing: -6,
              transform: `scale(${logo})`,
            }}
          >
            Flowly
          </div>
          <div
            style={{
              fontSize: 62,
              fontWeight: 600,
              color: DIM,
              opacity: sub,
              transform: `translateY(${(1 - sub) * 30}px)`,
            }}
          >
            Satu tempat. Semua otomatis.
          </div>
        </AbsoluteFill>
      )}
    </>
  );
};

/* ---------- Scene 4: automation flow ---------- */
const STEPS: [string, string][] = [
  ["Pesanan masuk", "Brownies cokelat ×3 · Rp 195.000"],
  ["Stok terupdate", "Tepung, cokelat, telur otomatis"],
  ["Invoice terkirim", "Langsung ke WhatsApp pelanggan"],
  ["Rekap harian rapi", "Omzet hari ini Rp 2,4 jt"],
];

const Flow: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sw = prog(f, 508, 520);
  const ripple = prog(f, 508, 530);
  const line = prog(f, 540, 700);
  return (
    <>
      <Big delay={486} top={130} size={104}>
        Pesanan masuk.
        <br />
        <GradText>Sisanya otomatis.</GradText>
      </Big>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 430,
          width: 940,
          height: 110,
          borderRadius: 30,
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.14)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 40px",
          boxSizing: "border-box",
          fontSize: 52,
          fontWeight: 700,
        }}
      >
        Otomatisasi
        <div
          style={{
            position: "relative",
            width: 150,
            height: 74,
            borderRadius: 37,
            background: sw > 0.5 ? GR : "rgba(255,255,255,0.2)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 7,
              left: 7 + sw * 76,
              width: 60,
              height: 60,
              borderRadius: 30,
              background: "#fff",
            }}
          />
          {ripple > 0 && ripple < 1 && (
            <div
              style={{
                position: "absolute",
                left: 75 - (40 + ripple * 120),
                top: 37 - (40 + ripple * 120),
                width: 80 + ripple * 240,
                height: 80 + ripple * 240,
                borderRadius: "50%",
                border: `3px solid ${GR}`,
                opacity: 1 - ripple,
              }}
            />
          )}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 160,
          top: 700,
          width: 6,
          height: 540 * line,
          background: `linear-gradient(180deg, ${V}, ${CY})`,
          borderRadius: 3,
        }}
      />
      {STEPS.map(([t, s], i) => {
        const at = 530 + i * 45;
        const p = spring({ frame: f - at, fps, config: { damping: 16 } });
        const done = f >= at + 26;
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              left: 70,
              top: 580 + i * 250,
              width: 940,
              height: 200,
              borderRadius: 32,
              background: "rgba(24,28,52,0.92)",
              border: `1px solid ${done ? GR + "88" : "rgba(255,255,255,0.14)"}`,
              boxShadow: done ? `0 0 70px ${GR}22` : "none",
              display: "flex",
              alignItems: "center",
              gap: 34,
              padding: "0 40px",
              boxSizing: "border-box",
              opacity: p,
              transform: `translateX(${(1 - p) * 160}px)`,
            }}
          >
            <div
              style={{
                width: 100,
                height: 100,
                borderRadius: 50,
                flexShrink: 0,
                background: done ? GR : "transparent",
                border: done ? "none" : `6px solid ${V}`,
                borderTopColor: done ? undefined : "transparent",
                transform: done ? "none" : `rotate(${f * 14}deg)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {done && <Check size={60} color="#0a0c1c" />}
            </div>
            <div>
              <div style={{ fontSize: 56, fontWeight: 800 }}>{t}</div>
              <div style={{ fontSize: 34, color: DIM, marginTop: 8 }}>{s}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ---------- Scene 5: result ---------- */
const PTS = [20, 28, 26, 40, 38, 56, 52, 74, 70, 96];

const Result: React.FC = () => {
  const f = useCurrentFrame();
  const hrs = Math.round(38 * prog(f, 830, 890));
  const pct = Math.round(40 * prog(f, 850, 920));
  const chart = prog(f, 870, 950);
  const W = 820;
  const H = 230;
  const pts = PTS.map(
    (v, i) =>
      `${i ? "L" : "M"}${(i / (PTS.length - 1)) * W},${H - (v / 100) * H}`,
  ).join(" ");
  const c1 = usePop(820, 16);
  const c2 = usePop(850, 16);
  return (
    <>
      <Big delay={790} top={150} size={250} align="center">
        <GradText from={GR} to={CY}>
          18:00
        </GradText>
      </Big>
      <Big delay={806} top={440} size={74} align="center">
        Dina pulang tepat waktu.
      </Big>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 650,
          width: 940,
          height: 300,
          borderRadius: 36,
          background: "rgba(24,28,52,0.92)",
          border: "1px solid rgba(255,255,255,0.14)",
          padding: 44,
          boxSizing: "border-box",
          opacity: c1,
          transform: `translateY(${(1 - c1) * 80}px)`,
        }}
      >
        <div style={{ fontSize: 40, color: DIM, fontWeight: 600 }}>
          Waktu hemat per bulan
        </div>
        <div
          style={{
            fontSize: 150,
            fontWeight: 800,
            letterSpacing: -4,
            marginTop: 6,
          }}
        >
          {hrs} <span style={{ fontSize: 80, color: GR }}>jam</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 990,
          width: 940,
          height: 520,
          borderRadius: 36,
          background: "rgba(24,28,52,0.92)",
          border: "1px solid rgba(255,255,255,0.14)",
          padding: 44,
          boxSizing: "border-box",
          opacity: c2,
          transform: `translateY(${(1 - c2) * 80}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
          }}
        >
          <div style={{ fontSize: 40, color: DIM, fontWeight: 600 }}>Omzet</div>
          <div style={{ fontSize: 100, fontWeight: 800, color: GR }}>
            +{pct}%
          </div>
        </div>
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ marginTop: 20, overflow: "visible" }}
        >
          <defs>
            <linearGradient id="rs" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={V} />
              <stop offset="100%" stopColor={GR} />
            </linearGradient>
          </defs>
          <path
            d={pts}
            fill="none"
            stroke="url(#rs)"
            strokeWidth={9}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - chart}
          />
        </svg>
      </div>
    </>
  );
};

/* ---------- Scene 6: quote + CTA ---------- */
const Ending: React.FC = () => {
  const f = useCurrentFrame();
  const qOut = prog(f, 1112, 1130);
  const a = usePop(1136, 14);
  const b = usePop(1152);
  const c = usePop(1170, 12);
  const pulse = 1 + 0.03 * Math.sin(f / 6);
  return (
    <>
      <div style={{ opacity: 1 - qOut }}>
        <Big delay={1008} top={640} size={116}>
          Dina masih jualan kue.
        </Big>
        <Big delay={1040} top={940} size={116}>
          Bedanya, sekarang dia{" "}
          <GradText from={GR} to={CY}>
            tidur nyenyak.
          </GradText>
        </Big>
      </div>
      {f >= 1130 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "column",
            gap: 36,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 28,
              transform: `scale(${a})`,
            }}
          >
            <div
              style={{
                width: 150,
                height: 150,
                borderRadius: 42,
                background: `linear-gradient(135deg, ${V}, ${CY})`,
                boxShadow: `0 0 120px ${V}99`,
              }}
            />
            <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: -5 }}>
              Flowly
            </div>
          </div>
          <div
            style={{
              fontSize: 60,
              fontWeight: 600,
              color: DIM,
              textAlign: "center",
              opacity: b,
              transform: `translateY(${(1 - b) * 30}px)`,
            }}
          >
            Kerja lebih cepat.
            <br />
            Hidup lebih tenang.
          </div>
          <div
            style={{
              marginTop: 30,
              padding: "36px 80px",
              borderRadius: 999,
              fontSize: 56,
              fontWeight: 800,
              background: `linear-gradient(90deg, ${V}, #6a4dff)`,
              boxShadow: `0 20px 70px ${V}88`,
              transform: `scale(${c * pulse})`,
              opacity: c,
            }}
          >
            Coba gratis 14 hari
          </div>
        </AbsoluteFill>
      )}
    </>
  );
};

export const StoryPromo: React.FC = () => {
  const f = useCurrentFrame();
  const calm = prog(f, 330, 410);
  return (
    <AbsoluteFill
      style={{
        background: "#070914",
        fontFamily: FONT,
        color: "#fff",
        overflow: "hidden",
      }}
    >
      <Orb x={-300} y={-100} s={1200} c={PK} ph={0} a={0.45 * (1 - calm)} />
      <Orb x={500} y={1000} s={1100} c={AM} ph={2} a={0.25 * (1 - calm)} />
      <Orb x={-300} y={-100} s={1200} c={V} ph={0} a={0.55 * calm} />
      <Orb x={500} y={1000} s={1100} c={CY} ph={2} a={0.4 * calm} />
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.10) 1.5px, transparent 1.5px)",
          backgroundSize: "56px 56px",
          opacity: 0.5,
        }}
      />
      <Sc a={0} b={150}>
        <Chats />
      </Sc>
      <Sc a={150} b={335}>
        <Chaos />
      </Sc>
      <Sc a={332} b={482}>
        <Turn />
      </Sc>
      <Sc a={480} b={785}>
        <Flow />
      </Sc>
      <Sc a={782} b={1005}>
        <Result />
      </Sc>
      <Sc a={1000} b={1260}>
        <Ending />
      </Sc>
    </AbsoluteFill>
  );
};
