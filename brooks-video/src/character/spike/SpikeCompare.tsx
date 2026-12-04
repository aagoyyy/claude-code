// Phase 0 comparison compositions: A (existing per-view artwork, ProVec) vs B (3D skeleton -> flat vector), head + torso only.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {fontCss, useFonts, sans, mono, GRAIN} from '../../BrooksLaw';
import {ProVecFigure} from '../../ProVec';
import {viewBlend} from '../../ProRig';
import {easeInOut, clamp} from '../../ProMotion';
import {BustB} from './bustB';

const CROP = 215; // sheet y where both busts are cut (just below the belt)

// A: the existing vector figure at rest, cut at the same line; yaw uses the existing crossfade (viewBlend)
export const BustA: React.FC<{yaw: number; x: number; yBottom: number; scale: number; id: string}> = ({yaw, x, yBottom, scale, id}) => {
  const vb = viewBlend(yaw);
  const y0 = yBottom + (398 - CROP) * scale;
  const sq = 1 - 0.05 * Math.sin(Math.PI * vb.w);
  const fig = (view: any, flip: boolean, op: number, k: string) => (
    <g key={k} opacity={op}><ProVecFigure view={view} P={{}} x={x} y={y0} scale={scale} flip={flip} /></g>
  );
  return (
    <g>
      <clipPath id={id}><rect x={x - 136 * scale} y={yBottom - 298 * scale} width={272 * scale} height={298 * scale} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${x} 0) scale(${sq} 1) translate(${-x} 0)`}>
          {fig(vb.a, vb.flipA, 1 - clamp(2 * vb.w - 1), 'a')}
          {vb.b && fig(vb.b, vb.flipB, clamp(2 * vb.w), 'b')}
        </g>
      </g>
    </g>
  );
};

const Bg: React.FC = () => (
  <>
    <style>{fontCss}</style>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 80% at 50% 35%, #2c0710 0%, #1a0409 55%, #0c0205 100%)'}} />
  </>
);
const Tag: React.FC<{x: number; y: number; t: string; sub?: string}> = ({x, y, t, sub}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: sans, color: '#fff'}}>
    <div style={{fontSize: 26, fontWeight: 600}}>{t}</div>
    {sub && <div style={{fontSize: 17, fontWeight: 300, color: '#cdb9bd', marginTop: 2}}>{sub}</div>}
  </div>
);

// five fixed views, A on top, B below
export const SpikeViews: React.FC = () => {
  useFonts();
  const yaws = [0, 45, 90, 135, 180], names = ['Front 0°', '3/4 Front 45°', 'Side 90°', '3/4 Back 135°', 'Back 180°'];
  const S = 2.35, cx = (i: number) => 250 + i * 355;
  return (
    <AbsoluteFill>
      <Bg />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <line x1={40} y1={540} x2={1880} y2={540} stroke="#ff1f3d" strokeOpacity={0.25} />
        {yaws.map((y, i) => (
          <g key={i}>
            <BustA yaw={y} x={cx(i)} yBottom={505} scale={S} id={`ca${i}`} />
            <BustB yaw={y} x={cx(i)} yBottom={1000} scale={S} />
          </g>
        ))}
      </svg>
      <Tag x={30} y={14} t="A · per-view artwork (current ProVec)" />
      <Tag x={30} y={548} t="B · 3D skeleton → flat 2D vector (prototype)" />
      {yaws.map((_, i) => <div key={i} style={{position: 'absolute', left: cx(i) - 90, width: 180, textAlign: 'center', top: 508, fontFamily: sans, fontSize: 18, color: '#cdb9bd'}}>{names[i]}</div>)}
    </AbsoluteFill>
  );
};

// continuous 360 turn, A | B, identical eased yaw (stands still: this isolates rotation)
export const SpikeTurntable: React.FC = () => {
  useFonts();
  const f = useCurrentFrame(), {durationInFrames: T} = useVideoConfig();
  const yaw = 360 * easeInOut(clamp((f - 12) / (T - 24)));
  return (
    <AbsoluteFill>
      <Bg />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <BustA yaw={yaw} x={500} yBottom={900} scale={4.4} id="tta" />
        <BustB yaw={yaw} x={1420} yBottom={900} scale={4.4} />
      </svg>
      <Tag x={60} y={40} t="A · per-view artwork + crossfade" sub="existing ProVec / viewBlend" />
      <Tag x={980} y={40} t="B · 3D skeleton → flat vector" sub="one continuous model, no image swap" />
      <div style={{position: 'absolute', left: 60, bottom: 40, fontFamily: mono, fontSize: 20, letterSpacing: 4, color: '#ff4a62'}}>YAW {String(Math.round(yaw % 360)).padStart(3, '0')}°</div>
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.05, mixBlendMode: 'overlay'}} />
    </AbsoluteFill>
  );
};

// uniform-speed sweep (0.5 deg / frame): the constant yaw speed makes any pop show up as a spike in the frame-to-frame difference
export const SpikeSweep: React.FC = () => {
  const f = useCurrentFrame();
  const yaw = f * 0.5;
  return (
    <AbsoluteFill style={{background: '#1a0409'}}>
      <svg width={960} height={540} style={{position: 'absolute'}}>
        <BustA yaw={yaw} x={240} yBottom={500} scale={2.5} id="swa" />
        <BustB yaw={yaw} x={720} yBottom={500} scale={2.5} />
      </svg>
    </AbsoluteFill>
  );
};

// refinement tool: head+shoulders crop, row 1 = A, row 2 = B, row 3 = B at 55% over A (silhouette / proportion check)
export const SpikeOverlay: React.FC<{bg?: string}> = ({bg = '#1a0409'}) => {
  const yaws = [0, 45, 90, 135, 180], S = 2.6, RH = 340, TOP = 52; // sheet y shown from TOP
  const cx = (i: number) => 192 + i * 384;
  const y215 = (r: number) => r * RH + (215 - TOP) * S;
  return (
    <AbsoluteFill style={{background: bg}}>
      <svg width={1920} height={RH * 3} style={{position: 'absolute'}}>
        {[0, 1, 2].map((r) => (
          <svg key={r} x={0} y={r * RH} width={1920} height={RH} viewBox={`0 ${r * RH} 1920 ${RH}`}>
            {yaws.map((y, i) => (
              <g key={i}>
                {r !== 1 && <BustA yaw={y} x={cx(i)} yBottom={y215(r)} scale={S} id={`ov${r}${i}`} />}
                {r !== 0 && <g opacity={r === 2 ? 0.55 : 1}><BustB yaw={y} x={cx(i)} yBottom={y215(r)} scale={S} /></g>}
              </g>
            ))}
          </svg>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// B only, uniform 0.5 deg / frame at 30 fps (24 s = one full turn): used for the refined-B continuity measurements
export const SpikeSweepB: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#1a0409'}}>
      <svg width={960} height={540} style={{position: 'absolute'}}>
        <BustB yaw={f * 0.5} x={480} yBottom={500} scale={2.5} />
      </svg>
    </AbsoluteFill>
  );
};

// refinement tool: head only, large. Row 1 = A, row 2 = B; columns = yaw list (default front, 3/4, side)
export const SpikeHeadZoom: React.FC<{yaws?: number[]; bg?: string}> = ({yaws = [0, 45, 90], bg = '#1a0409'}) => {
  const S = 6.3, TOP = 52, RH = 540, CW = 1920 / yaws.length;
  const y215 = (r: number) => r * RH + (215 - TOP) * S;
  return (
    <AbsoluteFill style={{background: bg}}>
      <svg width={1920} height={RH * 2} style={{position: 'absolute'}}>
        {[0, 1].map((r) => (
          <svg key={r} x={0} y={r * RH} width={1920} height={RH} viewBox={`0 ${r * RH} 1920 ${RH}`}>
            {yaws.map((y, i) => (
              <g key={i}>
                {r === 0 ? <BustA yaw={y} x={CW * (i + 0.5)} yBottom={y215(r)} scale={S} id={`hz${i}`} /> : <BustB yaw={y} x={CW * (i + 0.5)} yBottom={y215(r)} scale={S} />}
              </g>
            ))}
          </svg>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
