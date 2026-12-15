import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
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
  radius,
  spacing,
} from "../../../theme";
import { onboardingSlides } from "../onboardingContent";
import { useReducedMotion } from "../useReducedMotion";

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
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { width, height } = useWindowDimensions();
  const pageWidth = Math.min(width, 448);
  const heroHeight = Math.min(310, Math.max(122, Math.round(height * 0.34)));
  const reduceMotion = useReducedMotion();
  const { t, digits } = language(en);
  const last = onboardingSlides.length - 1;
  const atEnd = active === last;

  function moveTo(next: number) {
    if (next < 0 || next > last) return;
    scroll.current?.scrollTo({ x: next * pageWidth, animated: !reduceMotion });
  }

  useEffect(() => {
    scroll.current?.scrollTo({ x: index.current * pageWidth, animated: false });
  }, [pageWidth]);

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
            const next = Math.max(
              0,
              Math.min(
                last,
                Math.round(event.nativeEvent.contentOffset.x / pageWidth),
              ),
            );
            if (next !== index.current) {
              index.current = next;
              setActive(next);
            }
          }}
        >
          {onboardingSlides.map((slide, i) => (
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
              <View style={[styles.imageFrame, { height: heroHeight }]}>
                <Image
                  source={slide.image}
                  style={[
                    styles.image,
                    {
                      height:
                        slide.id === "education"
                          ? (pageWidth - 2 * spacing.screen) * (512 / 382)
                          : heroHeight,
                    },
                  ]}
                  resizeMode="cover"
                  accessible={false}
                />
              </View>
              <View style={[styles.icon, { backgroundColor: slide.tint }]}>
                <Glyph name={slide.icon} size={25} />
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
            </ScrollView>
          ))}
        </ScrollView>
        <View style={styles.footer}>
          <View style={styles.progressRow}>
            <View
              style={styles.dots}
              accessible
              accessibilityLabel={
                t("Slide ", "पान ") +
                digits(active + 1) +
                " / " +
                digits(last + 1)
              }
            >
              {onboardingSlides.map((slide, i) => (
                <View
                  key={slide.id}
                  style={[styles.dot, active === i && styles.currentDot]}
                />
              ))}
            </View>
            <Text
              testID="onboarding-progress"
              accessibilityLiveRegion="polite"
              style={styles.progress}
            >
              {digits(active + 1)} / {digits(last + 1)}
            </Text>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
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
    gap: spacing.small,
  },
  imageFrame: {
    borderRadius: radius.card,
    backgroundColor: colors.mutedSurface,
    overflow: "hidden",
  },
  image: { width: "100%" },
  icon: {
    width: control.touchTarget,
    height: control.touchTarget,
    borderRadius: radius.control,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.small,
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
    paddingTop: spacing.medium,
    paddingBottom: spacing.medium,
    gap: spacing.medium,
    borderTopWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.canvas,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dots: { flexDirection: "row", gap: spacing.xsmall },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.strongBorder,
  },
  currentDot: { width: 22, backgroundColor: colors.primary },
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
