import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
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

import { useReducedMotion } from "../useReducedMotion";

const artwork = require("../assets/launch-artwork.jpg");
const minimumVisibleMs = 1000;
const artworkTimeoutMs = 600;

if (Platform.OS === "android" || Platform.OS === "ios") {
  void NativeSplash.preventAutoHideAsync().catch(() => {});
}

export function LaunchSplashScreen({
  brandFontReady,
  readyToOpen,
  onComplete,
}: {
  brandFontReady: boolean;
  readyToOpen: boolean;
  onComplete: (complete: boolean) => void;
}) {
  const { width, height } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const [laidOut, setLaidOut] = useState(false);
  const [artReady, setArtReady] = useState(false);
  const [entranceComplete, setEntranceComplete] = useState(false);
  const reduceMotion = useReducedMotion();
  const reveal = useRef(new Animated.Value(0)).current;
  const sceneOpacity = useRef(new Animated.Value(1)).current;
  const animatesNatively = Platform.OS !== "web";

  useEffect(() => {
    const timeout = setTimeout(() => setArtReady(true), artworkTimeoutMs);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!laidOut || !artReady) return;
    if (Platform.OS === "android" || Platform.OS === "ios") {
      void NativeSplash.hideAsync().catch(() => {});
    }
    if (reduceMotion) {
      reveal.setValue(1);
      setEntranceComplete(true);
      return;
    }
    const entrance = Animated.timing(reveal, {
      toValue: 1,
      duration: 720,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: animatesNatively,
    });
    entrance.start();
    const timeout = setTimeout(
      () => setEntranceComplete(true),
      minimumVisibleMs,
    );
    return () => {
      entrance.stop();
      clearTimeout(timeout);
    };
  }, [laidOut, artReady, reduceMotion, reveal, animatesNatively]);

  useEffect(() => {
    if (!entranceComplete || !readyToOpen) return;
    if (reduceMotion) {
      onComplete(true);
      return;
    }
    const exit = Animated.timing(sceneOpacity, {
      toValue: 0,
      duration: 180,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: animatesNatively,
    });
    exit.start(({ finished }) => {
      if (finished) onComplete(true);
    });
    return () => exit.stop();
  }, [
    entranceComplete,
    readyToOpen,
    reduceMotion,
    onComplete,
    sceneOpacity,
    animatesNatively,
  ]);

  return (
    <View
      style={styles.screen}
      onLayout={() => setLaidOut(true)}
      testID="startup-splash"
    >
      <StatusBar barStyle="light-content" />
      <Animated.View style={[styles.scene, { opacity: sceneOpacity }]}>
        <Animated.Image
          accessible={false}
          source={artwork}
          onLoadEnd={() => setArtReady(true)}
          resizeMode="cover"
          fadeDuration={0}
          style={[
            styles.art,
            {
              width: Math.min(width, Math.round(height * 0.57)),
              opacity: reveal.interpolate({
                inputRange: [0, 1],
                outputRange: [0.62, 1],
              }),
              transform: [
                {
                  scale: reveal.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1.025, 1],
                  }),
                },
              ],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.wordmark,
            {
              opacity: reveal.interpolate({
                inputRange: [0, 0.16, 1],
                outputRange: [0.3, 0.3, 1],
              }),
              transform: [
                {
                  translateY: reveal.interpolate({
                    inputRange: [0, 1],
                    outputRange: [14, 0],
                  }),
                },
              ],
            },
            { bottom: Math.max(bottom + spacing.xlarge, height * 0.105) },
          ]}
        >
          <Text
            accessibilityRole="header"
            style={[styles.title, brandFontReady && styles.brandFont]}
          >
            Namo Budha
          </Text>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    backgroundColor: colors.splashBackground,
  },
  scene: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    overflow: "hidden",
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
