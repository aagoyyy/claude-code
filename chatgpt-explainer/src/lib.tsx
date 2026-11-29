import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const C = {
  bg: "#0b1020",
  panel: "#131a31",
  line: "#2a3556",
  text: "#f4f6ff",
  dim: "#8d97b8",
  green: "#10d9a0",
  amber: "#ffb547",
  pink: "#ff6b9d",
  blue: "#5b8cff",
};

export const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";
export const MONO = "'SF Mono', Menlo, Consolas, monospace";

// Scene lengths in frames @30fps
export const DUR = {
  hook: 180,
  tokens: 270,
  predict: 300,
  training: 270,
  attention: 270,
  feedback: 240,
  outro: 240,
};
export const TOTAL = Object.values(DUR).reduce((a, b) => a + b, 0);

export const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

export const useIn = (delay = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 200 } });
};

export const Scene: React.FC<{
  duration: number;
  children: React.ReactNode;
}> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 10, duration - 10, duration],
    [0, 1, 1, 0],
    clamp,
  );
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(1300px 800px at 85% 0%, #1b2a5c 0%, ${C.bg} 62%)`,
        fontFamily: FONT,
        color: C.text,
        opacity,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.line}33 1px, transparent 1px), linear-gradient(90deg, ${C.line}33 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

export const Headline: React.FC<{ kicker: string; title: string }> = ({
  kicker,
  title,
}) => {
  const p = useIn(0);
  return (
    <div
      style={{
        position: "absolute",
        left: 140,
        top: 90,
        opacity: p,
        transform: `translateY(${(1 - p) * 30}px)`,
      }}
    >
      <div
        style={{
          fontSize: 44,
          color: C.green,
          fontWeight: 700,
          letterSpacing: 4,
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          fontSize: 110,
          fontWeight: 800,
          lineHeight: 1.05,
          marginTop: 10,
        }}
      >
        {title}
      </div>
    </div>
  );
};

export const Caption: React.FC<{
  children: React.ReactNode;
  top: number;
  delay: number;
  size?: number;
  align?: "left" | "center";
}> = ({ children, top, delay, size = 56, align = "left" }) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        position: "absolute",
        left: 140,
        right: 140,
        top,
        fontSize: size,
        fontWeight: 600,
        color: C.text,
        textAlign: align,
        opacity: p,
        transform: `translateY(${(1 - p) * 24}px)`,
      }}
    >
      {children}
    </div>
  );
};
