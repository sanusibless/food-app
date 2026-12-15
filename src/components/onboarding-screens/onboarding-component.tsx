import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type OnboardingSlide = {
  id: 'favorite' | 'chef' | 'delivery';
  imgSrc: number;
  title: string;
  description: string;
  imageAccessibilityLabel: string;
};

const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  {
    id: 'favorite',
    imgSrc: require('@/assets/images/onboarding-favorites.png'),
    title: 'All your favorites',
    description:
      'Get all your loved foods in one place, you just place the order we do the rest',
    imageAccessibilityLabel:
      'Person browsing favorite foods like burgers, pizza, fries, and noodles on a tablet',
  },
  {
    id: 'chef',
    imgSrc: require('@/assets/images/onboarding-chef.png'),
    title: 'Order from chosen chef',
    description:
      'Fresh meals prepared by trusted local chefs, cooked with care just the way you like it',
    imageAccessibilityLabel:
      'Chef cooking fresh dishes over two glowing pots on a kitchen counter',
  },
  {
    id: 'delivery',
    imgSrc: require('@/assets/images/onboarding-delivery.png'),
    title: 'Free delivery offers',
    description:
      'Fast, reliable delivery straight to your door, sit back and track your meal in real time',
    imageAccessibilityLabel:
      'Delivery courier standing beside a scooter holding a freshly packed food box',
  },
];

const COLORS = {
  background: '#FFFFFF',
  primary: '#FF7622',
  primaryMuted: '#FFE1CE',
  title: '#32343E',
  body: '#646982',
  onPrimary: '#FFFFFF',
} as const;

const CSS_EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);
const DEFAULT_WIDTH = 375;
const DEFAULT_HEIGHT = 812;
const MAX_CONTENT_WIDTH = 440;

