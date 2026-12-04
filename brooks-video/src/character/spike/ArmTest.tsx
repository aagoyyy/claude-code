import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ProVecFigure} from '../../ProVec';
// top row: legacy rigid arm pieces; bottom row: continuous (smoothArms) arm, same poses
export const ArmTest: React.FC<{view?: any; list?: any[]}> = ({view = 'back', list}) => {
  const L = list ?? [{uB: -20, fB: -5}, {uB: -70, fB: -30}, {uB: -110, fB: -60}, {uB: -150, fB: -40}, {uB: -150, fB: -110}, {uB: -60, fB: -130}];
  return (
    <AbsoluteFill style={{background: '#7a1020'}}>
      <svg width={1920} height={1080}>
        {[false, true].map((sm, r) => L.map((P, i) => <ProVecFigure key={r + '_' + i} view={view} P={P} x={170 + i * 310} y={500 + r * 520} scale={1.15} smoothArms={sm} />))}
      </svg>
    </AbsoluteFill>
  );
};
