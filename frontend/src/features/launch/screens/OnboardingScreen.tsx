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
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Glyph } from "../../../components";
import { language } from "../../../model";
import type { EmailMode } from "../../auth/types";
import {
  colors,
  control,
  fontFamily,
  fontSize,
  lineHeight,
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
  onComplete: (mode?: EmailMode) => void;
}) {
  const [active, setActive] = useState(0);
  const [footerHeight, setFooterHeight] = useState(176);
  const index = useRef(0);
  const progress = useRef(new Animated.Value(0)).current;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const { t, digits } = language(en);
  const last = onboardingSlides.length - 1;
  useWebCarouselDrag(scroll, width, last, reducedMotion);

  function moveTo(page: number) {
    if (page >= 0 && page <= last) {
      scroll.current?.scrollTo({ x: page * width, animated: !reducedMotion });
    }
  }

  useEffect(() => {
    progress.setValue(index.current);
    scroll.current?.scrollTo({ x: index.current * width, animated: false });
  }, [width, progress]);

  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (active === 0) return false;
      moveTo(active - 1);
      return true;
    });
    return () => listener.remove();
  }, [active, width, reducedMotion]);

  return (
    <View style={styles.scene} testID="onboarding">
      <StatusBar barStyle="light-content" />
      <ScrollView
        ref={scroll}
        testID="onboarding-pager"
        style={StyleSheet.absoluteFill}
        horizontal
        pagingEnabled
        bounces={false}
        directionalLockEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(event) => {
          const position = Math.min(
            last,
            Math.max(0, event.nativeEvent.contentOffset.x / width),
          );
          if (!reducedMotion) progress.setValue(position);
          const page = Math.round(position);
          if (page !== index.current) {
            index.current = page;
            setActive(page);
          }
        }}
      >
        {onboardingSlides.map((slide, page) => {
          const range = [page - 1, page, page + 1];
          const parallax = reducedMotion
            ? 0
            : progress.interpolate({
                inputRange: range,
                outputRange: [-24, 0, 24],
                extrapolate: "clamp",
              });
          const captionOpacity = reducedMotion
            ? 1
            : progress.interpolate({
                inputRange: range,
                outputRange: [0.5, 1, 0.5],
                extrapolate: "clamp",
              });
          return (
            <View
              key={slide.id}
              style={[styles.page, { width }]}
              accessibilityElementsHidden={active !== page}
              importantForAccessibility={
                active === page ? "auto" : "no-hide-descendants"
              }
              aria-hidden={active !== page}
            >
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.artwork,
                  { transform: [{ translateX: parallax }] },
                ]}
              >
                <Image
                  source={slide.image}
                  resizeMode="cover"
                  style={styles.image}
                  accessible={false}
                />
              </Animated.View>
              <LinearGradient
                pointerEvents="none"
                colors={[
                  colors.onboardingTopScrim,
                  colors.transparent,
                  colors.onboardingMidScrim,
                  colors.splashBackground,
                ]}
                locations={[0, 0.27, 0.54, 0.88]}
                style={StyleSheet.absoluteFill}
              />
              <ScrollView
                style={styles.pageDetail}
                contentContainerStyle={[
                  styles.pageContent,
                  {
                    minHeight: height,
                    paddingTop: Math.max(top + 80, height * 0.32),
                    paddingBottom: bottom + footerHeight + spacing.medium,
                  },
                ]}
                showsVerticalScrollIndicator={false}
              >
                <Animated.View
                  style={[styles.caption, { opacity: captionOpacity }]}
                >
                  <View style={styles.eyebrow}>
                    <View style={styles.goldRule} />
                    <Text style={styles.category}>
                      {t(slide.label[0], slide.label[1])}
                    </Text>
                  </View>
                  <Text
                    accessibilityRole="header"
                    testID={"onboarding-" + slide.id}
                    style={styles.title}
                  >
                    {t(slide.title[0], slide.title[1])}
                  </Text>
                  <Text style={styles.detail}>
                    {t(slide.body[0], slide.body[1])}
                  </Text>
                </Animated.View>
              </ScrollView>
            </View>
          );
        })}
      </ScrollView>
      <SafeAreaView style={styles.chrome} pointerEvents="box-none">
        <View style={styles.header} pointerEvents="box-none">
          <View style={styles.brandLockup} pointerEvents="none">
            <View style={styles.emblem}>
              <Glyph name="brightness-7" size={20} color={colors.accent} />
            </View>
            <Text style={styles.brand}>Namo Budha</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Switch to Marathi", "इंग्रजी निवडा")}
            testID="onboarding-language"
            onPress={onLanguage}
            style={styles.language}
          >
            <Text style={styles.languageText}>{en ? "मराठी" : "English"}</Text>
          </Pressable>
        </View>
        <View
          style={styles.footer}
          onLayout={({ nativeEvent }) =>
            setFooterHeight(nativeEvent.layout.height)
          }
        >
          <View style={styles.navigation}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Previous slide", "मागील पान")}
              disabled={active === 0}
              style={[styles.arrow, active === 0 && styles.disabled]}
              onPress={() => moveTo(active - 1)}
            >
              <Glyph name="arrow-back" size={19} color={colors.white} />
            </Pressable>
            <View style={styles.dots}>
              {onboardingSlides.map((slide, i) => (
                <Pressable
                  key={slide.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: i === active }}
                  accessibilityLabel={
                    t("Go to ", "या पानावर जा · ") +
                    t(slide.label[0], slide.label[1])
                  }
                  testID={"onboarding-dot-" + slide.id}
                  onPress={() => moveTo(i)}
                  style={styles.dotTarget}
                >
                  <View
                    style={[styles.dot, i === active && styles.selectedDot]}
                  />
                </Pressable>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Next slide", "पुढील पान")}
              disabled={active === last}
              testID="onboarding-next"
              style={[styles.arrow, active === last && styles.disabled]}
              onPress={() => moveTo(active + 1)}
            >
              <Glyph name="arrow-forward" size={19} color={colors.white} />
            </Pressable>
            <Text
              testID="onboarding-progress"
              accessibilityLiveRegion="polite"
              style={styles.progress}
            >
              {digits(active + 1)} / {digits(last + 1)}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            testID="onboarding-create-account"
            onPress={() => onComplete("signUp")}
            style={({ pressed }) => [
              styles.button,
              styles.createButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.createText}>
              {t("Create account", "खाते तयार करा")}
            </Text>
            <Glyph name="arrow-forward" color={colors.accentText} size={18} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            testID="onboarding-sign-in"
            onPress={() => onComplete("signIn")}
            style={({ pressed }) => [
              styles.button,
              styles.signInButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.signInText}>{t("Sign in", "साइन इन करा")}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            testID="onboarding-skip"
            onPress={() => onComplete()}
            style={styles.guest}
          >
            <Text style={styles.guestText}>
              {t("Explore as a guest", "अतिथी म्हणून पहा")}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { flex: 1, backgroundColor: colors.splashBackground },
  page: {
    flexShrink: 0,
    overflow: "hidden",
    backgroundColor: colors.splashBackground,
  },
  artwork: { position: "absolute", top: 0, bottom: 0, left: -24, right: -24 },
  image: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  pageDetail: { flex: 1 },
  pageContent: {
    flexGrow: 1,
    justifyContent: "flex-end",
    paddingHorizontal: spacing.xlarge,
  },
  caption: {
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
    gap: spacing.small,
  },
  eyebrow: { flexDirection: "row", alignItems: "center", gap: spacing.small },
  goldRule: { height: 2, width: 20, backgroundColor: colors.accent },
  category: {
    color: colors.accentSurface,
    fontFamily: fontFamily.bold,
    fontSize: fontSize.px12,
    lineHeight: lineHeight.px20,
    letterSpacing: 0.7,
  },
  title: {
    color: colors.white,
    fontFamily: fontFamily.bold,
    fontSize: fontSize.px26,
    lineHeight: lineHeight.px34,
  },
  detail: {
    color: colors.infoSurface,
    fontFamily: fontFamily.regular,
    fontSize: fontSize.px14,
    lineHeight: lineHeight.px21,
  },
  chrome: { ...StyleSheet.absoluteFill, justifyContent: "space-between" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    maxWidth: 568,
    paddingHorizontal: spacing.xlarge,
    paddingTop: spacing.small,
    gap: spacing.medium,
    alignSelf: "center",
  },
  brandLockup: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.small,
    flexShrink: 1,
  },
  emblem: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    color: colors.white,
    fontFamily: fontFamily.display,
    fontSize: fontSize.px20,
    flexShrink: 1,
  },
  language: {
    minHeight: control.touchTarget,
    paddingHorizontal: spacing.medium,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.onboardingGlass,
  },
  languageText: {
    color: colors.white,
    fontSize: fontSize.px13,
    fontFamily: fontFamily.semibold,
  },
  footer: {
    width: "100%",
    maxWidth: 528,
    alignSelf: "center",
    paddingHorizontal: spacing.xlarge,
    paddingBottom: spacing.xsmall,
    gap: spacing.small,
  },
  navigation: { flexDirection: "row", alignItems: "center", gap: 2 },
  arrow: {
    width: control.touchTarget,
    height: control.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: { opacity: control.disabledOpacity },
  dots: { flexDirection: "row", flex: 1, justifyContent: "center" },
  dotTarget: {
    flex: 1,
    maxWidth: 48,
    height: control.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 8,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.onboardingMark,
  },
  selectedDot: { width: 22, backgroundColor: colors.accent },
  progress: {
    color: colors.accentSurface,
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px12,
  },
  button: {
    minHeight: control.primaryHeight,
    borderRadius: radius.control,
    paddingVertical: spacing.medium,
    paddingHorizontal: spacing.large,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.small,
  },
  createButton: { backgroundColor: colors.accent },
  signInButton: {
    backgroundColor: colors.primary,
    borderWidth: 1,
    borderColor: colors.onboardingMark,
  },
  createText: {
    color: colors.accentText,
    fontFamily: fontFamily.bold,
    fontSize: fontSize.px15,
    textAlign: "center",
    flexShrink: 1,
  },
  signInText: {
    color: colors.white,
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px15,
    textAlign: "center",
    flexShrink: 1,
  },
  guest: {
    minHeight: control.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  guestText: {
    color: colors.infoSurface,
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px13,
    textAlign: "center",
  },
  pressed: { opacity: control.pressedOpacity },
});
