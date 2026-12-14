import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AnimatedSplashScreen } from '@/components/animated-splash-screen';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore errors during fast refresh or unsupported environments.
});

if (process.env.EXPO_OS !== 'web') {
  SplashScreen.setOptions({
    duration: 200,
    fade: true,
  });
}

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const hasHiddenNativeSplash = useRef(false);

  const handleLayoutRootView = useCallback(() => {
    if (hasHiddenNativeSplash.current) {
      return;
    }
    hasHiddenNativeSplash.current = true;
    SplashScreen.hide();
  }, []);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }} onLayout={handleLayoutRootView}>
        <Stack>
          <Stack.Screen
            name="(tabs)"
            options={{
              headerShown: false,
            }}
          />
        </Stack>

        {showSplash ? <AnimatedSplashScreen onFinish={handleSplashFinish} /> : null}
      </View>
    </SafeAreaProvider>
  );
}
