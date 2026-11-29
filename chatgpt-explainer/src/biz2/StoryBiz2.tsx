import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/* ---------- design system ---------- */
const W = 1080;
const H = 1920;
const ML = 80; // single left margin for everything
const PAPER = "#F2EFE8";
const INK = "#10100E";
const ACC = "#FF4A1C"; // the only accent
const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";

// 3 type sizes only: HERO (numbers), STATEMENT (sentences), CAP (labels)
const HERO = 280;
const STATE = 124;
const CAP = 34;

const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  io: Easing.bezier(0.65, 0, 0.35, 1),
};
type Ease = (x: number) => number;
const seg = (t: number, a: number, d: number, e: Ease = E.out) =>
  interpolate(t, [a, a + d], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: e,
  });
const nf = (v: number, d = 1) => v.toFixed(d).replace(".", ",");

/* ---------- primitives ---------- */
const At: React.FC<{ x?: number; y: number; children: React.ReactNode }> = ({
  x = ML,
  y,
  children,
}) => <div style={{ position: "absolute", left: x, top: y }}>{children}</div>;

const Line: React.FC<{
  lt: number;
  at: number;
  size: number;
  color?: string;
  weight?: number;
  dur?: number;
  children: React.ReactNode;
}> = ({ lt, at, size, color = INK, weight = 800, dur = 1.1, children }) => {
  const e = seg(lt, at, dur, E.out);
  return (
    <div style={{ overflow: "hidden", height: size * 1.16 }}>
      <div
        style={{
          fontSize: size,
          lineHeight: 1.16,
          fontWeight: weight,
          color,
          letterSpacing: "-0.035em",
          whiteSpace: "nowrap",
          transform: `translateY(${(1 - e) * 108}%)`,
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
  color?: string;
  children: React.ReactNode;
}> = ({ lt, at, color = INK, children }) => {
  const e = seg(lt, at, 0.9, E.out);
  return (
    <div
      style={{
        fontSize: CAP,
        fontWeight: 600,
        letterSpacing: "0.2em",
        textTransform: "uppercase",
        color,
        opacity: e * 0.62,
        transform: `translateY(${(1 - e) * 16}px)`,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
};

/* ---------- scenes (lt = local seconds) ---------- */
const Hook: React.FC<{ lt: number }> = ({ lt }) => {
  const v = 5 * seg(lt, 0.7, 2.0, E.out);
  return (
    <>
      <At y={150}>
        <Cap lt={lt} at={0.2}>
          Pak Budi · Distributor
        </Cap>
      </At>
      <At y={700}>
        <Line lt={lt} at={0.35} size={110} weight={600} color={`${INK}99`}>
          Rp
        </Line>
      </At>
      <At y={800}>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 28,
            opacity: seg(lt, 0.5, 0.4),
          }}
        >
          <span
            style={{
              fontSize: HERO,
              fontWeight: 800,
              letterSpacing: "-0.05em",
              lineHeight: 1.1,
            }}
          >
            {nf(v)}
          </span>
          <span
            style={{
              fontSize: HERO * 0.5,
              fontWeight: 800,
              color: ACC,
              letterSpacing: "-0.04em",
            }}
          >
            M
          </span>
        </div>
      </At>
      <At y={1190}>
        <Cap lt={lt} at={1.5}>
          omzet per tahun
        </Cap>
      </At>
    </>
  );
};

const Flat: React.FC<{ lt: number }> = ({ lt }) => {
  const base = 1290;
  const tl = seg(lt, 1.5, 1.2, E.io);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line
          x1={ML}
          x2={ML + 920 * tl}
          y1={430}
          y2={430}
          stroke={ACC}
          strokeWidth={4}
          strokeDasharray="20 16"
        />
        <line
          x1={ML}
          x2={W - ML}
          y1={base}
          y2={base}
          stroke={INK}
          strokeWidth={3}
          opacity={0.9 * seg(lt, 0.1, 0.8)}
        />
      </svg>
      <div style={{ position: "absolute", right: ML, top: 360 }}>
        <Cap lt={lt} at={2.0} color={ACC}>
          target
        </Cap>
      </div>
      {[0, 1, 2].map((i) => {
        const g = seg(lt, 0.4 + i * 0.18, 1.1, E.out);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: ML + i * 320,
                top: base - 520 * g,
                width: 280,
                height: 520 * g,
                background: INK,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: ML + i * 320,
                top: base + 30,
              }}
            >
              <Cap lt={lt} at={0.9 + i * 0.18}>
                Th {i + 1}
              </Cap>
            </div>
          </React.Fragment>
        );
      })}
      <At y={1480}>
        <Line lt={lt} at={2.3} size={STATE}>
          3 tahun. Sama.
        </Line>
      </At>
    </>
  );
};

