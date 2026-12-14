import React, { useMemo } from 'react';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

export type SunburstVariant = 'top-left' | 'bottom-right';

export type SunburstDecorationProps = {
  variant: SunburstVariant;
  /** Reference screen width used to scale the radial rays proportionally. */
  screenWidth: number;
};

const DEG_TO_RAD = Math.PI / 180;

/**
 * Generates an SVG path string containing tapered radial rays arranged around (cx, cy)
 * between startAngleDeg and endAngleDeg (in standard SVG degrees, where 0 is +x and 90 is +y).
 */
function buildSunburstPath({
  cx,
  cy,
  innerRadius,
  outerRadius,
  totalRays,
  startAngleDeg,
  endAngleDeg,
  innerHalfSpreadDeg,
  outerHalfSpreadDeg,
}: {
  cx: number;
  cy: number;
  innerRadius: number;
  outerRadius: number;
  totalRays: number;
  startAngleDeg: number;
  endAngleDeg: number;
  innerHalfSpreadDeg: number;
  outerHalfSpreadDeg: number;
}): string {
  const step = 360 / totalRays;
  const segments: string[] = [];

  for (let i = 0; i < totalRays; i++) {
    const angle = i * step;
    if (angle < startAngleDeg - step || angle > endAngleDeg + step) {
      continue;
    }

    const aInner1 = (angle - innerHalfSpreadDeg) * DEG_TO_RAD;
    const aInner2 = (angle + innerHalfSpreadDeg) * DEG_TO_RAD;
    const aOuter1 = (angle - outerHalfSpreadDeg) * DEG_TO_RAD;
    const aOuter2 = (angle + outerHalfSpreadDeg) * DEG_TO_RAD;

    const ix1 = cx + innerRadius * Math.cos(aInner1);
    const iy1 = cy + innerRadius * Math.sin(aInner1);
    const ox1 = cx + outerRadius * Math.cos(aOuter1);
    const oy1 = cy + outerRadius * Math.sin(aOuter1);
    const ox2 = cx + outerRadius * Math.cos(aOuter2);
    const oy2 = cy + outerRadius * Math.sin(aOuter2);
    const ix2 = cx + innerRadius * Math.cos(aInner2);
    const iy2 = cy + innerRadius * Math.sin(aInner2);

    segments.push(
      `M${ix1.toFixed(2)} ${iy1.toFixed(2)}L${ox1.toFixed(2)} ${oy1.toFixed(2)}L${ox2.toFixed(2)} ${oy2.toFixed(2)}L${ix2.toFixed(2)} ${iy2.toFixed(2)}Z`,
    );
  }

  return segments.join(' ');
}

/**
 * Corner radial sunburst decoration used on the splash screen.
 * - `top-left`: subtle light-gray rays peeking down from the top-left edge.
 * - `bottom-right`: bold orange-to-peach gradient rays radiating from the bottom-right corner.
 */
export function SunburstDecoration({ variant, screenWidth }: SunburstDecorationProps) {
  const isTopLeft = variant === 'top-left';

  const geometry = useMemo(() => {
    if (isTopLeft) {
      const width = Math.round(screenWidth * 0.52);
      const height = Math.round(screenWidth * 0.3);
      const cx = screenWidth * 0.13;
      const cy = -screenWidth * 0.08;
      const outerRadius = screenWidth * 0.35;
      const innerRadius = screenWidth * 0.04;

      const d = buildSunburstPath({
        cx,
        cy,
        innerRadius,
        outerRadius,
        totalRays: 56,
        startAngleDeg: 0,
        endAngleDeg: 185,
        innerHalfSpreadDeg: 1.4,
        outerHalfSpreadDeg: 1.85,
      });

      return { width, height, d };
    }

    const width = Math.round(screenWidth * 0.64);
    const height = Math.round(screenWidth * 0.66);
    const cx = width - screenWidth * 0.01;
    const cy = height - screenWidth * 0.01;
    const outerRadius = screenWidth * 0.61;
    const innerRadius = screenWidth * 0.045;

    const d = buildSunburstPath({
      cx,
      cy,
      innerRadius,
      outerRadius,
      totalRays: 64,
      startAngleDeg: 178,
      endAngleDeg: 274,
      innerHalfSpreadDeg: 1.05,
      outerHalfSpreadDeg: 1.5,
    });

    return { width, height, d };
  }, [isTopLeft, screenWidth]);

  if (isTopLeft) {
    return (
      <Svg
        width={geometry.width}
        height={geometry.height}
        viewBox={`0 0 ${geometry.width} ${geometry.height}`}
        fill="none"
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <Defs>
          <LinearGradient id="tlSunburstGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#DFE2E7" stopOpacity="0.65" />
            <Stop offset="0.7" stopColor="#ECEEF1" stopOpacity="0.55" />
            <Stop offset="1" stopColor="#F5F6F8" stopOpacity="0.35" />
          </LinearGradient>
        </Defs>
        <Path d={geometry.d} fill="url(#tlSunburstGrad)" />
      </Svg>
    );
  }

  return (
    <Svg
      width={geometry.width}
      height={geometry.height}
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      fill="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Defs>
        <LinearGradient id="brSunburstGrad" x1="0.1" y1="0.95" x2="0.95" y2="0.05">
          <Stop offset="0" stopColor="#FF7622" />
          <Stop offset="0.55" stopColor="#FF8C37" />
          <Stop offset="1" stopColor="#FFBD73" />
        </LinearGradient>
      </Defs>
      <Path d={geometry.d} fill="url(#brSunburstGrad)" />
    </Svg>
  );
}
