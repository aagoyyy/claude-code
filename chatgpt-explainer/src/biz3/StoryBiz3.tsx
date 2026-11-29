import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import {
  ACC,
  Bubble,
  IconDoc,
  IconGauge,
  IconHand,
  INK,
  INK2,
  PAPER,
  Person,
  Store,
} from "./art";

const serifN = loadSerif("normal", { weights: ["400"], subsets: ["latin"] });
loadSerif("italic", { weights: ["400"], subsets: ["latin"] });
const SERIF = `${serifN.fontFamily}, Georgia, 'Liberation Serif', serif`;
const SANS = "Inter, 'Helvetica Neue', Arial, sans-serif";

/* ---------- system ---------- */
const W = 1080;
const H = 1920;
const ML = 80;
const HERO = 440; // numbers
const STATE = 172; // statements
const CAP = 46; // labels

const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  io: Easing.bezier(0.65, 0, 0.35, 1),
  lin: (x: number) => x,
};
type Ease = (x: number) => number;
const seg = (t: number, a: number, d: number, e: Ease = E.out) =>
  interpolate(t, [a, a + d], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: e,
  });
const nf = (v: number, d = 1) => v.toFixed(d).replace(".", ",");

const At: React.FC<{ x?: number; y: number; children: React.ReactNode }> = ({
  x = ML,
  y,
  children,
}) => <div style={{ position: "absolute", left: x, top: y }}>{children}</div>;

