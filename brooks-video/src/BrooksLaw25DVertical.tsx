import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, Bokeh, Cap, FENCE_H, GRAIN, Particles, RED, RED_D, Words, clamp, easeIO, easeOut, fontCss, mono, sans, useFonts} from './BrooksLaw';
import {DURATION, FPS, FS, Panel, TM} from './BrooksLaw25D';

// Instagram safe zone (Reels/Stories): keep everything inside y 250..1550 (top UI ~250 px, caption/buttons ~370 px at the bottom)
// and x 60..960 (action buttons on the right). Title, both panels and captions are laid out inside that box.
// 9:16 (1080x1920) version of the stickman video. Same scene, same timeline, same animation: the two panels are stacked
// (alone on top, helpers below) instead of side by side, and the captions / final statement are re-laid out for the tall frame.
export const BrooksLaw25DVertical: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const finalIn = easeIO(clamp((t - 12.6 - FS) / 1.0, 0, 1));
  const fadeOut = interpolate(t, [DURATION - 1.3, DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const intro = easeOut(t / 1.2);
  const cam = interpolate(t, [0, DURATION], [1.0, 1.04]);
  const camX = interpolate(t, [0, 12.6 + FS], [-8, 8], {extrapolateRight: 'clamp'});
  const stageOpacity = interpolate(finalIn, [0, 1], [1, 0.18]);
  const stageScale = interpolate(finalIn, [0, 1], [1, 0.93]);
  const PS = 0.92;                                  // panel scale: 880 * 0.92 = 810 px wide, x 135..945 (inside the safe zone)
  const Y1 = 345, GAP = 45, Y2 = Y1 + 500 * PS + GAP;
  const capShift = 570;                             // Cap sits at top:790 in the 16:9 layout -> 1360..1520, above the bottom UI
  return (
    <AbsoluteFill style={{background: '#0a0406', opacity: fadeOut, overflow: 'hidden'}}>
      <style>{fontCss}</style>
      <Audio src={staticFile('audio-slow.wav')} />
      <Background t={t} />
      <AbsoluteFill style={{transform: `translateX(${camX * 0.4}px)`}}><Particles t={t} /></AbsoluteFill>
      <AbsoluteFill style={{perspective: 2400}}>
        <AbsoluteFill style={{opacity: stageOpacity, filter: `blur(${finalIn * 8}px)`, transformStyle: 'preserve-3d', transform: `translateX(${camX}px) rotateY(${Math.sin(t * 0.3) * 1.4}deg) rotateX(${Math.cos(t * 0.25) * 0.5}deg) scale(${cam * stageScale})`}}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#34343c" />
            <stop offset="0.45" stopColor="#101014" />
            <stop offset="1" stopColor="#060607" />
          </linearGradient>
          <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="rgba(255,255,255,0.5)" />
            <stop offset="0.5" stopColor="rgba(255,255,255,0.1)" />
            <stop offset="1" stopColor="rgba(255,31,61,0.55)" />
          </linearGradient>
          <linearGradient id="neon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff5a70" />
            <stop offset="0.5" stopColor={RED} />
            <stop offset="1" stopColor={RED_D} />
          </linearGradient>
          <linearGradient id="card" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(255,255,255,0.16)" />
            <stop offset="1" stopColor="rgba(255,255,255,0.04)" />
          </linearGradient>
          <linearGradient id="cardR" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(150,0,25,0.42)" />
            <stop offset="1" stopColor="rgba(40,0,8,0.55)" />
          </linearGradient>
          <linearGradient id="neonDk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c9152f" />
            <stop offset="0.6" stopColor="#8e0b1f" />
            <stop offset="1" stopColor="#3d0009" />
          </linearGradient>
          <radialGradient id="spot" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="1" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
          <pattern id="scan" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="2" fill="rgba(0,0,0,0.9)" /></pattern>
          <pattern id="haz" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="14" height="28" fill="#ff1f3d" /><rect x="14" width="14" height="28" fill="#120406" />
          </pattern>
          <filter id="glowSm" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" /></filter>
          <linearGradient id="topline" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="transparent" />
            <stop offset="0.5" stopColor={RED} />
            <stop offset="1" stopColor="transparent" />
          </linearGradient>
          <linearGradient id="fadeG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" />
            <stop offset="0.25" stopColor="#000" />
            <stop offset="0.9" stopColor="#fff" />
          </linearGradient>
          <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="rgba(255,255,255,0)" />
            <stop offset="0.5" stopColor="rgba(255,255,255,0.10)" />
            <stop offset="1" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <mask id="fade"><rect x={-60} y={-60} width={1000} height={FENCE_H + 120} fill="url(#fadeG)" /></mask>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="9" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="b" /></feMerge>
          </filter>
        </defs>
            <g transform={`translate(${(1080 - 880 * PS) / 2},${Y1}) scale(${PS})`}>
              <Panel solo t={t} x={0} delay={0.2} />
            </g>
            <g transform={`translate(${(1080 - 880 * PS) / 2},${Y2}) scale(${PS})`}>
              <Panel solo={false} t={t} x={0} delay={0.45} />
            </g>
          </svg>
          <div style={{position: 'absolute', top: 268, left: 0, right: 0, textAlign: 'center', opacity: intro}}>
            <div style={{fontFamily: sans, fontWeight: 300, fontSize: 30, letterSpacing: interpolate(intro, [0, 1], [30, 12]), color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', filter: `blur(${(1 - intro) * 8}px)`}}>
              How <span style={{color: RED, fontWeight: 600, textShadow: '0 0 18px rgba(255,31,61,.8)'}}>Brooks's Law</span> works
            </div>
            <div style={{margin: '18px auto 0', width: interpolate(intro, [0, 1], [0, 300]), height: 2, background: `linear-gradient(90deg, transparent, ${RED}, transparent)`}} />
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Bokeh t={t} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${capShift}px)`}}>
        <Cap from={0.9} to={TM(3.4)} t={t} lines={[[{t: 'Same fence.'}], [{t: 'Both behind schedule.', r: true}]]} />
        <Cap from={TM(3.4)} to={TM(6.4)} t={t} lines={[[{t: 'One gets 3 extra painters…'}], [{t: 'so he'}, {t: 'stops to train them.', r: true}]]} />
        <Cap from={TM(6.4)} to={TM(9.2)} t={t} lines={[[{t: 'Then they get in'}], [{t: "each other's way.", r: true}]]} />
        <Cap from={TM(9.2)} to={12.8 + FS} t={t} lines={[[{t: 'The painter working alone'}], [{t: 'finishes first.', r: true}]]} />
      </div>
      {t > 12.5 + FS && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
          <div>
            <Words text="Adding people" start={12.9 + FS} t={t} size={96} />
            <Words text="to a late project" start={13.3 + FS} t={t} size={96} />
            <div style={{height: 22}} />
            <Words text="makes it later." start={14.2 + FS} t={t} size={116} color={RED} glow weight={600} gap={0.16} />
            <div style={{margin: '54px auto 0', width: 200 * easeOut((t - 15 - FS) / 1.0), height: 2, background: `linear-gradient(90deg, transparent, ${RED}, transparent)`}} />
            <div style={{marginTop: 30, fontFamily: sans, fontWeight: 300, fontSize: 26, letterSpacing: 5, color: 'rgba(255,255,255,0.65)', opacity: easeOut((t - 16 - FS) / 0.9), transform: `translateY(${(1 - easeOut((t - 16 - FS) / 0.9)) * 12}px)`, textTransform: 'uppercase'}}>
              Fred Brooks<br />The Mythical Man-Month (1975)
            </div>
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.09, mixBlendMode: 'overlay', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
