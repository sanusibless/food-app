import { Ionicons } from '@react-native-vector-icons/ionicons';
import React, { useSyncExternalStore } from 'react';
import { View } from 'react-native';

export type IoniconProps = React.ComponentProps<typeof Ionicons>;

const emptySubscribe = () => () => {};

/**
 * SSR-safe wrapper around `@react-native-vector-icons/ionicons`.
 *
 * `@react-native-vector-icons` resolves font-loaded state differently on Node SSR
 * vs. browser hydration, which causes React hydration mismatches under
 * `"web": { "output": "server" }`. Rendering a same-sized placeholder on web
 * until client hydration completes avoids the mismatch with zero layout shift
 * while rendering immediately on native platforms.
 */
export function Ionicon({ size = 24, ...props }: IoniconProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (process.env.EXPO_OS === 'web' && !isClient) {
    return <View style={{ width: size, height: size }} />;
  }

  return <Ionicons size={size} {...props} />;
}
