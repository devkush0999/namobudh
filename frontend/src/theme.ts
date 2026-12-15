// Shared light theme for the native app and its web preview.
export const colors = {
  primary: "#123854",
  splashBackground: "#050F25",
  text: "#142D40",
  white: "#FFFFFF",
  border: "#E4E2DD",
  mutedText: "#496176",
  accent: "#E9A834",
  accentText: "#432C00",
  strongBorder: "#C8C6C1",
  primaryDark: "#0B334F",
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
  canvas: "#FAF8F2",
  deepAccentText: "#281800",
  scrim: "#142D4066",
  dangerStrong: "#981616",
  subtleText: "#617486",
  primaryScrim: "#12385466",
  placeholder: "#627585",
  modalScrim: "#142D4090",
  heroScrim: "rgba(18,56,84,0.48)",
  transparent: "transparent",
} as const;

export const onboardingPalette = {
  practice: {
    background: "#FFF7E9",
    surface: "#FFE8C4",
    edge: "#F7AB54",
    ink: "#793817",
  },
  education: {
    background: "#F1F5FF",
    surface: "#DCE7FF",
    edge: "#879FF7",
    ink: "#284387",
  },
  community: {
    background: "#EFFBF4",
    surface: "#D9F5E8",
    edge: "#67CDA6",
    ink: "#115E4A",
  },
  services: {
    background: "#FCF1F8",
    surface: "#F8DDEA",
    edge: "#DB86B5",
    ink: "#763050",
  },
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