const Hub: React.FC<{ lt: number }> = ({ lt }) => {
  const cx = 540;
  const cy = 1260;
  const R = 330;
  const n = 8;
  const hub = seg(lt, 0.7, 1.0);
  return (
    <>
      <At y={220}>
        <Line lt={lt} at={0.2} size={STATE}>
          Semua lewat
        </Line>
        <Line lt={lt} at={0.32} size={STATE}>
          satu orang.
        </Line>
      </At>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: n }).map((_, k) => {
          const a = (k / n) * Math.PI * 2 - Math.PI / 2;
          const sx = cx + Math.cos(a) * R;
          const sy = cy + Math.sin(a) * R;
          const d = seg(lt, 1.1 + k * 0.08, 0.9);
          const ph = (lt * 0.42 + k * 0.37) % 1;
          const pe = E.io(ph);
          const pOp = lt > 2.2 ? Math.sin(Math.PI * ph) : 0;
          return (
            <React.Fragment key={k}>
              <line
                x1={sx}
                y1={sy}
                x2={sx + (cx - sx) * d}
                y2={sy + (cy - sy) * d}
                stroke={INK}
                strokeWidth={3}
                opacity={0.28}
              />
              <circle cx={sx} cy={sy} r={30 * d} fill={INK} />
              <circle
                cx={sx + (cx - sx) * pe}
                cy={sy + (cy - sy) * pe}
                r={11}
                fill={ACC}
                opacity={pOp}
              />
            </React.Fragment>
          );
        })}
        <circle
          cx={cx}
          cy={cy}
          r={92 * hub * (1 + 0.035 * Math.sin(lt * 4))}
          fill={ACC}
        />
      </svg>
    </>
  );
};

