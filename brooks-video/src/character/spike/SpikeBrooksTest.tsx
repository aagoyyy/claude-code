// Phase 0 in-context test: B bust used as an on-screen host inside the Brooks's-law visual language
// (same palette, fonts, captions, glass card as BrooksLaw25D). Additive only - the legacy video is untouched.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {fontCss, useFonts, sans, mono, serif, RED, GRAIN} from '../../BrooksLaw';
import {easeInOut, clamp} from '../../ProMotion';
import {BustB} from './bustB';

const FPSX = 30;
// yaw keyframes (deg): front -> 3/4 toward the caption -> front -> side glance -> 3/4 back-ish turn-away -> full spin -> front
const KEYS: [number, number][] = [[0, 0], [1.2, 0], [2.6, 38], [4.4, 38], [5.8, 0], [7.0, 0], [8.4, 90], [9.4, 90], [11.0, 360], [12.0, 360]];
const yawAt = (t: number) => {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [t0, y0] = KEYS[i], [t1, y1] = KEYS[i + 1];
    if (t >= t0 && t <= t1) return y0 + (y1 - y0) * easeInOut(clamp((t - t0) / (t1 - t0)));
  }
  return KEYS[KEYS.length - 1][1];
};
const CAPS: [number, number, string, string][] = [
  [0.6, 3.2, 'Same fence.', 'Both behind schedule.'],
  [3.2, 6.0, 'One gets 3 extra painters…', 'so he stops to train them.'],
  [6.0, 9.0, 'Then they get in', "each other's way."],
  [9.0, 12.0, 'Adding people to a late project', 'makes it later.'],
];

export const SpikeBrooksTest: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(), t = f / FPSX;
  const yaw = yawAt(t);
  const intro = easeInOut(clamp(t / 1.0));
  const bob = Math.sin(t * 2.1) * 2.0; // idle breathing offset, deterministic
  const cap = CAPS.find(([a, b]) => t >= a && t < b);
  const ci = cap ? easeInOut(clamp((t - cap[0]) / 0.5)) : 0;
  return (
    <AbsoluteFill style={{background: '#0a0406', overflow: 'hidden'}}>
      <style>{fontCss}</style>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 80% at 50% 35%, #2c0710 0%, #1a0409 55%, #0c0205 100%)'}} />
      <div style={{position: 'absolute', top: 58, left: 0, right: 0, textAlign: 'center', opacity: intro}}>
        <div style={{fontFamily: sans, fontWeight: 300, fontSize: 26, letterSpacing: 14, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase'}}>
          How <span style={{color: RED, fontWeight: 600, textShadow: '0 0 18px rgba(255,31,61,.8)'}}>Brooks's Law</span> works
        </div>
        <div style={{margin: '16px auto 0', width: 280, height: 2, background: `linear-gradient(90deg, transparent, ${RED}, transparent)`}} />
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: intro}}>
        <defs>
          <linearGradient id="glassT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#34343c" /><stop offset="0.45" stopColor="#101014" /><stop offset="1" stopColor="#060607" /></linearGradient>
          <radialGradient id="spotT" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="rgba(255,60,80,0.35)" /><stop offset="1" stopColor="rgba(255,60,80,0)" /></radialGradient>
        </defs>
        <clipPath id="cardClip"><rect x={560} y={150} width={800} height={650} rx={26} /></clipPath>
        <rect x={560} y={150} width={800} height={650} rx={26} fill="url(#glassT)" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
        <ellipse cx={960} cy={780} rx={330} ry={34} fill="url(#spotT)" />
        <g clipPath="url(#cardClip)"><BustB yaw={yaw} x={960} yBottom={800 + 40 + bob} scale={3.6} /></g>
        <text x={600} y={200} fontFamily={serif} fontStyle="italic" fontSize={32} fill="rgba(255,255,255,0.7)">the professional</text>
        <text x={1320} y={200} textAnchor="end" fontFamily={mono} fontWeight={700} fontSize={26} fill="#fff">YAW {String(Math.round(((yaw % 360) + 360) % 360)).padStart(3, '0')}°</text>
      </svg>
      {cap && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 830, textAlign: 'center', fontFamily: serif, fontSize: 64, color: '#fff', opacity: ci, transform: `translateY(${(1 - ci) * 14}px)`}}>
          {cap[2]} <span style={{color: RED}}>{cap[3]}</span>
        </div>
      )}
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.09, mixBlendMode: 'overlay', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
