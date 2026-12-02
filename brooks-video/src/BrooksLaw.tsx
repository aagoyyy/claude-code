import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {continueRender, delayRender} from 'remotion';

import {FONT_B64} from './fontData';
const fontCss = `
@font-face{font-family:PFD;src:url(data:font/woff2;base64,${FONT_B64.playfair}) format('woff2');font-weight:400 900;}
@font-face{font-family:PFDI;src:url(data:font/woff2;base64,${FONT_B64.playfairi}) format('woff2');font-weight:400;font-style:italic;}
@font-face{font-family:INT3;src:url(data:font/woff2;base64,${FONT_B64.inter300}) format('woff2');font-weight:300;}
@font-face{font-family:INT6;src:url(data:font/woff2;base64,${FONT_B64.inter600}) format('woff2');font-weight:600;}
@font-face{font-family:JBM;src:url(data:font/woff2;base64,${FONT_B64.jbm700}) format('woff2');font-weight:700;}`;
const useFonts = () => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([
      document.fonts.load('400 30px PFD'), document.fonts.load('italic 400 30px PFDI'),
      document.fonts.load('300 30px INT3'), document.fonts.load('600 30px INT6'), document.fonts.load('700 30px JBM'),
    ]).catch(() => null).then(() => continueRender(handle));
  }, [handle]);
};
const serif = 'PFD, Georgia, serif';
const serifI = 'PFDI, Georgia, serif';
const sans = 'INT3, INT6, Helvetica, Arial, sans-serif';
const mono = 'JBM, monospace';

export const FPS = 30;
export const DURATION = 19;

const RED = '#ff1f3d';
const RED_D = '#7d0014';
const HOUR = 0.9;
const T0 = 1.0;
const PICKETS = 10;
const PW = 62;
const SP = 78;
const FENCE_H = 190;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const hourAt = (t: number) => clamp((t - T0) / HOUR, 0, 11);

// painted pickets (0..10) per scenario
const soloP = (h: number) => Math.min(PICKETS, h * 1.25);
const helpP = (h: number) => {
  if (h < 3) return h * 1.25;
  if (h < 6) return 3.75;
  if (h < 8) return 3.75 + (h - 6) * 0.9;
  return Math.min(PICKETS, 3.75 + 1.8 + (h - 8) * ((PICKETS - 5.55) / 3));
};

// ---------- Glass picket ----------
const Picket: React.FC<{x: number; fill: number; idx: number}> = ({x, fill, idx}) => {
  const path = `M0,${FENCE_H} L0,26 L${PW / 2},0 L${PW},26 L${PW},${FENCE_H} Z`;
  const fh = FENCE_H * fill;
  return (
    <g transform={`translate(${x},0)`}>
      <path d={path} fill="url(#glass)" stroke="url(#rim)" strokeWidth={1.6} />
      <path d={`M7,${FENCE_H - 6} L7,30 L${PW / 2},9`} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={1.2} />
      {fill > 0 && (
        <g>
          <clipPath id={`c${idx}-${Math.round(x)}`}>
            <rect x={-8} y={FENCE_H - fh} width={PW + 16} height={fh + 2} />
          </clipPath>
          <g clipPath={`url(#c${idx}-${Math.round(x)})`}>
            <path d={path} fill="url(#neon)" filter="url(#glow)" />
            <path d={path} fill="url(#neon)" />
            <path d={`M10,${FENCE_H} L10,30 L${PW / 2},12`} fill="none" stroke="rgba(255,220,225,0.5)" strokeWidth={1.4} />
          </g>
        </g>
      )}
    </g>
  );
};

const Fence: React.FC<{p: number}> = ({p}) => (
  <g>
    <rect x={-14} y={52} width={PICKETS * SP + 14} height={9} rx={4} fill="#0d0d10" stroke="rgba(255,31,61,0.25)" />
    <rect x={-14} y={132} width={PICKETS * SP + 14} height={9} rx={4} fill="#0d0d10" stroke="rgba(255,31,61,0.25)" />
    {Array.from({length: PICKETS}).map((_, i) => (
      <Picket key={i} x={i * SP} idx={i} fill={clamp(p - i, 0, 1)} />
    ))}
  </g>
);

