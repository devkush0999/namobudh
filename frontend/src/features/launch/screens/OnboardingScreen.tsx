import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  Animated,
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Glyph } from "../../../components";
import { language } from "../../../model";
import { ui } from "../../../styles";
import {
  colors,
  control,
  fontFamily,
  fontSize,
  lineHeight,
  onboardingPalette,
  radius,
  spacing,
} from "../../../theme";
import { onboardingSlides } from "../onboardingContent";
import { useReducedMotion } from "../useReducedMotion";
import { useWebCarouselDrag } from "../useWebCarouselDrag";

export function OnboardingScreen({
  en,
  onLanguage,
  onComplete,
}: {
  en: boolean;
  onLanguage: () => void;
  onComplete: () => void;
}) {
  const [active, setActive] = useState(0);
  const index = useRef(0);
  const position = useRef(new Animated.Value(0)).current;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { width, height } = useWindowDimensions();
  const pageWidth = Math.min(width, 448);
  const heroHeight = Math.min(322, Math.max(122, Math.round(height * 0.345)));
  const reduceMotion = useReducedMotion();
  const { t, digits } = language(en);
  const last = onboardingSlides.length - 1;
  const atEnd = active === last;
  const currentPalette = onboardingPalette[onboardingSlides[active].id];
  const backgroundColor = reduceMotion
    ? currentPalette.background
    : position.interpolate({
        inputRange: onboardingSlides.map((_, i) => i),
        outputRange: onboardingSlides.map(
          (slide) => onboardingPalette[slide.id].background,
        ),
        extrapolate: "clamp",
      });
  useWebCarouselDrag(scroll, pageWidth, last, reduceMotion);

  function moveTo(next: number) {
    if (next < 0 || next > last) return;
    scroll.current?.scrollTo({ x: next * pageWidth, animated: !reduceMotion });
  }

  useEffect(() => {
    position.setValue(index.current);
    scroll.current?.scrollTo({ x: index.current * pageWidth, animated: false });
  }, [pageWidth, position]);

  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (active === 0) return false;
      moveTo(active - 1);
      return true;
    });
    return () => listener.remove();
  }, [active, pageWidth, reduceMotion]);

  return (
    <SafeAreaView style={styles.screen} testID="onboarding">
      <StatusBar barStyle="dark-content" />
      <Animated.View style={[styles.scene, { backgroundColor }]}>
        <View style={styles.body}>
          <View style={styles.header}>
            <Text style={styles.brand}>Namo Budha</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Switch to Marathi", "इंग्रजी निवडा")}
              testID="onboarding-language"
              onPress={onLanguage}
              style={styles.headerButton}
            >
              <Text style={styles.link}>{en ? "मराठी" : "English"}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              testID="onboarding-skip"
              style={styles.headerButton}
              onPress={onComplete}
            >
              <Text style={styles.link}>{t("Skip", "वगळा")}</Text>
            </Pressable>
          </View>
          <ScrollView
            ref={scroll}
            testID="onboarding-pager"
            style={styles.pager}
            horizontal
            pagingEnabled
            bounces={false}
            directionalLockEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={(event) => {
              const offset = Math.max(
                0,
                Math.min(last, event.nativeEvent.contentOffset.x / pageWidth),
              );
              if (!reduceMotion) position.setValue(offset);
              const next = Math.round(offset);
              if (next !== index.current) {
                index.current = next;
                setActive(next);
              }
            }}
          >
            {onboardingSlides.map((slide, i) => {
              const palette = onboardingPalette[slide.id];
              const range = [i - 1, i, i + 1];
              const scale = reduceMotion
                ? 1
                : position.interpolate({
                    inputRange: range,
                    outputRange: [0.93, 1, 0.93],
                    extrapolate: "clamp",
                  });
              const shift = reduceMotion
                ? 0
                : position.interpolate({
                    inputRange: range,
                    outputRange: [16, 0, 16],
                    extrapolate: "clamp",
                  });
              const label = t(slide.label[0], slide.label[1]);
              return (
                <ScrollView
                  key={slide.id}
                  style={{ width: pageWidth }}
                  contentContainerStyle={styles.slide}
                  showsVerticalScrollIndicator={false}
                  accessibilityElementsHidden={active !== i}
                  importantForAccessibility={
                    active === i ? "auto" : "no-hide-descendants"
                  }
                  aria-hidden={active !== i}
                >
                  <Animated.View
                    style={[styles.hero, { transform: [{ scale }] }]}
                  >
                    <LinearGradient
                      colors={[palette.edge, palette.surface]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.imageBorder}
                    >
                      <View style={[styles.imageFrame, { height: heroHeight }]}>
                        <Image
                          source={slide.image}
                          style={[
                            styles.image,
                            {
                              height:
                                slide.id === "education"
                                  ? Math.max(
                                      heroHeight,
                                      (pageWidth -
                                        (spacing.screen + spacing.small) * 2) *
                                        (512 / 382),
                                    )
                                  : heroHeight,
                            },
                          ]}
                          resizeMode="cover"
                          accessible={false}
                        />
                        <LinearGradient
                          pointerEvents="none"
                          colors={[colors.transparent, colors.splashBackground]}
                          style={styles.imageShade}
                        />
                        <View style={styles.category}>
                          <Glyph
                            name={slide.icon}
                            size={17}
                            color={palette.ink}
                          />
                          <Text
                            style={[
                              styles.categoryText,
                              { color: palette.ink },
                            ]}
                          >
                            {label}
                          </Text>
                        </View>
                      </View>
                    </LinearGradient>
                  </Animated.View>
                  <Animated.View
                    style={[
                      styles.caption,
                      {
                        backgroundColor: palette.surface,
                        transform: [{ translateY: shift }],
                      },
                    ]}
                  >
                    <Text
                      accessibilityRole="header"
                      testID={"onboarding-" + slide.id}
                      style={[styles.title, { color: palette.ink }]}
                    >
                      {t(slide.title[0], slide.title[1])}
                    </Text>
                    <Text style={styles.detail}>
                      {t(slide.body[0], slide.body[1])}
                    </Text>
                  </Animated.View>
                </ScrollView>
              );
            })}
          </ScrollView>
          <View style={styles.footer}>
            <View style={styles.progressRow}>
              <View style={styles.dots}>
                {onboardingSlides.map((slide, i) => {
                  const selected = active === i;
                  const palette = onboardingPalette[slide.id];
                  return (
                    <Pressable
                      key={slide.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      accessibilityLabel={
                        t("Go to ", "या पानावर जा · ") +
                        t(slide.label[0], slide.label[1])
                      }
                      testID={"onboarding-dot-" + slide.id}
                      onPress={() => moveTo(i)}
                      style={styles.dotTarget}
                    >
                      <View
                        style={[
                          styles.dot,
                          {
                            backgroundColor: selected
                              ? palette.ink
                              : palette.edge,
                          },
                          selected && styles.currentDot,
                        ]}
                      />
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.gesture}>
                <Glyph
                  name="drag-handle"
                  size={17}
                  color={currentPalette.ink}
                />
                <Text
                  testID="onboarding-progress"
                  accessibilityLiveRegion="polite"
                  style={[styles.progress, { color: currentPalette.ink }]}
                >
                  {digits(active + 1)} / {digits(last + 1)}
                </Text>
              </View>
            </View>
            <View style={styles.buttons}>
              {active > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("Previous slide", "मागील पान")}
                  style={ui.iconButton}
                  onPress={() => moveTo(active - 1)}
                >
                  <Glyph name="arrow-back" size={20} />
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                testID="onboarding-next"
                style={({ pressed }) => [
                  ui.primaryButton,
                  styles.next,
                  { backgroundColor: currentPalette.ink },
                  pressed && { opacity: control.pressedOpacity },
                ]}
                onPress={() => (atEnd ? onComplete() : moveTo(active + 1))}
              >
                <Text style={styles.nextLabel}>
                  {atEnd ? t("Get started", "सुरू करा") : t("Continue", "पुढे जा")}
                </Text>
                <Glyph name="arrow-forward" size={18} color={colors.white} />
              </Pressable>
            </View>
          </View>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  scene: { flex: 1 },
  body: { flex: 1, width: "100%", maxWidth: 448, alignSelf: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.small,
    gap: spacing.medium,
  },
  brand: {
    flex: 1,
    color: colors.primary,
    fontFamily: fontFamily.display,
    fontSize: fontSize.px22,
    lineHeight: lineHeight.px28,
  },
  headerButton: {
    minHeight: control.touchTarget,
    justifyContent: "center",
    paddingHorizontal: spacing.xsmall,
  },
  link: {
    color: colors.primary,
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px13,
    lineHeight: lineHeight.px20,
  },
  pager: { flex: 1 },
  slide: {
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.large,
    gap: spacing.medium,
  },
  hero: { paddingTop: spacing.xsmall },
  imageBorder: {
    padding: spacing.small,
    borderRadius: radius.card + spacing.small,
  },
  imageFrame: {
    borderRadius: radius.card,
    backgroundColor: colors.mutedSurface,
    overflow: "hidden",
  },
  image: { width: "100%" },
  imageShade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "44%",
    opacity: 0.78,
  },
  category: {
    position: "absolute",
    bottom: spacing.medium,
    left: spacing.medium,
    maxWidth: "90%",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.small,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
    backgroundColor: colors.white,
  },
  categoryText: {
    fontSize: fontSize.px13,
    fontFamily: fontFamily.bold,
    flexShrink: 1,
  },
  caption: {
    borderRadius: radius.card,
    padding: spacing.large,
    gap: spacing.small,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.px26,
    lineHeight: lineHeight.px34,
    color: colors.text,
  },
  detail: {
    color: colors.mutedText,
    fontFamily: fontFamily.regular,
    fontSize: fontSize.px16,
    lineHeight: lineHeight.px24,
  },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.xsmall,
    paddingBottom: spacing.medium,
    gap: spacing.small,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dots: { flexDirection: "row" },
  dotTarget: {
    width: control.touchTarget,
    height: control.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  gesture: { flexDirection: "row", gap: spacing.xsmall, alignItems: "center" },
  dot: {
    width: 16,
    height: 6,
    borderRadius: radius.pill,
  },
  currentDot: { width: 30 },
  progress: {
    color: colors.mutedText,
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px13,
    lineHeight: lineHeight.px20,
  },
  buttons: { flexDirection: "row", alignItems: "center", gap: spacing.small },
  next: { flex: 1, width: undefined },
  nextLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px14,
    lineHeight: lineHeight.px20,
    color: colors.white,
  },
});