const Line: React.FC<{
  lt: number;
  at: number;
  size: number;
  color: string;
  italic?: boolean;
  dur?: number;
  children: React.ReactNode;
}> = ({ lt, at, size, color, italic, dur = 1.1, children }) => {
  const e = seg(lt, at, dur, E.out);
  return (
    <div style={{ overflow: "hidden", height: size * 1.12, paddingBottom: 0 }}>
      <div
        style={{
          fontFamily: SERIF,
          fontStyle: italic ? "italic" : "normal",
          fontSize: size,
          lineHeight: 1.12,
          color,
          letterSpacing: "-0.02em",
          whiteSpace: "nowrap",
          transform: `translateY(${(1 - e) * 110}%)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Cap: React.FC<{
  lt: number;
  at: number;
  color: string;
  children: React.ReactNode;
}> = ({ lt, at, color, children }) => {
  const e = seg(lt, at, 0.9, E.out);
  return (
    <div
      style={{
        fontFamily: SANS,
        fontSize: CAP,
        fontWeight: 600,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        color,
        opacity: e,
        transform: `translateY(${(1 - e) * 16}px)`,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
};

/** tabular number: every digit in a fixed-width cell so counting never jitters */
const Num: React.FC<{ text: string; size: number; color: string }> = ({
  text,
  size,
  color,
}) => (
  <span
    style={{
      fontFamily: SERIF,
      fontSize: size,
      color,
      letterSpacing: "-0.02em",
      lineHeight: 1.05,
      whiteSpace: "nowrap",
      display: "inline-flex",
    }}
  >
    {text.split("").map((ch, i) => (
      <span
        key={i}
        style={{
          display: "inline-block",
          width: /\d/.test(ch) ? "0.44em" : ch === "," ? "0.2em" : "auto",
          textAlign: "center",
        }}
      >
        {ch}
      </span>
    ))}
  </span>
);

const dim = (c: string, a: number) =>
  `${c}${Math.round(a * 255)
    .toString(16)
    .padStart(2, "0")}`;

/* ---------- scenes: lt = seconds since this scene started arriving ---------- */
const Hook: React.FC<{ lt: number }> = ({ lt }) => {
  const v = 5 * seg(lt, 0.5, 2.0, E.out);
  const store = seg(lt, 0.9, 1.1);
  const budi = seg(lt, 1.3, 0.9);
  return (
    <>
      <At y={170}>
        <Cap lt={lt} at={0.2} color={dim(INK, 0.72)}>
          Pak Budi · Distributor
        </Cap>
      </At>
      <At y={330}>
        <Line lt={lt} at={0.35} size={150} color={dim(INK, 0.6)} italic>
          Rp
        </Line>
      </At>
      <At y={470}>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 24,
            opacity: seg(lt, 0.4, 0.3),
          }}
        >
          <Num text={nf(v)} size={HERO} color={INK} />
          <span
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 250,
              color: ACC,
            }}
          >
            M
          </span>
        </div>
      </At>
      <At y={1000}>
        <Cap lt={lt} at={1.7} color={dim(INK, 0.72)}>
          omzet per tahun
        </Cap>
      </At>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line
          x1={ML}
          x2={W - ML}
          y1={1700}
          y2={1700}
          stroke={INK}
          strokeWidth={5}
          opacity={seg(lt, 0.6, 0.8)}
        />
        <Store x={ML + 20} y={1700} s={1.45} build={store} awnA={ACC} />
        <g transform={`translate(0 ${(1 - budi) * 60})`} opacity={budi}>
          <Person x={800} y={1700} s={1.45} body={INK} hair={INK} />
        </g>
      </svg>
    </>
  );
};

const Flat: React.FC<{ lt: number }> = ({ lt }) => {
  const base = 1540;
  const bh = 640;
  const tl = seg(lt, 1.4, 1.2, E.io);
  const hop = seg(lt, 2.6, 0.5);
  return (
    <>
      <At y={170}>
        <Line lt={lt} at={0.2} size={STATE} color={INK}>
          3 tahun.
        </Line>
        <Line lt={lt} at={0.32} size={STATE} color={ACC} italic>
          Sama.
        </Line>
      </At>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line
          x1={ML}
          x2={ML + 920 * tl}
          y1={600}
          y2={600}
          stroke={ACC}
          strokeWidth={5}
          strokeDasharray="22 16"
          strokeDashoffset={-lt * 40}
        />
        <line
          x1={ML}
          x2={W - ML}
          y1={base}
          y2={base}
          stroke={INK}
          strokeWidth={5}
          opacity={seg(lt, 0.1, 0.6)}
        />
        {[0, 1, 2].map((i) => {
          const g = seg(lt, 0.4 + i * 0.2, 1.1, E.out);
          return (
            <rect
              key={i}
              x={ML + i * 325}
              y={base - bh * g}
              width={270}
              height={bh * g}
              fill={INK}
            />
          );
        })}
        <g opacity={hop}>
          <Person
            x={ML + 2 * 325 + 135}
            y={base - bh - Math.abs(Math.sin(lt * 2.2)) * 10 * hop}
            s={1.0}
            body={ACC}
          />
        </g>
      </svg>
      <div style={{ position: "absolute", right: ML, top: 520 }}>
        <Cap lt={lt} at={2.0} color={ACC}>
          target
        </Cap>
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{ position: "absolute", left: ML + i * 325, top: base + 36 }}
        >
          <Cap lt={lt} at={0.9 + i * 0.2} color={dim(INK, 0.72)}>
            Th {i + 1}
          </Cap>
        </div>
      ))}
    </>
  );
};

const Hub: React.FC<{ lt: number }> = ({ lt }) => {
  const cx = 540;
  const cy = 1260;
  const R = 370;
  const n = 8;
  const hub = seg(lt, 0.6, 0.9);
  const stress = lt > 2.2 ? Math.sin((lt - 2.2) * 5) * 0.03 : 0;
  return (
    <>
      <At y={170}>
        <Line lt={lt} at={0.2} size={STATE} color={INK}>
          Semua lewat
        </Line>
        <Line lt={lt} at={0.32} size={STATE} color={ACC} italic>
          satu orang.
        </Line>
      </At>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: n }).map((_, k) => {
          const a = (k / n) * Math.PI * 2 - Math.PI / 2;
          const sx = cx + Math.cos(a) * R;
          const sy = cy + Math.sin(a) * R * 0.95;
          const d = seg(lt, 1.0 + k * 0.08, 0.8);
          const ph = (lt * 0.42 + k * 0.37) % 1;
          const pe = E.io(ph);
          const on = seg(lt, 2.0, 0.4) * Math.sin(Math.PI * ph);
          return (
            <React.Fragment key={k}>
              <line
                x1={sx}
                y1={sy}
                x2={sx + (cx - sx) * d}
                y2={sy + (cy - sy) * d}
                stroke={INK}
                strokeWidth={3}
                opacity={0.22}
                strokeDasharray="4 10"
              />
              <g opacity={d}>
                <Person x={sx} y={sy + 66} s={0.7} body={INK2} hair={INK} />
              </g>
              <Bubble
                x={sx + (cx - sx) * pe}
                y={sy + (cy - sy) * pe - 20}
                r={30}
                fill={ACC}
                ink={PAPER}
                glyph="?"
                op={on}
              />
            </React.Fragment>
          );
        })}
        <g transform={`translate(0 ${(1 - hub) * 80}) scale(1)`} opacity={hub}>
          <g
            transform={`translate(${cx} ${cy + 150}) scale(${1 + stress}) translate(${-cx} ${-(cy + 150)})`}
          >
            <Person x={cx} y={cy + 150} s={1.75} body={ACC} />
          </g>
        </g>
      </svg>
    </>
  );
};

const Branch: React.FC<{ lt: number }> = ({ lt }) => {
  const ground = 1090;
  const build = seg(lt, 0.5, 0.9);
  const alarm = seg(lt, 2.0, 0.5);
  const shut = seg(lt, 2.5, 1.0, E.io);
  const sign = seg(lt, 3.5, 0.6);
  const v = 300 * seg(lt, 3.5, 1.2, E.out);
  return (
    <>
      <At y={170}>
        <Cap lt={lt} at={0.2} color={dim(INK, 0.72)}>
          Cabang ke-2
        </Cap>
      </At>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line
          x1={ML}
          x2={W - ML}
          y1={ground}
          y2={ground}
          stroke={INK}
          strokeWidth={5}
        />
        <Store x={ML} y={ground} s={1.4} awnA={INK} />
        <Store
          x={560}
          y={ground}
          s={1.4}
          build={build}
          shutter={shut}
          awnA={ACC}
        />
        <g
          opacity={sign}
          transform={`translate(${560 + 190 * 1.4 * 0.66} ${ground - 92 + (1 - sign) * -30})`}
        >
          <rect
            x={-84}
            y={-34}
            width={168}
            height={68}
            fill={PAPER}
            stroke={INK}
            strokeWidth={5}
          />
          <text
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={SANS}
            fontWeight={800}
            fontSize={34}
            letterSpacing={3}
            fill={ACC}
          >
            TUTUP
          </text>
        </g>
        <g
          transform={`translate(${560 + 150 * 1.4} ${ground - 440 - (1 - alarm) * 30})`}
        >
          <Bubble
            x={0}
            y={0}
            r={46}
            fill={ACC}
            ink={PAPER}
            glyph="!"
            op={alarm * (1 - seg(lt, 3.4, 0.3))}
          />
        </g>
      </svg>
      <At y={1260}>
        <Cap lt={lt} at={3.4} color={ACC}>
          Rugi
        </Cap>
      </At>
      <At y={1330}>
        <div
          style={{
            opacity: seg(lt, 3.5, 0.3),
            display: "flex",
            alignItems: "baseline",
            gap: 18,
          }}
        >
          <Num text={`−${Math.round(v)}`} size={330} color={ACC} />
          <span
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 150,
              color: ACC,
            }}
          >
            jt
          </span>
        </div>
      </At>
    </>
  );
};

const Turn: React.FC<{ lt: number }> = ({ lt }) => {
  const strike = seg(lt, 1.0, 0.6, E.io);
  const nodes = [0, 1, 2];
  const dot = (lt * 0.5) % 1;
  return (
    <>
      <At y={430}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <Line lt={lt} at={0.2} size={140} color={dim(PAPER, 0.7)}>
            Bukan semangat.
          </Line>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 84,
              height: 10,
              width: `${strike * 100}%`,
              background: ACC,
            }}
          />
        </div>
      </At>
      <At y={640}>
        <Line lt={lt} at={1.9} size={300} color={ACC} italic>
          Sistem.
        </Line>
      </At>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {nodes.map((k) => {
          const p = seg(lt, 2.6 + k * 0.25, 0.8);
          const x = ML + k * 345;
          return (
            <React.Fragment key={k}>
              <rect
                x={x}
                y={1260}
                width={250}
                height={150}
                rx={26}
                fill="none"
                stroke={PAPER}
                strokeWidth={5}
                opacity={p}
              />
              {k < 2 && (
                <path
                  d={`M ${x + 262} 1335 H ${x + 332} m -16 -14 l 16 14 l -16 14`}
                  fill="none"
                  stroke={ACC}
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={p}
                />
              )}
              {k === 0 && (
                <circle cx={x + 125} cy={1335} r={14} fill={ACC} opacity={p} />
              )}
              {k === 1 && (
                <rect
                  x={x + 85}
                  y={1295}
                  width={80}
                  height={80}
                  rx={14}
                  fill="none"
                  stroke={ACC}
                  strokeWidth={5}
                  opacity={p}
                />
              )}
              {k === 2 && (
                <path
                  d={`M ${x + 80} 1338 l 32 30 l 60 -60`}
                  fill="none"
                  stroke={ACC}
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={p}
                />
              )}
            </React.Fragment>
          );
        })}
        <circle
          cx={ML + 125 + dot * 690}
          cy={1450}
          r={10}
          fill={ACC}
          opacity={seg(lt, 3.4, 0.4)}
        />
        <line
          x1={ML + 125}
          x2={ML + 815}
          y1={1450}
          y2={1450}
          stroke={PAPER}
          strokeWidth={3}
          opacity={0.25 * seg(lt, 3.4, 0.4)}
        />
      </svg>
    </>
  );
};

const FIX: { w: string; Icon: React.FC<{ c: string; a: string }> }[] = [
  { w: "SOP", Icon: IconDoc },
  { w: "Delegasi", Icon: IconHand },
  { w: "Dashboard", Icon: IconGauge },
];
const Fix: React.FC<{ lt: number }> = ({ lt }) => {
  const times = [0.4, 2.3, 4.2];
  const all = seg(lt, 6.0, 0.7);
  return (
    <>
      <At y={170}>
        <Cap lt={lt} at={0.1} color={dim(PAPER, 0.75)}>
          Yang dibenahi
        </Cap>
      </At>
      {FIX.map(({ w, Icon }, i) => {
        const top = 330 + i * 460;
        const cur = lt >= times[i] && (i === 2 || lt < times[i + 1]);
        const focus = cur ? 1 : 0.28 + 0.72 * all;
        const enter = seg(lt, times[i], 0.6);
        const rule = seg(lt, times[i], 1.0, E.io);
        return (
          <div key={w} style={{ opacity: enter === 0 ? 0 : focus }}>
            <div
              style={{
                position: "absolute",
                left: ML,
                top,
                opacity: enter,
                transform: `translateY(${(1 - enter) * 20}px)`,
              }}
            >
              <Icon c={PAPER} a={ACC} />
            </div>
            <div
              style={{ position: "absolute", left: ML + 160, top: top + 40 }}
            >
              <Cap lt={lt} at={times[i]} color={ACC}>
                0{i + 1}
              </Cap>
            </div>
            <div style={{ position: "absolute", left: ML, top: top + 150 }}>
              <Line lt={lt} at={times[i] + 0.1} size={210} color={PAPER}>
                {w}
              </Line>
            </div>
            <div
              style={{
                position: "absolute",
                left: ML,
                top: top + 405,
                width: 920 * rule,
                height: 3,
                background: dim(PAPER, 0.3),
              }}
            />
          </div>
        );
      })}
    </>
  );
};

const Result: React.FC<{ lt: number }> = ({ lt }) => {
  const g = 1590;
  const v = 5 + 3.2 * seg(lt, 0.5, 1.7, E.out);
  const a = seg(lt, 0.7, 0.9);
  const b = seg(lt, 1.3, 0.9);
  const c = seg(lt, 1.6, 0.9);
  const dark = { body: INK2, win: "#34342F", door: "#0A0A09", roof: "#0A0A09" };
  return (
    <>
      <At y={300}>
        <Line lt={lt} at={0.2} size={150} color={dim(PAPER, 0.6)} italic>
          Rp
        </Line>
      </At>
      <At y={440}>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 24,
            opacity: seg(lt, 0.3, 0.3),
          }}
        >
          <Num text={nf(v)} size={HERO} color={PAPER} />
          <span
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontSize: 250,
              color: ACC,
            }}
          >
            M
          </span>
        </div>
      </At>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line
          x1={ML}
          x2={W - ML}
          y1={g}
          y2={g}
          stroke={PAPER}
          strokeWidth={4}
          opacity={0.5}
        />
        <Store
          x={ML}
          y={g}
          s={0.85}
          build={a}
          {...dark}
          awnA="#5A5A52"
          awnB="#2E2E29"
        />
        <Store
          x={ML + 300}
          y={g}
          s={1.0}
          build={b}
          {...dark}
          awnA={ACC}
          awnB={PAPER}
        />
        <Store
          x={ML + 620}
          y={g}
          s={1.0}
          build={c}
          {...dark}
          awnA={ACC}
          awnB={PAPER}
        />
      </svg>
      <div style={{ position: "absolute", left: ML, top: g + 40 }}>
        <Cap lt={lt} at={0.9} color={dim(PAPER, 0.75)}>
          Dulu
        </Cap>
      </div>
      <div style={{ position: "absolute", left: ML + 300, top: g + 40 }}>
        <Cap lt={lt} at={1.5} color={ACC}>
          Sekarang
        </Cap>
      </div>
    </>
  );
};

const Outro: React.FC<{ lt: number }> = ({ lt }) => {
  const g = 1520;
  const walk = seg(lt, 0.8, 3.8, E.lin);
  const stores = seg(lt, 0.4, 1.0);
  const dark = { body: INK2, win: "#34342F", door: "#0A0A09", roof: "#0A0A09" };
  return (
    <>
      <At y={190}>
        <Line lt={lt} at={0.3} size={STATE} color={PAPER}>
          Bisnis yang
        </Line>
        <Line lt={lt} at={0.42} size={STATE} color={PAPER}>
          jalan tanpa
        </Line>
        <Line lt={lt} at={0.54} size={STATE} color={ACC} italic>
          kamu.
        </Line>
      </At>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line
          x1={ML}
          x2={W - ML}
          y1={g}
          y2={g}
          stroke={PAPER}
          strokeWidth={4}
          opacity={0.5}
        />
        <Store
          x={ML}
          y={g}
          s={1.05}
          build={stores}
          {...dark}
          awnA={ACC}
          awnB={PAPER}
        />
        <Store
          x={ML + 340}
          y={g}
          s={1.05}
          build={stores}
          {...dark}
          awnA={ACC}
          awnB={PAPER}
        />
        <Person
          x={800 + walk * 170}
          y={g}
          s={1.0}
          body={PAPER}
          hair={PAPER}
          walk={walk > 0 && walk < 1 ? lt * 9 : 0}
        />
      </svg>
      <At y={1700}>
        <Cap lt={lt} at={1.8} color={dim(PAPER, 0.75)}>
          Simpan &amp; bagikan
        </Cap>
      </At>
    </>
  );
};

/* ---------- timeline & transitions ---------- */
type TR = "cover-up" | "cover-left" | "iris" | "rise";
const SCENES: {
  dur: number;
  bg: string;
  fg: string;
  C: React.FC<{ lt: number }>;
  tr: TR | null;
  iris?: [number, number];
}[] = [
  { dur: 4.8, bg: PAPER, fg: INK, C: Hook, tr: null },
  { dur: 5.0, bg: PAPER, fg: INK, C: Flat, tr: "cover-up" },
  { dur: 5.2, bg: PAPER, fg: INK, C: Hub, tr: "iris", iris: [540, 1000] },
  { dur: 6.0, bg: PAPER, fg: INK, C: Branch, tr: "cover-left" },
  { dur: 4.8, bg: INK, fg: PAPER, C: Turn, tr: "rise" },
  { dur: 7.0, bg: INK, fg: PAPER, C: Fix, tr: "cover-up" },
  { dur: 5.0, bg: INK, fg: PAPER, C: Result, tr: "iris", iris: [540, 760] },
  { dur: 4.6, bg: INK, fg: PAPER, C: Outro, tr: "cover-left" },
];
const TRD = 0.9;
export const BIZ3_STARTS = SCENES.reduce<number[]>((acc, s, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + SCENES[i - 1].dur);
  return acc;
}, []);
export const BIZ3_SECONDS =
  BIZ3_STARTS[SCENES.length - 1] + SCENES[SCENES.length - 1].dur;

export const StoryBiz3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const n = SCENES.length;

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      {SCENES.map((s, i) => {
        const a = BIZ3_STARTS[i];
        const end = i < n - 1 ? BIZ3_STARTS[i + 1] + TRD : Infinity;
        if (t < a || t >= end) return null;
        const lt = t - a;
        const p = i === 0 ? 1 : seg(t, a, TRD, E.io);
        const next = i < n - 1 ? SCENES[i + 1] : null;
        const pn = next ? seg(t, BIZ3_STARTS[i + 1], TRD, E.io) : 0;

        let transform = "";
        let clipPath: string | undefined;
        if (s.tr === "cover-up") transform += `translateY(${(1 - p) * H}px) `;
        if (s.tr === "cover-left") transform += `translateX(${(1 - p) * W}px) `;
        if (s.tr === "iris")
          clipPath = `circle(${p * 1750}px at ${s.iris![0]}px ${s.iris![1]}px)`;
        if (s.tr === "rise") clipPath = `inset(${(1 - p) * 100}% 0 0 0)`;
        if (next?.tr === "cover-up")
          transform += `translateY(${-pn * H * 0.28}px)`;
        if (next?.tr === "cover-left")
          transform += `translateX(${-pn * W * 0.28}px)`;

        const amb = 1 + 0.03 * seg(lt, 0, s.dur + TRD, E.lin);
        const dimmer =
          next && (next.tr === "cover-up" || next.tr === "cover-left")
            ? 0.35 * pn
            : 0;
        return (
          <React.Fragment key={i}>
            <AbsoluteFill
              style={{
                transform,
                clipPath,
                background: s.bg,
                color: s.fg,
                overflow: "hidden",
              }}
            >
              <AbsoluteFill
                style={{
                  transform: `scale(${amb})`,
                  transformOrigin: "50% 55%",
                }}
              >
                <s.C lt={lt} />
              </AbsoluteFill>
              {dimmer > 0 && (
                <AbsoluteFill style={{ background: INK, opacity: dimmer }} />
              )}
            </AbsoluteFill>
            {s.tr === "rise" && p < 1 && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  width: W,
                  top: (1 - p) * H - 8,
                  height: 16,
                  background: ACC,
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