// ---------- Figures ----------
const Figure: React.FC<{x: number; t: number; tone: 'main' | 'helper'; paint?: boolean; shake?: number; bob?: number; scale?: number}> = ({
  x, t, tone, paint, shake = 0, bob = 0, scale = 1,
}) => {
  const rim = tone === 'main' ? RED : 'rgba(235,235,240,0.85)';
  const sw = Math.sin(t * 9) * (paint ? 1 : 0);
  const jx = Math.sin(t * 46 + x) * shake;
  return (
    <g transform={`translate(${x + jx},${FENCE_H + 12 + bob}) scale(${scale})`} style={{filter: tone === 'main' ? 'drop-shadow(0 0 10px rgba(255,31,61,.55))' : 'drop-shadow(0 0 6px rgba(255,255,255,.18))'}}>
      <ellipse cx={0} cy={4} rx={30} ry={5} fill="rgba(0,0,0,0.6)" />
      <path d="M-17,0 C-19,-60 -15,-100 0,-104 C15,-100 19,-60 17,0 Z" fill="url(#glassBody)" stroke={rim} strokeWidth={1.8} />
      <circle cx={0} cy={-124} r={17} fill="url(#glassBody)" stroke={rim} strokeWidth={1.8} />
      <path d="M-9,-132 A11,11 0 0 1 4,-138" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M-10,-45 C-10,-70 -6,-95 -5,-98" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={5} />
      {/* arm + brush */}
      <g transform={`rotate(${paint ? -42 + sw * 16 : -8} 0 -92)`}>
        <line x1={0} y1={-92} x2={30} y2={-70} stroke={rim} strokeWidth={5} strokeLinecap="round" />
        <rect x={27} y={-82} width={9} height={22} rx={2} fill="#0b0b0e" stroke={rim} strokeWidth={1.2} />
        <rect x={27} y={-64} width={9} height={8} rx={1} fill={tone === 'main' ? RED : '#bbb'} />
      </g>
    </g>
  );
};

const Bubble: React.FC<{x: number; y: number; text: string; t: number; danger?: boolean}> = ({x, y, text, t, danger}) => (
  <g transform={`translate(${x},${y + Math.sin(t * 4 + x) * 3})`}>
    <text textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={26} fill={danger ? RED : '#f4f4f6'} style={{filter: danger ? 'drop-shadow(0 0 8px rgba(255,31,61,.9))' : undefined}}>
      {text}
    </text>
  </g>
);

