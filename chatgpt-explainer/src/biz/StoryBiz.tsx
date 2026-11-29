import React from "react";
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { prog } from "../saas/Dashboard";
import {
  AM,
  Big,
  Check,
  CY,
  DIM,
  FONT,
  GR,
  GradText,
  Orb,
  PK,
  Sc,
  V,
  usePop,
} from "../story/StoryPromo";

const Cross: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      d="M7 7l10 10M17 7L7 17"
      stroke={color}
      strokeWidth={3}
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);

const Card: React.FC<{
  at: number;
  top: number;
  height: number;
  title: string;
  sub: string;
  accent: string;
  icon: React.ReactNode;
  filled?: boolean;
}> = ({ at, top, height, title, sub, accent, icon, filled = true }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 16 } });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        top,
        width: 940,
        height,
        borderRadius: 32,
        background: "rgba(24,28,52,0.92)",
        border: `1px solid ${accent}77`,
        boxShadow: `0 0 70px ${accent}22`,
        display: "flex",
        alignItems: "center",
        gap: 32,
        padding: "0 40px",
        boxSizing: "border-box",
        opacity: p,
        transform: `translateX(${(1 - p) * 160}px)`,
      }}
    >
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: 48,
          flexShrink: 0,
          background: filled ? accent : "transparent",
          border: filled ? "none" : `6px solid ${accent}`,
          borderTopColor: filled ? undefined : "transparent",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.1 }}>
          {title}
        </div>
        <div
          style={{ fontSize: 34, color: DIM, marginTop: 10, lineHeight: 1.2 }}
        >
          {sub}
        </div>
      </div>
    </div>
  );
};

/* 1: hook */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const v = prog(f, 10, 60);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 110,
          padding: "14px 34px",
          borderRadius: 999,
          fontSize: 38,
          fontWeight: 700,
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.18)",
        }}
      >
        Pak Budi · Pemilik usaha distribusi
      </div>
      <Big delay={6} top={330} size={200} align="center">
        <span style={{ whiteSpace: "nowrap" }}>
          <GradText from={GR} to={CY}>
            Rp {(5 * v).toFixed(1).replace(".", ",")} M
          </GradText>
        </span>
      </Big>
      <Big delay={20} top={600} size={76} align="center">
        <span style={{ color: DIM, fontWeight: 600, letterSpacing: -1 }}>
          omzet per tahun.
        </span>
      </Big>
      <Big delay={70} top={860} size={100}>
        Dari luar, bisnisnya sukses.
      </Big>
      <Big delay={108} top={1180} size={140}>
        Tapi dia{" "}
        <GradText from={PK} to={AM}>
          stuck.
        </GradText>
      </Big>
    </>
  );
};

/* 2: flat bars */
const Flat: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dash = prog(f, 250, 290);
  return (
    <>
      <Big delay={172} top={140} size={108}>
        Tiga tahun.
        <br />
        <GradText from={PK} to={AM}>
          Angkanya sama.
        </GradText>
      </Big>
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", inset: 0 }}
      >
        <line
          x1={70}
          x2={1010}
          y1={690}
          y2={690}
          stroke={PK}
          strokeWidth={4}
          strokeDasharray="18 14"
          opacity={dash}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          right: 70,
          top: 625,
          fontSize: 36,
          fontWeight: 700,
          color: PK,
          opacity: dash,
        }}
      >
        Target ekspansi
      </div>
      {[0, 1, 2].map((i) => {
        const g = spring({
          frame: f - 190 - i * 14,
          fps,
          config: { damping: 15 },
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 100 + i * 320,
              top: 1360 - 420 * g,
              width: 240,
              height: 420 * g,
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                borderRadius: 20,
                background: `linear-gradient(180deg, ${AM}, ${PK})`,
                display: "flex",
                justifyContent: "center",
                paddingTop: 30,
                boxSizing: "border-box",
                fontSize: 54,
                fontWeight: 800,
                color: "#1a0a10",
                overflow: "hidden",
              }}
            >
              Rp 5 M
            </div>
            <div
              style={{
                textAlign: "center",
                fontSize: 40,
                color: DIM,
                marginTop: 18,
                fontWeight: 600,
              }}
            >
              Tahun {i + 1}
            </div>
          </div>
        );
      })}
      <Big delay={270} top={1560} size={64}>
        <span style={{ color: DIM, fontWeight: 600, letterSpacing: -1 }}>
          Bisnis jalan. Tapi tidak tumbuh.
        </span>
      </Big>
    </>
  );
};