export default function OnboardingScreenComponent({
  setShowingOnboardingScreen,
}: {
  setShowingOnboardingScreen: (value: boolean) => void;
}) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  const safeWindowWidth =
    Number.isFinite(windowWidth) && windowWidth > 0 ? windowWidth : DEFAULT_WIDTH;
  const safeWindowHeight =
    Number.isFinite(windowHeight) && windowHeight > 0 ? windowHeight : DEFAULT_HEIGHT;

  const [activeIndex, setActiveIndex] = useState(0);
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const [isPrimaryPressed, setIsPrimaryPressed] = useState(false);

  const pagerRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const activeIndexRef = useRef(0);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const isLastSlide = activeIndex === ONBOARDING_SLIDES.length - 1;
  const effectiveSlideWidth =
    measuredWidth > 0
      ? measuredWidth
      : Math.min(safeWindowWidth, MAX_CONTENT_WIDTH);

  // Proportional square illustration size matching the ~76% artwork width on a 375x812 viewport,
  // while scaling down cleanly on compact screens or large system text sizes.
  const illustrationSize = Math.round(
    Math.max(180, Math.min(effectiveSlideWidth - 16, safeWindowHeight * 0.44, 360)),
  );

  // Keep the active page aligned after orientation changes or viewport resizes.
  useEffect(() => {
    if (effectiveSlideWidth <= 0) return;
    pagerRef.current?.scrollTo({
      x: activeIndexRef.current * effectiveSlideWidth,
      animated: false,
    });
  }, [effectiveSlideWidth]);

  const handleContainerLayout = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = Math.round(event.nativeEvent.layout.width);
    if (nextWidth > 0) {
      setMeasuredWidth((prev) => (prev === nextWidth ? prev : nextWidth));
    }
  }, []);

  const scrollToSlide = useCallback(
    (index: number) => {
      const clampedIndex = Math.max(0, Math.min(index, ONBOARDING_SLIDES.length - 1));
      setActiveIndex(clampedIndex);
      pagerRef.current?.scrollTo({
        x: clampedIndex * effectiveSlideWidth,
        animated: !reducedMotion,
      });
    },
    [effectiveSlideWidth, reducedMotion],
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (effectiveSlideWidth <= 0) return;
      const nextIndex = Math.round(
        event.nativeEvent.contentOffset.x / effectiveSlideWidth,
      );
      const clampedIndex = Math.max(
        0,
        Math.min(nextIndex, ONBOARDING_SLIDES.length - 1),
      );
      if (clampedIndex !== activeIndex) {
        setActiveIndex(clampedIndex);
      }
    },
    [activeIndex, effectiveSlideWidth],
  );

  const handleNext = useCallback(() => {
    if (isLastSlide) {
      setShowingOnboardingScreen(false);
      return;
    }
    scrollToSlide(activeIndex + 1);
  }, [activeIndex, isLastSlide, scrollToSlide, setShowingOnboardingScreen]);

  const handleSkip = useCallback(() => {
    setShowingOnboardingScreen(false);
  }, [setShowingOnboardingScreen]);

  const topPadding = Math.max(insets.top, 16) + 12;
  const bottomPadding = Math.max(insets.bottom, 20) + 16;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      <View
        onLayout={handleContainerLayout}
        style={[
          styles.shell,
          {
            paddingTop: topPadding,
            paddingBottom: bottomPadding,
          },
        ]}
      >
        {/* Upper content: swipeable slides + pagination dots */}
        <View style={styles.upperSection}>
          <ScrollView
            ref={pagerRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            bounces={false}
            scrollEventThrottle={16}
            onScroll={handleScroll}
            onMomentumScrollEnd={handleScroll}
            style={styles.pager}
            contentContainerStyle={styles.pagerContent}
          >
            {ONBOARDING_SLIDES.map((slide) => (
              <View
                key={slide.id}
                style={[styles.slide, { width: effectiveSlideWidth }]}
              >
                <View
                  style={[
                    styles.illustrationFrame,
                    {
                      maxWidth: illustrationSize,
                      maxHeight: illustrationSize,
                    },
                  ]}
                >
                  <Image
                    source={slide.imgSrc}
                    style={styles.illustration}
                    contentFit="contain"
                    accessibilityLabel={slide.imageAccessibilityLabel}
                  />
                </View>

                <View style={styles.copyBlock}>
                  <Text style={styles.title}>{slide.title}</Text>
                  <Text style={styles.description}>{slide.description}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View
            style={styles.dotsRow}
            accessibilityRole="tablist"
            accessibilityLabel="Onboarding pages"
          >
            {ONBOARDING_SLIDES.map((slide, index) => {
              const isActive = index === activeIndex;
              return (
                <Pressable
                  key={slide.id}
                  onPress={() => scrollToSlide(index)}
                  hitSlop={10}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isActive }}
                  accessibilityLabel={`Go to slide ${index + 1}: ${slide.title}`}
                >
                  <Animated.View
                    style={[
                      styles.dot,
                      {
                        backgroundColor: isActive
                          ? COLORS.primary
                          : COLORS.primaryMuted,
                        transitionProperty: 'backgroundColor',
                        transitionDuration: reducedMotion ? 0 : 180,
                        transitionTimingFunction: CSS_EASE_OUT,
                      },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Bottom actions: full-width primary CTA + secondary Skip */}
        <View style={styles.actionsSection}>
          <Pressable
            onPress={handleNext}
            onPressIn={() => setIsPrimaryPressed(true)}
            onPressOut={() => setIsPrimaryPressed(false)}
            pressRetentionOffset={16}
            accessibilityRole="button"
            accessibilityLabel={isLastSlide ? 'Get Started' : 'Next'}
            style={styles.primaryPressable}
          >
            <Animated.View
              style={[
                styles.primaryButton,
                {
                  opacity: isPrimaryPressed ? 0.9 : 1,
                  transform: [
                    {
                      scale: isPrimaryPressed && !reducedMotion ? 0.97 : 1,
                    },
                  ],
                  transitionProperty: ['transform', 'opacity'],
                  transitionDuration: 120,
                  transitionTimingFunction: CSS_EASE_OUT,
                },
              ]}
            >
              <Text style={styles.primaryButtonLabel}>
                {isLastSlide ? 'GET STARTED' : 'NEXT'}
              </Text>
            </Animated.View>
          </Pressable>

          <Animated.View
            pointerEvents={isLastSlide ? 'none' : 'auto'}
            accessibilityElementsHidden={isLastSlide}
            importantForAccessibility={isLastSlide ? 'no-hide-descendants' : 'auto'}
            style={[
              styles.skipSlot,
              {
                opacity: isLastSlide ? 0 : 1,
                transitionProperty: 'opacity',
                transitionDuration: reducedMotion ? 0 : 160,
                transitionTimingFunction: CSS_EASE_OUT,
              },
            ]}
          >
            <Pressable
              onPress={handleSkip}
              disabled={isLastSlide}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Skip onboarding"
              style={({ pressed }) => [
                styles.skipPressable,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Text style={styles.skipLabel}>Skip</Text>
            </Pressable>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    justifyContent: 'space-between',
  },
  upperSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 0,
  },
  pager: {
    flexGrow: 0,
    flexShrink: 1,
    width: '100%',
  },
  pagerContent: {
    alignItems: 'center',
  },
  slide: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  illustrationFrame: {
    width: '100%',
    aspectRatio: 1,
    flexShrink: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  copyBlock: {
    alignItems: 'center',
    marginTop: 28,
    gap: 16,
    width: '100%',
    maxWidth: 316,
  },
  title: {
    fontFamily: 'Sen_800ExtraBold',
    fontSize: 24,
    lineHeight: 30,
    color: COLORS.title,
    textAlign: 'center',
  },
  description: {
    fontFamily: 'Sen_400Regular',
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.body,
    textAlign: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 32,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  actionsSection: {
    flexShrink: 0,
    width: '100%',
    paddingHorizontal: 24,
    paddingTop: 20,
    alignItems: 'center',
    gap: 16,
  },
  primaryPressable: {
    width: '100%',
  },
  primaryButton: {
    width: '100%',
    height: 62,
    borderRadius: 12,
    borderCurve: 'continuous',
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonLabel: {
    fontFamily: 'Sen_700Bold',
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.6,
    color: COLORS.onPrimary,
    textTransform: 'uppercase',
  },
  skipSlot: {
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipPressable: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  skipLabel: {
    fontFamily: 'Sen_400Regular',
    fontSize: 16,
    lineHeight: 20,
    color: COLORS.body,
    textAlign: 'center',
  },
});