// ---------- Panel ----------
const Panel: React.FC<{mode: 'solo' | 'team'; t: number; x: number}> = ({mode, t, x}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const h = hourAt(t);
  const p = mode === 'solo' ? soloP(h) : helpP(h);
  const doneH = mode === 'solo' ? 8 : 11;
  const doneT = T0 + HOUR * doneH;
  const done = t >= doneT;
  const badge = spring({frame: frame - Math.round(doneT * fps), fps, config: {damping: 14, stiffness: 140}});
  const mainX = 14 + Math.min(p, 9) * SP + PW / 2;
  const painting = !done && (mode === 'solo' || h < 3 || h >= 8 || (h >= 6 && h < 8));
  const training = mode === 'team' && h >= 3 && h < 6;
  const jam = mode === 'team' && h >= 6 && h < 9;
  const helpersIn = mode === 'team' && h >= 2.6;

  // helper placement
  const enter = clamp((h - 2.6) / 0.9, 0, 1);
  const spread = clamp((h - 9) / 1.4, 0, 1);
  const helperBase = [mainX + 90, mainX + 165, mainX + 240];
  const jamPos = [mainX + 34, mainX + 56, mainX + 80];
  const endPos = [5.6 * SP, 7.2 * SP, 8.6 * SP];
  const helperX = (i: number) => {
    const from = PICKETS * SP + 120;
    const stand = helperBase[i];
    const j = jamPos[i] + (jam ? 0 : 0);
    const a = interpolate(enter, [0, 1], [from, stand]);
    const toJam = clamp((h - 5.6) / 0.6, 0, 1);
    const base = interpolate(toJam, [0, 1], [a, j]);
    return interpolate(spread, [0, 1], [base, endPos[i]]);
  };
  const solo = mode === 'solo';
  const fenceTop = 130;
  return (
    <g transform={`translate(${x},0)`}>
      {/* card */}
      <rect x={0} y={0} width={880} height={560} rx={22} fill="url(#card)" stroke={done ? RED : 'rgba(255,31,61,0.28)'} strokeWidth={done ? 2 : 1.2} style={{filter: done ? 'drop-shadow(0 0 18px rgba(255,31,61,.45))' : undefined}} />
      <rect x={1} y={1} width={878} height={3} rx={2} fill="url(#topline)" opacity={0.7} />
      <text x={36} y={58} fontFamily={serifI} fontStyle="italic" fontSize={30} fill="rgba(255,255,255,0.78)">{solo ? 'tetap mengecat' : 'menambah 3 pembantu'}</text>
      <text x={846} y={58} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={30} fill={done ? '#fff' : RED} style={{filter: 'drop-shadow(0 0 10px rgba(255,31,61,.7))'}}>
        JAM {String(Math.min(doneH, Math.floor(h))).padStart(2, '0')}
      </text>
      <line x1={36} y1={80} x2={844} y2={80} stroke="rgba(255,255,255,0.08)" />
      <g transform={`translate(40,${fenceTop + 140})`}>
        {/* floor line */}
        <line x1={-20} y1={FENCE_H + 12} x2={820} y2={FENCE_H + 12} stroke="rgba(255,255,255,0.2)" />
      </g>
      <g transform={`translate(40,${fenceTop + 140})`}>
        {/* reflection */}
        <g transform={`translate(0,${FENCE_H * 2 + 24}) scale(1,-1)`} opacity={0.2} mask="url(#fade)">
          <Fence p={p} />
        </g>
        <Fence p={p} />
        {/* training clipboard */}
        {training && (
          <g transform={`translate(${mainX - 38},${FENCE_H - 200})`} opacity={clamp((h - 3) / 0.3, 0, 1)}>
            <rect x={0} y={0} width={44} height={56} rx={6} fill="#0b0b0e" stroke={RED} strokeWidth={1.6} />
            <rect x={9} y={22} width={10} height={26} fill={RED} />
            <rect x={25} y={12} width={10} height={36} fill="rgba(255,255,255,0.7)" />
            <path d="M52,40 L52,12 M46,20 L52,12 L58,20" stroke="#fff" strokeWidth={2.4} fill="none" />
          </g>
        )}
        {helpersIn && [0, 1, 2].map((i) => (
          <Figure key={i} x={helperX(i)} t={t + i * 0.3} tone="helper" paint={h >= 7 && !done} shake={jam ? 1.6 : 0} scale={0.93} />
        ))}
        <Figure x={mainX} t={t} tone="main" paint={painting} shake={jam ? 1.2 : 0} />
        {training && [0, 1, 2].map((i) => (
          <Bubble key={i} x={helperX(i)} y={FENCE_H - 150} text="?" t={t} />
        ))}
        {jam && [0, 1, 2].map((i) => (
          <Bubble key={i} x={helperX(i) - 4} y={FENCE_H - 156} text="!!" t={t} danger />
        ))}
      </g>
      {/* completion badge */}
      {done && (
        <g transform={`translate(440,${112}) scale(${badge})`} opacity={clamp(badge, 0, 1)}>
          <rect x={-190} y={-26} width={380} height={52} rx={26} fill="rgba(8,8,10,0.92)" stroke={RED} strokeWidth={1.6} style={{filter: 'drop-shadow(0 0 14px rgba(255,31,61,.6))'}} />
          <text x={0} y={9} textAnchor="middle" fontFamily={sans} fontWeight={600} fontSize={26} letterSpacing={2} fill="#fff">
            {solo ? '1 TUKANG · 8 JAM ✓' : '4 TUKANG · 11 JAM ✓'}
          </text>
        </g>
      )}
    </g>
  );
};

