import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { FoodLogo } from '@/components/food-logo';
import { SunburstDecoration } from '@/components/sunburst-decoration';

export type AnimatedSplashScreenProps = {
  /** Called once the splash fade-out completes so the parent can unmount it. */
  onFinish: () => void;
  /** How long to hold the splash screen before fading out, in milliseconds. */
  holdDurationMs?: number;
};

type SplashPhase = 'enter' | 'visible' | 'exit';

const CSS_EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);
const DEFAULT_DESIGN_WIDTH = 375;
const MIN_DESIGN_WIDTH = 320;
const MAX_DESIGN_WIDTH = 460;

const emptySubscribe = () => () => {};

function clampDesignWidth(width: number): number {
  if (!Number.isFinite(width) || width <= 0) {
    return DEFAULT_DESIGN_WIDTH;
  }
  return Math.min(Math.max(width, MIN_DESIGN_WIDTH), MAX_DESIGN_WIDTH);
}

/**
 * Branded full-screen splash overlay matching the Food app launch design:
 * pure white canvas, subtle top-left light-gray sunburst, bold bottom-right
 * orange sunburst, and centered "Food" vector logo.
 *
 * Uses Reanimated CSS transitions (zero shared values / zero worklets) so
 * transitions run natively on the UI thread across iOS, Android, and Web SSR.
 */
export function AnimatedSplashScreen({
  onFinish,
  holdDurationMs = 1300,
}: AnimatedSplashScreenProps) {
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<SplashPhase>('enter');
  // Keep SSR and initial browser hydration identical on web, then sync to live viewport/motion prefs.
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const hasHydrated = process.env.EXPO_OS !== 'web' || isClient;
  const effectiveReducedMotion = hasHydrated && reducedMotion;
  const designWidth = hasHydrated
    ? clampDesignWidth(width)
    : DEFAULT_DESIGN_WIDTH;
  const logoWidth = Math.min(Math.round(designWidth * 0.36), 180);

  useEffect(() => {
    const hold = effectiveReducedMotion
      ? Math.min(holdDurationMs, 650)
      : holdDurationMs;
    const exitDuration = 280;

    const rafId = requestAnimationFrame(() => {
      setPhase('visible');
    });

    const exitTimer = setTimeout(() => {
      setPhase('exit');
    }, hold);

    const finishTimer = setTimeout(() => {
      onFinish();
    }, hold + exitDuration);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [effectiveReducedMotion, holdDurationMs, onFinish]);

  const enterDuration = effectiveReducedMotion ? 180 : 320;
  const exitDuration = 280;
  const isRaysVisible = phase !== 'enter';
  const isExiting = phase === 'exit';

  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          opacity: isExiting ? 0 : 1,
          transitionProperty: 'opacity',
          transitionDuration: exitDuration,
          transitionTimingFunction: CSS_EASE_OUT,
        },
      ]}
      pointerEvents={isExiting ? 'none' : 'auto'}
      accessibilityLabel="Loading Food app"
    >
      <StatusBar style="dark" />

      {/* Top-left subtle gray sunburst */}
      <Animated.View
        aria-hidden
        pointerEvents="none"
        style={[
          styles.topLeftCorner,
          {
            opacity: isRaysVisible ? 1 : 0,
            transform: [
              { scale: isRaysVisible || effectiveReducedMotion ? 1 : 0.95 },
            ],
            transitionProperty: ['opacity', 'transform'],
            transitionDuration: enterDuration,
            transitionTimingFunction: CSS_EASE_OUT,
          },
        ]}
      >
        <SunburstDecoration variant="top-left" screenWidth={designWidth} />
      </Animated.View>

      {/* Centered brand logo */}
      <View style={styles.centerContainer}>
        <Animated.View
          style={{
            transform: [{ scale: isExiting && !effectiveReducedMotion ? 1.03 : 1 }],
            transitionProperty: 'transform',
            transitionDuration: exitDuration,
            transitionTimingFunction: CSS_EASE_OUT,
          }}
        >
          <FoodLogo width={logoWidth} />
        </Animated.View>
      </View>

      {/* Bottom-right orange sunburst */}
      <Animated.View
        aria-hidden
        pointerEvents="none"
        style={[
          styles.bottomRightCorner,
          {
            opacity: isRaysVisible ? 1 : 0,
            transform: [
              { scale: isRaysVisible || effectiveReducedMotion ? 1 : 0.95 },
            ],
            transitionProperty: ['opacity', 'transform'],
            transitionDuration: enterDuration,
            transitionTimingFunction: CSS_EASE_OUT,
          },
        ]}
      >
        <SunburstDecoration variant="bottom-right" screenWidth={designWidth} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#FFFFFF',
    zIndex: 999,
  },
  topLeftCorner: {
    position: 'absolute',
    top: 0,
    left: 0,
    transformOrigin: 'top left',
  },
  bottomRightCorner: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    transformOrigin: 'bottom right',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
