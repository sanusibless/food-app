import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { FoodLogo } from '@/components/food-logo';
import { SunburstDecoration } from '@/components/sunburst-decoration';

export type AnimatedSplashScreenProps = {
  /** Called once the splash fade-out completes so the parent can unmount it. */
  onFinish: () => void;
  /** How long to hold the splash screen before fading out, in milliseconds. */
  holdDurationMs?: number;
};

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

/**
 * Branded full-screen splash overlay matching the Food app launch design:
 * pure white canvas, subtle top-left light-gray sunburst, bold bottom-right
 * orange sunburst, and centered "Food" vector logo.
 */
export function AnimatedSplashScreen({
  onFinish,
  holdDurationMs = 1300,
}: AnimatedSplashScreenProps) {
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  const containerOpacity = useSharedValue(1);
  const raysOpacity = useSharedValue(0);
  const raysScale = useSharedValue(reducedMotion ? 1 : 0.95);
  const logoScale = useSharedValue(1);

  const logoWidth = Math.min(Math.round(width * 0.36), 180);

  useEffect(() => {
    const enterDuration = reducedMotion ? 180 : 320;
    const hold = reducedMotion ? Math.min(holdDurationMs, 650) : holdDurationMs;
    const exitDuration = 280;

    raysOpacity.set(
      withTiming(1, {
        duration: enterDuration,
        easing: EASE_OUT,
      }),
    );

    if (!reducedMotion) {
      raysScale.set(
        withTiming(1, {
          duration: enterDuration,
          easing: EASE_OUT,
        }),
      );

      logoScale.set(
        withDelay(
          hold,
          withTiming(1.03, {
            duration: exitDuration,
            easing: EASE_OUT,
          }),
        ),
      );
    }

    containerOpacity.set(
      withDelay(
        hold,
        withTiming(
          0,
          {
            duration: exitDuration,
            easing: EASE_OUT,
          },
          (finished) => {
            'worklet';
            if (finished) {
              scheduleOnRN(onFinish);
            }
          },
        ),
      ),
    );
  }, [
    containerOpacity,
    holdDurationMs,
    logoScale,
    onFinish,
    raysOpacity,
    raysScale,
    reducedMotion,
  ]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.get(),
  }));

  const topLeftAnimatedStyle = useAnimatedStyle(() => ({
    opacity: raysOpacity.get(),
    transform: [{ scale: raysScale.get() }],
  }));

  const bottomRightAnimatedStyle = useAnimatedStyle(() => ({
    opacity: raysOpacity.get(),
    transform: [{ scale: raysScale.get() }],
  }));

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.get() }],
  }));

  return (
    <Animated.View
      style={[styles.overlay, containerAnimatedStyle]}
      pointerEvents="auto"
      accessibilityViewIsModal
      accessibilityLabel="Loading Food app"
    >
      <StatusBar style="dark" />

      {/* Top-left subtle gray sunburst */}
      <Animated.View
        style={[styles.topLeftCorner, topLeftAnimatedStyle]}
        pointerEvents="none"
      >
        <SunburstDecoration variant="top-left" screenWidth={width} />
      </Animated.View>

      {/* Centered brand logo */}
      <View style={styles.centerContainer}>
        <Animated.View style={logoAnimatedStyle}>
          <FoodLogo width={logoWidth} />
        </Animated.View>
      </View>

      {/* Bottom-right orange sunburst */}
      <Animated.View
        style={[styles.bottomRightCorner, bottomRightAnimatedStyle]}
        pointerEvents="none"
      >
        <SunburstDecoration variant="bottom-right" screenWidth={width} />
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