// ---------- Captions ----------
const Cap: React.FC<{from: number; to: number; t: number; children: React.ReactNode; size?: number}> = ({from, to, t, children, size = 50}) => {
  if (t < from - 0.05 || t > to + 0.05) return null;
  const a = interpolate(t, [from, from + 0.5, to - 0.4, to], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const y = interpolate(t, [from, from + 0.6], [18, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const b = interpolate(t, [from, from + 0.5], [10, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 862, textAlign: 'center', fontFamily: serif, fontSize: size, color: '#f5f5f7', opacity: a, transform: `translateY(${y}px)`, filter: `blur(${b}px)`, letterSpacing: 0.5, lineHeight: 1.25, textShadow: '0 4px 30px rgba(0,0,0,.8)'}}>
      {children}
    </div>
  );
};
const R = ({children}: {children: React.ReactNode}) => (
  <span style={{color: RED, textShadow: '0 0 22px rgba(255,31,61,.75)'}}>{children}</span>
);

// ---------- Particles ----------
const Particles: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    {Array.from({length: 46}).map((_, i) => {
      const sx = (i * 977) % 1920;
      const sy = (i * 541) % 1080;
      const sp = 6 + (i % 7) * 3;
      const y = (sy - t * sp + 1080 * 4) % 1080;
      const x = sx + Math.sin(t * 0.4 + i) * 20;
      const r = 1 + (i % 3) * 0.8;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: i % 4 ? 'rgba(255,31,61,.5)' : 'rgba(255,255,255,.35)', filter: 'blur(0.6px)', opacity: 0.35 + 0.3 * Math.sin(t * 1.3 + i)}} />;
    })}
  </AbsoluteFill>
);

