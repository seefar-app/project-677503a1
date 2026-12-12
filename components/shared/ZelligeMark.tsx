import React from 'react';
import Svg, { Path, Rect, G } from 'react-native-svg';

interface Props {
  size?: number;
  color: string;
  grout?: string;
  filled?: boolean;
  strokeWidth?: number;
}

// Eight-point star interlocked with a cross inside a square tile, drawn as parallel strokes.
export function ZelligeMark({ size = 40, color, grout, filled = false, strokeWidth = 1.4 }: Props) {
  const c = 20;
  const star =
    'M20 3 L24 12 L33 7 L28 16 L37 20 L28 24 L33 33 L24 28 L20 37 L16 28 L7 33 L12 24 L3 20 L12 16 L7 7 L16 12 Z';
  const cross = 'M20 8 V32 M8 20 H32';
  const diag = 'M11 11 L29 29 M29 11 L11 29';
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x={0.5} y={0.5} width={39} height={39} rx={3} fill="none" stroke={grout ?? color} strokeWidth={0.8} opacity={0.5} />
      <Path d={star} fill={filled ? color : 'none'} fillOpacity={filled ? 0.9 : 0} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
      <G opacity={filled ? 0.55 : 1}>
        <Path d={cross} stroke={filled ? '#ffffff' : color} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" />
        <Path d={diag} stroke={filled ? '#ffffff' : color} strokeWidth={strokeWidth * 0.55} strokeLinecap="round" opacity={0.7} />
      </G>
    </Svg>
  );
}