import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ProVecFigure} from '../../ProVec';
export const ArmTest: React.FC<{view?: any; list?: any[]}> = ({view = 'back', list}) => {
  const L = list ?? [{uB: -20, fB: -5}, {uB: -70, fB: -30}, {uB: -110, fB: -60}, {uB: -150, fB: -40}, {uB: -150, fB: -110}, {uB: -90, fB: -120}];
  return (
    <AbsoluteFill style={{background: '#7a1020'}}>
      <svg width={1920} height={1080}>
        {L.map((P, i) => <ProVecFigure key={i} view={view} P={P} x={170 + i * 310} y={900} scale={1.9} />)}
      </svg>
    </AbsoluteFill>
  );
};