const Branch: React.FC<{ lt: number }> = ({ lt }) => {
  const build = seg(lt, 0.9, 0.9, E.io);
  const turn = seg(lt, 2.3, 0.3, E.io);
  const shake =
    lt > 2.3 && lt < 2.9
      ? Math.sin(lt * 60) * 6 * (1 - seg(lt, 2.3, 0.6, E.out))
      : 0;
  const gone = seg(lt, 3.0, 0.7, E.io);
  const v = 300 * seg(lt, 3.1, 1.1, E.out);
  return (
    <>
      <At y={150}>
        <Cap lt={lt} at={0.2}>
          Cabang ke-2
        </Cap>
      </At>
      <div
        style={{
          position: "absolute",
          left: ML,
          top: 560,
          width: 400,
          height: 400,
          background: INK,
          transform: `scaleY(${seg(lt, 0.3, 0.9)})`,
          transformOrigin: "bottom",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 600,
          top: 560,
          width: 400,
          height: 400,
          boxSizing: "border-box",
          border: `5px dashed ${INK}`,
          opacity: seg(lt, 0.7, 0.5) * (1 - gone),
          transform: `translateX(${shake}px) scale(${1 - gone})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -5,
            bottom: -5,
            width: 400,
            height: 400 * build,
            background: INK,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -5,
            bottom: -5,
            width: 400,
            height: 400 * build,
            background: ACC,
            opacity: turn,
          }}
        />
      </div>
      <At y={1080}>
        <Cap lt={lt} at={3.0} color={ACC}>
          Rugi
        </Cap>
      </At>
      <At y={1150}>
        <div
          style={{
            fontSize: 230,
            fontWeight: 800,
            letterSpacing: "-0.05em",
            color: ACC,
            opacity: seg(lt, 3.0, 0.3),
            whiteSpace: "nowrap",
            lineHeight: 1.1,
          }}
        >
          −{Math.round(v)} jt
        </div>
      </At>
    </>
  );
};

const Turn: React.FC<{ lt: number }> = ({ lt }) => {
  const strike = seg(lt, 1.0, 0.6, E.io);
  return (
    <>
      <At y={640}>
        <Line lt={lt} at={0.2} size={100} weight={700} color={`${PAPER}aa`}>
          Bukan semangat.
        </Line>
      </At>
      <div
        style={{
          position: "absolute",
          left: ML,
          top: 640 + 68,
          width: 660 * strike,
          height: 8,
          background: ACC,
        }}
      />
      <At y={860}>
        <Line lt={lt} at={1.9} size={240} color={ACC}>
          Sistem.
        </Line>
      </At>
    </>
  );
};

const FIX = ["SOP", "Delegasi", "Dashboard"];
const Fix: React.FC<{ lt: number }> = ({ lt }) => {
  const times = [0.5, 2.2, 3.9];
  const all = seg(lt, 5.7, 0.8);
  return (
    <>
      <At y={150}>
        <Cap lt={lt} at={0.1} color={PAPER}>
          Yang dibenahi
        </Cap>
      </At>
      {FIX.map((w, i) => {
        const top = 460 + i * 400;
        const current = lt >= times[i] && (i === 2 || lt < times[i + 1]);
        const focus =
          Math.max(seg(lt, times[i], 0.6), 0) * (current ? 1 : 0.3 + 0.7 * all);
        const rule = seg(lt, times[i], 1.0, E.io);
        return (
          <div key={w} style={{ opacity: focus === 0 ? 0 : 1 }}>
            <div
              style={{
                position: "absolute",
                left: ML,
                top,
                opacity:
                  seg(lt, times[i], 0.5) * (current ? 1 : 0.3 + 0.7 * all),
              }}
            >
              <Cap lt={lt} at={times[i]} color={ACC}>
                0{i + 1}
              </Cap>
            </div>
            <div
              style={{
                position: "absolute",
                left: ML,
                top: top + 60,
                opacity: current ? 1 : 0.3 + 0.7 * all,
              }}
            >
              <Line lt={lt} at={times[i] + 0.1} size={170} color={PAPER}>
                {w}
              </Line>
            </div>
            <div
              style={{
                position: "absolute",
                left: ML,
                top: top + 290,
                width: 920 * rule,
                height: 3,
                background: `${PAPER}55`,
              }}
            />
          </div>
        );
      })}
    </>
  );
};

const Result: React.FC<{ lt: number }> = ({ lt }) => {
  const base = 1500;
  const a = seg(lt, 0.4, 1.0);
  const b = seg(lt, 1.0, 1.4, E.out);
  const v = 5 + 3.2 * seg(lt, 1.0, 1.4, E.out);
  return (
    <>
      <At y={170}>
        <Line lt={lt} at={0.2} size={110} weight={600} color={`${PAPER}99`}>
          Rp
        </Line>
      </At>
      <At y={270}>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 28,
            opacity: seg(lt, 0.3, 0.4),
          }}
        >
          <span
            style={{
              fontSize: HERO,
              fontWeight: 800,
              letterSpacing: "-0.05em",
              color: PAPER,
              lineHeight: 1.1,
            }}
          >
            {nf(v)}
          </span>
          <span
            style={{
              fontSize: HERO * 0.5,
              fontWeight: 800,
              color: ACC,
              letterSpacing: "-0.04em",
            }}
          >
            M
          </span>
        </div>
      </At>
      <div
        style={{
          position: "absolute",
          left: ML,
          top: base - 360 * a,
          width: 400,
          height: 360 * a,
          background: `${PAPER}33`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 560,
          top: base - (360 + 280 * b),
          width: 440,
          height: 360 + 280 * b,
          background: ACC,
          opacity: seg(lt, 0.9, 0.2),
        }}
      />
      <div style={{ position: "absolute", left: ML, top: base + 34 }}>
        <Cap lt={lt} at={0.8} color={PAPER}>
          Dulu
        </Cap>
      </div>
      <div style={{ position: "absolute", left: 560, top: base + 34 }}>
        <Cap lt={lt} at={1.4} color={PAPER}>
          Sekarang
        </Cap>
      </div>
    </>
  );
};

const Outro: React.FC<{ lt: number }> = ({ lt }) => (
  <>
    <At y={560}>
      <Line lt={lt} at={0.3} size={140} color={PAPER}>
        Bisnis yang
      </Line>
      <Line lt={lt} at={0.45} size={140} color={PAPER}>
        jalan tanpa
      </Line>
      <Line lt={lt} at={0.6} size={140} color={ACC}>
        kamu.
      </Line>
    </At>
    <At y={1700}>
      <Cap lt={lt} at={1.8} color={PAPER}>
        Simpan &amp; bagikan
      </Cap>
    </At>
  </>
);

/* ---------- camera / timeline ---------- */
const SCENES: { dur: number; bg: string; C: React.FC<{ lt: number }> }[] = [
  { dur: 4.6, bg: PAPER, C: Hook },
  { dur: 5.6, bg: PAPER, C: Flat },
  { dur: 5.4, bg: PAPER, C: Hub },
  { dur: 5.6, bg: PAPER, C: Branch },
  { dur: 4.6, bg: INK, C: Turn },
  { dur: 7.2, bg: INK, C: Fix },
  { dur: 5.2, bg: INK, C: Result },
  { dur: 4.6, bg: INK, C: Outro },
];
const PAN = 0.95;
export const BIZ2_SECONDS = SCENES.reduce((a, s) => a + s.dur, 0);

export const StoryBiz2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  let x = 0;
  let start = 0;
  const starts: number[] = [];
  SCENES.forEach((s, i) => {
    starts.push(start);
    if (i < SCENES.length - 1) x += W * seg(t, start + s.dur - PAN, PAN, E.io);
    start += s.dur;
  });

  return (
    <AbsoluteFill
      style={{
        background: PAPER,
        fontFamily: FONT,
        color: INK,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W * SCENES.length,
          height: H,
          transform: `translateX(${-x}px)`,
        }}
      >
        {SCENES.map((s, i) => {
          const lt = t - (starts[i] - 0.45);
          if (lt < -0.2 || lt > s.dur + 1.6) {
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: i * W,
                  top: 0,
                  width: W,
                  height: H,
                  background: s.bg,
                }}
              />
            );
          }
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: i * W,
                top: 0,
                width: W,
                height: H,
                background: s.bg,
                overflow: "hidden",
                color: s.bg === INK ? PAPER : INK,
              }}
            >
              <s.C lt={lt} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