/* 3: reasons */
const Why: React.FC = () => (
  <>
    <Big delay={332} top={140} size={112}>
      Kenapa susah
      <br />
      ekspansi?
    </Big>
    <Card
      at={372}
      top={520}
      height={260}
      accent={PK}
      filled
      title="Semua keputusan lewat owner"
      sub="Dia libur sehari, tim berhenti"
      icon={
        <span style={{ fontSize: 56, fontWeight: 800, color: "#1a0a10" }}>
          1
        </span>
      }
    />
    <Card
      at={412}
      top={810}
      height={260}
      accent={AM}
      filled
      title="Proses ada di kepala"
      sub="Bukan di SOP atau sistem"
      icon={
        <span style={{ fontSize: 56, fontWeight: 800, color: "#1a0a10" }}>
          2
        </span>
      }
    />
    <Card
      at={452}
      top={1100}
      height={260}
      accent={PK}
      filled
      title="Cabang baru = kacau ×2"
      sub="Yang kacau di satu toko ikut kacau di dua"
      icon={
        <span style={{ fontSize: 56, fontWeight: 800, color: "#1a0a10" }}>
          3
        </span>
      }
    />
  </>
);

/* 4: failure */
const Fail: React.FC = () => (
  <>
    <Big delay={542} top={140} size={92}>
      Tahun lalu, ia coba
      <br />
      buka cabang ke-2.
    </Big>
    <Card
      at={580}
      top={560}
      height={210}
      accent={PK}
      title="Bulan 1"
      sub="14 pesanan salah kirim"
      icon={<Cross size={56} color="#1a0a10" />}
    />
    <Card
      at={608}
      top={800}
      height={210}
      accent={PK}
      title="Bulan 2"
      sub="Stok selisih Rp 80 juta"
      icon={<Cross size={56} color="#1a0a10" />}
    />
    <Card
      at={636}
      top={1040}
      height={210}
      accent={PK}
      title="Bulan 3"
      sub="Cabang ditutup. Rugi Rp 300 juta"
      icon={<Cross size={56} color="#1a0a10" />}
    />
    <Big delay={670} top={1400} size={100}>
      <GradText from={PK} to={AM}>
        Pelajaran mahal.
      </GradText>
    </Big>
  </>
);

/* 5: turn */
const Turn: React.FC = () => (
  <AbsoluteFill>
    <Big delay={720} top={650} size={98} align="center">
      Masalahnya bukan
      <br />
      di semangat.
      <br />
      <GradText>Tapi di sistem.</GradText>
    </Big>
  </AbsoluteFill>
);

/* 6: fix */
const Fix: React.FC = () => {
  const f = useCurrentFrame();
  const line = prog(f, 840, 960);
  return (
    <>
      <Big delay={786} top={140} size={104}>
        3 hal yang
        <br />
        <GradText>akhirnya dibenahi.</GradText>
      </Big>
      <div
        style={{
          position: "absolute",
          left: 118,
          top: 620,
          width: 6,
          height: 560 * line,
          borderRadius: 3,
          background: `linear-gradient(180deg, ${V}, ${GR})`,
        }}
      />
      {[
        ["Proses jadi SOP", "Semua langkah tertulis, bisa ditiru siapa pun"],
        ["Delegasi yang jelas", "Siapa putuskan apa, tanpa tunggu owner"],
        ["Satu dashboard", "Stok, omzet, dan kinerja cabang terpantau"],
      ].map(([t, s], i) => {
        const at = 830 + i * 55;
        return (
          <Card
            key={t}
            at={at}
            top={560 + i * 270}
            height={230}
            accent={GR}
            filled={f >= at + 28}
            title={t}
            sub={s}
            icon={f >= at + 28 ? <Check size={58} color="#0a0c1c" /> : null}
          />
        );
      })}
    </>
  );
};

