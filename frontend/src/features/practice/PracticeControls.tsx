import { control, radius, colors, fontFamily, fontSize } from "../../theme";
import * as Speech from "expo-speech";
import { useEffect, useRef, useState } from "react";
import {
  AppState,
  Pressable,
  StyleSheet,
  Text,
  Vibration,
  View,
} from "react-native";
import Svg, { Circle } from "react-native-svg";
import { clock, useApp } from "../../model";
import { Glyph } from "../../controls";
export function Counter() {
  const m = useApp(),
    { v, mode, goal, t, practice, chants, digits, go } = m;
  const [speaking, speak] = useState(false);
  useEffect(
    () => () => {
      void Speech.stop().catch(() => {});
    },
    [],
  );
  const silent = mode === 2;
  const [seconds, tick] = useState(m.seconds);
  const [count, update] = useState(m.count);
  const start = useRef(Date.now() - m.seconds * 1000);
  const progress = Math.min(1, silent ? seconds / (goal * 60) : count / goal);
  const chantSize = [fontSize.px18, fontSize.px23, fontSize.px29][
    Number(v.size || 1)
  ];
  const pause = () =>
    go("JP04", {
      seconds: String(seconds),
      count: String(count),
      discard: "0",
    });
  useEffect(() => {
    const timer = setInterval(
      () => tick(Math.max(0, Math.floor((Date.now() - start.current) / 1000))),
      500,
    );
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (silent && seconds >= goal * 60) m.finish(seconds, count);
  }, [seconds]);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "background" && !silent) pause();
    });
    return () => sub.remove();
  }, [count, seconds]);
  useEffect(() => {
    if (seconds % 5 === 0) m.set({ seconds: String(seconds) });
  }, [seconds]);
  function change(n: number) {
    const next = Math.min(goal, Math.max(0, count + n));
    update(next);
    m.set({ count: String(next), seconds: String(seconds) });
    if (n > 0 && v["JP02.switch7"] !== "false") Vibration.vibrate(18);
    if (n > 0 && next === goal) m.notify(t("Goal reached", "लक्ष्य पूर्ण"));
  }
  return (
    <View style={{ flexGrow: 1, padding: 20, gap: 24 }}>
      <View style={s.line}>
        <Text style={s.text}>
          {v["JP02.switch6"] === "false" && !silent
            ? ""
            : digits(clock(seconds))}
        </Text>
        <Text style={s.text}>{practice[mode]}</Text>
        <Pressable
          accessibilityLabel={t("Pause", "थांबा")}
          onPress={pause}
          style={s.round}
        >
          <Glyph name="pause" />
        </Pressable>
      </View>
      <View
        style={{
          flexGrow: 1,
          justifyContent: "center",
          alignItems: "center",
          gap: 28,
        }}
      >
        <Text
          style={[
            s.text,
            {
              fontFamily: fontFamily.bold,
              fontSize: chantSize,
              lineHeight: chantSize * 1.45,
              textAlign: "center",
            },
          ]}
        >
          {chants[mode]}
        </Text>
        {!silent && (
          <Pressable
            style={s.round}
            accessibilityLabel={t("Read chant aloud", "वंदना ऐका")}
            onPress={() => {
              if (speaking) {
                void Speech.stop();
                speak(false);
                return;
              }
              speak(true);
              const stop = () => speak(false);
              Speech.speak(chants[mode], {
                language: m.en ? "en-IN" : "mr-IN",
                rate: 0.78,
                onStopped: stop,
                onDone: stop,
                onError: () => {
                  stop();
                  m.notify(t("Voice unavailable", "आवाज उपलब्ध नाही"));
                },
              });
            }}
          >
            <Glyph name={speaking ? "stop" : "volume-up"} />
          </Pressable>
        )}
        <View
          style={{
            width: 240,
            height: 240,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Svg width={240} height={240} style={StyleSheet.absoluteFill}>
            <Circle
              cx={120}
              cy={120}
              r={108}
              stroke={colors.accentSurface}
              strokeWidth={6}
              fill="none"
            />
            <Circle
              cx={120}
              cy={120}
              r={92}
              stroke={colors.border}
              strokeWidth={10}
              fill="none"
            />
            <Circle
              cx={120}
              cy={120}
              r={92}
              stroke={colors.accent}
              strokeWidth={10}
              fill="none"
              strokeDasharray="578 578"
              strokeDashoffset={578 * (1 - progress)}
              strokeLinecap="round"
              transform="rotate(-90 120 120)"
            />
          </Svg>
          <Pressable
            disabled={silent || count >= goal}
            testID="count"
            accessibilityRole="button"
            style={({ pressed }) => [
              s.round,
              {
                width: 160,
                height: 160,
                transform: [{ scale: pressed ? 0.95 : 1 }],
              },
            ]}
            onPress={() => change(1)}
          >
            <Text
              accessibilityLiveRegion="polite"
              testID="progress"
              style={[
                s.text,
                {
                  fontSize: goal > 99 ? fontSize.px24 : fontSize.px31,
                  fontFamily: fontFamily.bold,
                },
              ]}
            >
              {digits(
                silent
                  ? clock(Math.max(0, goal * 60 - seconds))
                  : count + " / " + goal,
              )}
            </Text>
            <Text style={s.text}>
              {silent ? t("Remaining", "उर्वरित") : t("Count one", "एक जप मोजा")}
            </Text>
          </Pressable>
        </View>
        <Text style={[s.text, { color: colors.mutedText }]}>
          {silent
            ? t("Rest your attention on the breath", "श्वासावर लक्ष ठेवा")
            : t("Tap the centre to count", "मोजण्यासाठी मध्यभागी स्पर्श करा")}
        </Text>
      </View>
      <View style={s.line}>
        {!silent && (
          <Pressable
            testID="undo"
            disabled={!count}
            style={s.button}
            onPress={() => change(-1)}
          >
            <Text style={s.text}>{t("Undo", "मागे घ्या")}</Text>
          </Pressable>
        )}
        <Pressable testID="pause" style={s.button} onPress={pause}>
          <Text style={s.text}>{t("Pause", "थांबा")}</Text>
        </Pressable>
        <Pressable
          testID="finish"
          style={[s.button, { backgroundColor: colors.primary }]}
          onPress={() => m.finish(seconds, count)}
        >
          <Text style={[s.text, { color: colors.white }]}>
            {t("Finish", "पूर्ण करा")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
export function History() {
  const { sessions, t, digits, practice, en } = useApp();
  const day = (date: Date) =>
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  const today = day(new Date());
  const days = new Set(sessions.map((x) => day(new Date(x.date))));
  let streak = 0;
  for (let i = today - (days.has(today) ? 0 : 1); days.has(i); i--) streak++;
  const total = sessions
    .filter((x) => day(new Date(x.date)) === today)
    .reduce((n, x) => n + x.count, 0);
  const recent = sessions.filter((x) => Date.now() - x.date < 604800000);
  return (
    <View style={{ gap: 10 }}>
      <Text style={s.text}>
        {t("Today", "आज")} · {digits(total)} {t("chants", "जप")} ·{" "}
        {digits(streak)} {t("day streak", "दिवस सलग")}
      </Text>
      {!recent.length && (
        <Text style={s.text}>{t("No sessions yet", "अद्याप साधना नाही")}</Text>
      )}
      {recent.map((x) => (
        <View
          key={x.date}
          style={[
            s.line,
            { padding: 12, backgroundColor: colors.white, borderRadius: 14 },
          ]}
        >
          <View>
            <Text style={s.text}>{practice[x.mode]}</Text>
            <Text style={s.text}>
              {new Date(x.date).toLocaleDateString(en ? "en-IN" : "mr-IN")}
            </Text>
          </View>
          <Text style={s.text}>
            {digits(
              (x.mode === 2 ? "" : x.count + "/" + x.goal + " · ") +
                clock(x.seconds),
            )}
          </Text>
        </View>
      ))}
    </View>
  );
}
const s = StyleSheet.create({
  line: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  text: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px14,
    color: colors.primary,
  },
  round: {
    backgroundColor: colors.white,
    width: control.touchTarget,
    height: control.touchTarget,
    borderRadius: radius.pill,
    borderColor: colors.border,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  button: {
    flex: 1,
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    minHeight: control.touchTarget,
    borderRadius: radius.pill,
    paddingVertical: 14,
    alignItems: "center",
  },
});
