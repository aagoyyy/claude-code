import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {fontCss, useFonts, serif, serifI, sans, mono, GRAIN} from './BrooksLaw';
import {Puppet, base, walk, paintUp, teach, confused, proud, P3} from './Puppet25D';

const Bg: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 40%, #3a0710 0%, #1c0408 55%, #0b0204 100%)'}}>
    <svg width={1920} height={1080} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="fl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ff1f3d" stopOpacity="0" /><stop offset="1" stopColor="#ff1f3d" stopOpacity="0.12" /></linearGradient>
      </defs>
      {Array.from({length: 25}, (_, i) => <line key={i} x1={i * 80} y1={0} x2={i * 80} y2={1080} stroke="#ff1f3d" strokeOpacity={0.035} />)}
      {Array.from({length: 14}, (_, i) => <line key={'h' + i} x1={0} y1={i * 80} x2={1920} y2={i * 80} stroke="#ff1f3d" strokeOpacity={0.035} />)}
    </svg>
  </AbsoluteFill>
);

const Label: React.FC<{x: number; y: number; t: string; sub?: string}> = ({x, y, t, sub}) => (
  <div style={{position: 'absolute', left: x - 150, top: y, width: 300, textAlign: 'center'}}>
    <div style={{fontFamily: mono, fontSize: 17, letterSpacing: 4, color: '#ff4a62'}}>{t}</div>
    {sub && <div style={{fontFamily: sans, fontWeight: 300, fontSize: 15, color: '#d8c9cd', marginTop: 4}}>{sub}</div>}
  </div>
);

export const CharacterSheet: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const turn: [string, number][] = [['FRONT', 0], ['3/4 FRONT', 45], ['SIDE', 90], ['3/4 BACK', 135], ['BACK', 180]];
  const acts: [string, string, P3][] = [
    ['WALK', '3/4 · contact pose', walk(55, 1.25)],
    ['PAINT', 'side · upstroke', paintUp(82)],
    ['TEACH', '3/4 · pointing', teach(62)],
    ['CONFUSED', 'front 3/4 · head scratch', confused(-28)],
    ['PROUD', '3/4 · hands on hips', proud(24)],
  ];
  const xs = [260, 610, 960, 1310, 1660];
  return (
    <AbsoluteFill>
      <style>{fontCss}</style>
      <Bg />
      <div style={{position: 'absolute', left: 90, top: 46, fontFamily: serif, fontSize: 46, color: '#fff'}}>
        The Painter <span style={{fontFamily: serifI, color: '#ff1f3d'}}>— 2.5D character study</span>
      </div>
      <div style={{position: 'absolute', right: 90, top: 64, fontFamily: mono, fontSize: 15, letterSpacing: 3, color: '#c9a9b0'}}>
        3D SKELETON · FLAT 2D SHAPES · ANY ANGLE
      </div>
      <div style={{position: 'absolute', left: 90, top: 124, width: 1740, height: 1, background: 'linear-gradient(90deg,#ff1f3d,rgba(255,31,61,0))'}} />
      <div style={{position: 'absolute', left: 90, top: 140, fontFamily: mono, fontSize: 14, letterSpacing: 4, color: '#8d6a72'}}>01 — TURNAROUND</div>
      <div style={{position: 'absolute', left: 90, top: 590, fontFamily: mono, fontSize: 14, letterSpacing: 4, color: '#8d6a72'}}>02 — ACTING POSES</div>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {turn.map(([, yaw], i) => <Puppet key={i} id={`t${i}`} P={base(yaw)} x={xs[i]} y={505} scale={1.42} />)}
        {acts.map(([, , P], i) => <Puppet key={i} id={`a${i}`} P={P} x={xs[i]} y={960} scale={1.42} />)}
      </svg>
      {turn.map(([t, yaw], i) => <Label key={i} x={xs[i]} y={530} t={t} sub={`${yaw}°`} />)}
      {acts.map(([t, s], i) => <Label key={i} x={xs[i]} y={985} t={t} sub={s} />)}
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.06, mixBlendMode: 'overlay'}} />
      <span style={{display: 'none'}}>{frame}</span>
    </AbsoluteFill>
  );
};

// turntable preview: walks in place while the camera orbits 360°
export const Turntable: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / 30;
  const yaw = (t / 6) * 360;
  const phi = t * Math.PI * 2 * 0.95;
  return (
    <AbsoluteFill>
      <style>{fontCss}</style>
      <Bg />
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <Puppet id="tt" P={walk(yaw, phi)} x={960} y={850} scale={2.6} />
      </svg>
      <div style={{position: 'absolute', left: 90, top: 60, fontFamily: mono, fontSize: 18, letterSpacing: 4, color: '#ff4a62'}}>
        TURNTABLE · {String(Math.round(yaw % 360)).padStart(3, '0')}°
      </div>
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.06, mixBlendMode: 'overlay'}} />
    </AbsoluteFill>
  );
};