/* 7: result */
const Result: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g1 = spring({ frame: f - 1076, fps, config: { damping: 15 } });
  const g2 = spring({ frame: f - 1100, fps, config: { damping: 15 } });
  const val = (5 + 3.2 * prog(f, 1100, 1150)).toFixed(1).replace(".", ",");
  const base = 1300;
  return (
    <>
      <Big delay={1056} top={150} size={130}>
        Hasilnya?
      </Big>
      <div
        style={{
          position: "absolute",
          left: 150,
          top: base - 330 * g1,
          width: 330,
        }}
      >
        <div
          style={{
            height: 330 * g1,
            borderRadius: 24,
            background: "linear-gradient(180deg, #8c92b8, #4a5078)",
            display: "flex",
            justifyContent: "center",
            paddingTop: 30,
            boxSizing: "border-box",
            fontSize: 58,
            fontWeight: 800,
          }}
        >
          Rp 5 M
        </div>
        <div
          style={{
            textAlign: "center",
            marginTop: 20,
            whiteSpace: "nowrap",
            fontSize: 38,
            color: DIM,
            fontWeight: 600,
          }}
        >
          Dulu · 1 toko
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 590,
          top: base - 560 * g2,
          width: 340,
        }}
      >
        <div
          style={{
            height: 560 * g2,
            borderRadius: 24,
            background: `linear-gradient(180deg, ${GR}, ${CY})`,
            boxShadow: `0 0 90px ${GR}55`,
            display: "flex",
            justifyContent: "center",
            paddingTop: 30,
            boxSizing: "border-box",
            fontSize: 58,
            fontWeight: 800,
            color: "#06151a",
            whiteSpace: "nowrap",
          }}
        >
          Rp {val} M
        </div>
        <div
          style={{
            textAlign: "center",
            marginTop: 20,
            whiteSpace: "nowrap",
            fontSize: 38,
            color: DIM,
            fontWeight: 600,
          }}
        >
          Kini · 2 cabang
        </div>
      </div>
      <Big delay={1130} top={1480} size={66}>
        <span style={{ color: DIM, fontWeight: 600, letterSpacing: -1 }}>
          Tanpa jaga toko tiap hari.
        </span>
      </Big>
    </>
  );
};

/* 8: outro */
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const c = usePop(1300, 12);
  const pulse = 1 + 0.03 * Math.sin(f / 6);
  return (
    <>
      <Big delay={1206} top={520} size={112}>
        Ekspansi bukan soal kerja lebih keras.
      </Big>
      <Big delay={1250} top={980} size={112}>
        Tapi bisnis yang{" "}
        <GradText from={GR} to={CY}>
          bisa jalan tanpa kamu.
        </GradText>
      </Big>
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top: 1560,
          textAlign: "center",
          fontSize: 44,
          fontWeight: 800,
          padding: "30px 40px",
          borderRadius: 999,
          background: `linear-gradient(90deg, ${V}, #6a4dff)`,
          boxShadow: `0 20px 70px ${V}88`,
          transform: `scale(${c * pulse})`,
          opacity: c,
        }}
      >
        Kirim ke pemilik bisnis yang stuck
      </div>
    </>
  );
};

export const StoryBiz: React.FC = () => {
  const f = useCurrentFrame();
  const calm = prog(f, 730, 800);
  return (
    <AbsoluteFill
      style={{
        background: "#070914",
        fontFamily: FONT,
        color: "#fff",
        overflow: "hidden",
      }}
    >
      <Orb x={-300} y={-100} s={1200} c={PK} ph={0} a={0.4 * (1 - calm)} />
      <Orb x={500} y={1000} s={1100} c={AM} ph={2} a={0.22 * (1 - calm)} />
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
      <Sc a={0} b={175}>
        <Hook />
      </Sc>
      <Sc a={170} b={335}>
        <Flat />
      </Sc>
      <Sc a={330} b={545}>
        <Why />
      </Sc>
      <Sc a={540} b={725}>
        <Fail />
      </Sc>
      <Sc a={716} b={790}>
        <Turn />
      </Sc>
      <Sc a={782} b={1050}>
        <Fix />
      </Sc>
      <Sc a={1046} b={1210}>
        <Result />
      </Sc>
      <Sc a={1200} b={1350}>
        <Outro />
      </Sc>
    </AbsoluteFill>
  );
};
