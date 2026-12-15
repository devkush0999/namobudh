// Shared light theme for the native app and its web preview.
export const colors = {
  primary: "#1D409E",
  splashBackground: "#050F25",
  onboardingTopScrim: "#050F25C9",
  onboardingMidScrim: "#050F2599",
  onboardingGlass: "#142B68CC",
  onboardingMark: "#FFFFFF88",
  authCanvas: "#FAFCFF",
  authField: "#F3F7FF",
  authTrack: "#E8EFFF",
  authBorder: "#B5C4E5",
  authFocus: "#91600F",
  text: "#142D40",
  white: "#FFFFFF",
  border: "#D8E1F0",
  mutedText: "#496176",
  accent: "#E9A834",
  accentText: "#432C00",
  strongBorder: "#C8C6C1",
  primaryDark: "#142B68",
  accentSurface: "#FFEEDA",
  danger: "#BA1A1A",
  infoSurface: "#E8F2FF",
  mutedSurface: "#F2F1EB",
  warmSurface: "#FEFCF6",
  successText: "#0A3822",
  success: "#1B6B46",
  successSurface: "#E6F4EC",
  dangerText: "#410002",
  dangerSurface: "#FFEDEA",
  canvas: "#F3F6FC",
  deepAccentText: "#281800",
  scrim: "#142D4066",
  dangerStrong: "#981616",
  subtleText: "#617486",
  primaryScrim: "#142B6866",
  placeholder: "#627585",
  modalScrim: "#142D4090",
  heroScrim: "rgba(20,43,104,0.48)",
  transparent: "transparent",
} as const;

export const fontFamily = {
  regular: "Noto400",
  medium: "Noto500",
  semibold: "Noto600",
  bold: "Noto700",
  display: "Brand",
} as const;

export const fontAssets = {
  [fontFamily.regular]: require("@expo-google-fonts/noto-sans-devanagari/400Regular/NotoSansDevanagari_400Regular.ttf"),
  [fontFamily.medium]: require("@expo-google-fonts/noto-sans-devanagari/500Medium/NotoSansDevanagari_500Medium.ttf"),
  [fontFamily.semibold]: require("@expo-google-fonts/noto-sans-devanagari/600SemiBold/NotoSansDevanagari_600SemiBold.ttf"),
  [fontFamily.bold]: require("@expo-google-fonts/noto-sans-devanagari/700Bold/NotoSansDevanagari_700Bold.ttf"),
  [fontFamily.display]: require("@expo-google-fonts/playfair-display/600SemiBold/PlayfairDisplay_600SemiBold.ttf"),
};

export const fontSize = {
  px11: 11,
  px12: 12,
  px13: 13,
  px14: 14,
  px15: 15,
  px16: 16,
  px17: 17,
  px18: 18,
  px20: 20,
  px21: 21,
  px22: 22,
  px23: 23,
  px24: 24,
  px26: 26,
  px28: 28,
  px29: 29,
  px31: 31,
  px34: 34,
} as const;

export const lineHeight = {
  px16: 16,
  px20: 20,
  px21: 21,
  px22: 22,
  px24: 24,
  px26: 26,
  px28: 28,
  px29: 29,
  px30: 30,
  px32: 32,
  px34: 34,
  px38: 38,
  px42: 42,
} as const;

export const spacing = {
  xsmall: 4,
  small: 8,
  medium: 12,
  large: 16,
  screen: 20,
  xlarge: 24,
} as const;

export const radius = {
  control: 12,
  card: 18,
  pill: 999,
} as const;

export const control = {
  touchTarget: 44,
  fieldHeight: 48,
  primaryHeight: 52,
  pressedOpacity: 0.72,
  disabledOpacity: 0.45,
} as const;

// Semantic roles for shared controls and new screen polish.
export const theme = {
  screen: {
    background: colors.canvas,
    auth: colors.authCanvas,
    immersive: colors.splashBackground,
  },
  card: {
    base: {
      backgroundColor: colors.white,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: radius.card,
      padding: spacing.large,
      gap: spacing.medium,
    },
    inset: {
      backgroundColor: colors.canvas,
      borderRadius: radius.control,
      padding: spacing.medium,
      gap: spacing.small,
    },
  },
  text: {
    brand: {
      color: colors.primaryDark,
      fontFamily: fontFamily.display,
      fontSize: fontSize.px22,
      lineHeight: lineHeight.px28,
    },
    display: {
      color: colors.primaryDark,
      fontFamily: fontFamily.bold,
      fontSize: fontSize.px26,
      lineHeight: lineHeight.px34,
    },
    heading: {
      color: colors.text,
      fontFamily: fontFamily.bold,
      fontSize: fontSize.px20,
      lineHeight: lineHeight.px28,
    },
    title: {
      color: colors.text,
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.px16,
      lineHeight: lineHeight.px24,
    },
    body: {
      color: colors.mutedText,
      fontFamily: fontFamily.regular,
      fontSize: fontSize.px14,
      lineHeight: lineHeight.px21,
    },
    bodyLarge: {
      color: colors.mutedText,
      fontFamily: fontFamily.regular,
      fontSize: fontSize.px16,
      lineHeight: lineHeight.px24,
    },
    label: {
      color: colors.text,
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.px14,
      lineHeight: lineHeight.px20,
    },
    caption: {
      color: colors.mutedText,
      fontFamily: fontFamily.regular,
      fontSize: fontSize.px12,
      lineHeight: lineHeight.px20,
    },
    link: {
      color: colors.primary,
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.px14,
      lineHeight: lineHeight.px20,
    },
  },
  button: {
    frame: {
      minHeight: control.primaryHeight,
      borderRadius: radius.control,
      paddingHorizontal: spacing.screen,
      paddingVertical: spacing.medium,
      gap: spacing.small,
    },
    primary: { backgroundColor: colors.primary },
    secondary: {
      backgroundColor: colors.white,
      borderColor: colors.authBorder,
      borderWidth: 1,
    },
    accent: { backgroundColor: colors.accent },
    text: {
      onPrimary: {
        color: colors.white,
        fontFamily: fontFamily.semibold,
        fontSize: fontSize.px14,
        lineHeight: lineHeight.px20,
      },
      onSecondary: { color: colors.primary },
      onAccent: { color: colors.accentText },
    },
    pressedOpacity: control.pressedOpacity,
    disabledOpacity: control.disabledOpacity,
  },
  icon: {
    color: colors.primary,
    muted: colors.mutedText,
    onPrimary: colors.white,
    accent: colors.accent,
    size: { small: 16, regular: 22, large: 28 },
    surface: {
      width: control.touchTarget,
      height: control.touchTarget,
      borderRadius: radius.pill,
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.border,
    },
  },
  field: {
    base: {
      backgroundColor: colors.authField,
      borderColor: colors.authBorder,
      borderWidth: 1,
      borderRadius: radius.control,
      minHeight: control.fieldHeight,
    },
    focused: { borderColor: colors.authFocus, backgroundColor: colors.white },
    track: colors.authTrack,
    placeholder: colors.placeholder,
  },
  border: {
    default: colors.border,
    strong: colors.authBorder,
    focus: colors.authFocus,
    width: 1,
  },
  radius,
  spacing,
} as const;
