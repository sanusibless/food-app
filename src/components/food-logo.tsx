import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export type FoodLogoProps = {
  /** Rendered width of the logo; height scales proportionally (aspect ratio ~2:1). */
  width?: number;
};

const BRAND_DARK = '#181C2E';
const BRAND_ORANGE = '#FF7622';
const SPEED_LINE_COLOR = '#FFB685';

/**
 * Vector wordmark for the "Food" brand logo:
 * dark navy rounded "F" and "d", two orange wheel-like "o"s topped by an orange
 * serving cloche with a loop handle and reflection highlight, plus subtle speed lines.
 */
export function FoodLogo({ width = 148 }: FoodLogoProps) {
  const height = Math.round(width * (86 / 168));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Food logo"
      style={{ width, height }}
    >
      <Svg width={width} height={height} viewBox="0 0 168 86" fill="none">
      {/* Serving cloche dome sitting centered above the two orange "o"s */}
      <G>
        {/* Loop handle at the top of the dome */}
        <Circle
          cx={83.5}
          cy={14.5}
          r={4.2}
          stroke={BRAND_ORANGE}
          strokeWidth={3.2}
          fill="none"
        />

        {/* Semi-elliptical dome lid */}
        <Path
          d="M59 39.5C59 25.5 69.7 16.5 83.5 16.5C97.3 16.5 108 25.5 108 39.5C108 40.3 107.3 41 106.5 41H60.5C59.7 41 59 40.3 59 39.5Z"
          fill={BRAND_ORANGE}
        />

        {/* Curved white reflection highlight on the upper-left of the dome */}
        <Path
          d="M66 34.5C67.2 28.4 71.3 23.8 76.9 21.8"
          stroke="#FFFFFF"
          strokeWidth={2.7}
          strokeLinecap="round"
        />
      </G>

      {/* Motion / speed lines beneath and to the left of each "o" */}
      <G fill={SPEED_LINE_COLOR}>
        {/* Left "o" speed dashes */}
        <Rect x={40} y={66.5} width={11} height={2.3} rx={1.15} />
        <Rect x={33} y={71.5} width={19} height={2.3} rx={1.15} />
        <Rect x={41} y={76.5} width={15} height={2.3} rx={1.15} />

        {/* Right "o" speed dashes */}
        <Rect x={77} y={66.5} width={11} height={2.3} rx={1.15} />
        <Rect x={72} y={71.5} width={17} height={2.3} rx={1.15} />
        <Rect x={79.5} y={76.5} width={14.5} height={2.3} rx={1.15} />
      </G>

      {/* Bold rounded "F" */}
      <G fill={BRAND_DARK}>
        {/* Vertical stem */}
        <Rect x={14} y={30} width={11} height={44.5} rx={5.5} />
        {/* Top bar */}
        <Rect x={14} y={30} width={31.5} height={10.2} rx={5.1} />
        {/* Middle bar */}
        <Rect x={14} y={48} width={27} height={9.6} rx={4.8} />
      </G>

      {/* First orange "o" */}
      <Circle
        cx={66}
        cy={58.5}
        r={10.8}
        stroke={BRAND_ORANGE}
        strokeWidth={10.2}
        fill="none"
      />

      {/* Second orange "o" */}
      <Circle
        cx={101}
        cy={58.5}
        r={10.8}
        stroke={BRAND_ORANGE}
        strokeWidth={10.2}
        fill="none"
      />

      {/* Bold rounded "d" */}
      <G>
        {/* Circular bowl matching the "o" geometry */}
        <Circle
          cx={136}
          cy={58.5}
          r={10.8}
          stroke={BRAND_DARK}
          strokeWidth={10.2}
          fill="none"
        />
        {/* Vertical ascender stem on the right */}
        <Rect x={141.2} y={30} width={10.8} height={44.5} rx={5.4} fill={BRAND_DARK} />
      </G>
    </Svg>
    </View>
  );
}
