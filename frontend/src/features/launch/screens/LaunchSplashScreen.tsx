import { useEffect, useState } from "react";
import {
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as NativeSplash from "expo-splash-screen";
import {
  colors,
  fontFamily,
  fontSize,
  lineHeight,
  spacing,
} from "../../../theme";

const artwork = require("../assets/launch-artwork.jpg");
const minimumVisibleMs = 850;
const artworkTimeoutMs = 600;

if (Platform.OS === "android" || Platform.OS === "ios") {
  void NativeSplash.preventAutoHideAsync().catch(() => {});
}

export function LaunchSplashScreen({
  brandFontReady,
  onComplete,
}: {
  brandFontReady: boolean;
  onComplete: (complete: boolean) => void;
}) {
  const { width, height } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const [laidOut, setLaidOut] = useState(false);
  const [artReady, setArtReady] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setArtReady(true), artworkTimeoutMs);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!laidOut || !artReady) return;
    if (Platform.OS === "android" || Platform.OS === "ios") {
      void NativeSplash.hideAsync().catch(() => {});
    }
    const timeout = setTimeout(() => onComplete(true), minimumVisibleMs);
    return () => clearTimeout(timeout);
  }, [laidOut, artReady, onComplete]);

  return (
    <View
      style={styles.screen}
      onLayout={() => setLaidOut(true)}
      testID="startup-splash"
    >
      <StatusBar barStyle="light-content" />
      <Image
        accessible={false}
        source={artwork}
        onLoadEnd={() => setArtReady(true)}
        resizeMode="cover"
        fadeDuration={0}
        style={[
          styles.art,
          { width: Math.min(width, Math.round(height * 0.57)) },
        ]}
      />
      <View
        style={[
          styles.wordmark,
          { bottom: Math.max(bottom + spacing.xlarge, height * 0.105) },
        ]}
      >
        <Text
          accessibilityRole="header"
          style={[styles.title, brandFontReady && styles.brandFont]}
        >
          Namo Budha
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    backgroundColor: colors.splashBackground,
  },
  art: { height: "100%" },
  wordmark: {
    position: "absolute",
    left: spacing.screen,
    right: spacing.screen,
    alignItems: "center",
  },
  title: {
    color: colors.accentSurface,
    fontSize: fontSize.px34,
    lineHeight: lineHeight.px42,
    textAlign: "center",
  },
  brandFont: { fontFamily: fontFamily.display },
});