export const BrooksLaw: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const finalIn = clamp((t - 12.0) / 0.8, 0, 1);
  const fadeOut = interpolate(t, [DURATION - 1.2, DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const intro = interpolate(t, [0, 0.9], [0, 1], {extrapolateRight: 'clamp'});
  const cam = interpolate(t, [0, DURATION], [1.0, 1.05]);
  const camX = interpolate(t, [0, 12], [-14, 14], {extrapolateRight: 'clamp'});
  const stageOpacity = interpolate(finalIn, [0, 1], [1, 0.22]);
  const stageBlur = finalIn * 7;
  const stageScale = interpolate(finalIn, [0, 1], [1, 0.94]);

  return (
    <AbsoluteFill style={{background: '#030304', opacity: fadeOut, overflow: 'hidden'}}>
      <style>{fontCss}</style>
      <Audio src={staticFile('audio.wav')} />
      {/* background */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 105%, rgba(255,20,50,0.34), rgba(120,0,20,0.08) 55%, transparent 75%), radial-gradient(ellipse 60% 40% at 50% -10%, rgba(255,255,255,0.07), transparent 70%)'}} />
      <AbsoluteFill style={{transform: `translateX(${camX * 0.4}px)`}}><Particles t={t} /></AbsoluteFill>

      {/* stage */}
      <AbsoluteFill style={{opacity: stageOpacity * intro, filter: `blur(${stageBlur}px)`, transform: `translateX(${camX}px) scale(${cam * stageScale})`}}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2a2a31" />
              <stop offset="0.45" stopColor="#0c0c0f" />
              <stop offset="1" stopColor="#050506" />
            </linearGradient>
            <linearGradient id="glassBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#34343c" />
              <stop offset="0.5" stopColor="#0a0a0d" />
              <stop offset="1" stopColor="#030304" />
            </linearGradient>
            <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="rgba(255,255,255,0.45)" />
              <stop offset="0.5" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="1" stopColor="rgba(255,31,61,0.5)" />
            </linearGradient>
            <linearGradient id="neon" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ff5a70" />
              <stop offset="0.5" stopColor={RED} />
              <stop offset="1" stopColor={RED_D} />
            </linearGradient>
            <linearGradient id="card" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgba(255,255,255,0.055)" />
              <stop offset="1" stopColor="rgba(255,255,255,0.01)" />
            </linearGradient>
            <linearGradient id="topline" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="transparent" />
              <stop offset="0.5" stopColor={RED} />
              <stop offset="1" stopColor="transparent" />
            </linearGradient>
            <linearGradient id="fadeG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.6" stopColor="#000" />
            </linearGradient>
            <mask id="fade"><rect x={-50} y={-20} width={1000} height={FENCE_H + 40} fill="url(#fadeG)" /></mask>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="9" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="b" /></feMerge>
            </filter>
          </defs>
          <g transform="translate(0,175)">
            <Panel mode="solo" t={t} x={60} />
            <Panel mode="team" t={t} x={980} />
          </g>
        </svg>
        {/* title */}
        <div style={{position: 'absolute', top: 58, left: 0, right: 0, textAlign: 'center'}}>
          <div style={{fontFamily: sans, fontWeight: 300, fontSize: 26, letterSpacing: 14, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase'}}>Cara kerja <span style={{color: RED, fontWeight: 600, textShadow: '0 0 18px rgba(255,31,61,.8)'}}>Hukum Brooks</span></div>
          <div style={{margin: '16px auto 0', width: interpolate(intro, [0, 1], [0, 260]), height: 2, background: `linear-gradient(90deg, transparent, ${RED}, transparent)`}} />
        </div>
      </AbsoluteFill>

      {/* captions */}
      <div style={{opacity: stageOpacity > 0.9 ? 1 : 1 - finalIn}}>
        <Cap from={0.8} to={3.4} t={t}>Pagar yang sama. <R>Sama-sama telat.</R></Cap>
        <Cap from={3.4} to={6.4} t={t}>Yang satu menambah 3 tukang cat…<br />jadi dia <R>berhenti untuk melatih</R> mereka.</Cap>
        <Cap from={6.4} to={9.2} t={t}>Lalu mereka <R>saling menghalangi.</R></Cap>
        <Cap from={9.2} to={12.2} t={t}>Tukang cat yang bekerja sendirian <R>selesai duluan.</R></Cap>
      </div>

      {/* final statement */}
      {t > 11.9 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
          {(() => {
            const a = interpolate(t, [12.2, 12.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            const y = interpolate(t, [12.2, 13.1], [30, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
            const b = interpolate(t, [12.2, 12.9], [14, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            const a2 = interpolate(t, [13.2, 13.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            const y2 = interpolate(t, [13.2, 14.1], [30, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
            const b2 = interpolate(t, [13.2, 13.9], [14, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            const src = interpolate(t, [15.2, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <div>
                <div style={{fontFamily: serif, fontSize: 92, color: '#f5f5f7', opacity: a, transform: `translateY(${y}px)`, filter: `blur(${b}px)`, lineHeight: 1.15}}>
                  Menambah orang ke proyek yang telat
                </div>
                <div style={{fontFamily: serif, fontWeight: 600, fontSize: 112, color: RED, opacity: a2, transform: `translateY(${y2}px)`, filter: `blur(${b2}px)`, lineHeight: 1.2, textShadow: '0 0 40px rgba(255,31,61,.8), 0 0 90px rgba(255,31,61,.4)', marginTop: 8}}>
                  bikin proyeknya makin telat.
                </div>
                <div style={{margin: '46px auto 0', width: 180 * a2, height: 2, background: `linear-gradient(90deg, transparent, ${RED}, transparent)`}} />
                <div style={{marginTop: 26, fontFamily: sans, fontWeight: 300, fontSize: 24, letterSpacing: 6, color: 'rgba(255,255,255,0.55)', opacity: src, textTransform: 'uppercase'}}>
                  Fred Brooks · The Mythical Man-Month (1975)
                </div>
              </div>
            );
          })()}
        </AbsoluteFill>
      )}
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.75) 100%)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
