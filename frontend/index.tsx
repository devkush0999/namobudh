import { usePushRenewal } from "./src/features/connected/usePushRenewal";
import { liveScreens } from "./src/features/connected/routes";
import { demo } from "./src/app/api/config";
import { schedule } from "./src/app/api/jobs";
import { logout } from "./src/app/api/client";
import { OnboardingScreen } from "./src/features/launch/screens/OnboardingScreen";
import { LaunchSplashScreen } from "./src/features/launch/screens/LaunchSplashScreen";
import { colors, fontFamily, fontSize, fontAssets, theme } from "./src/theme";
import { Provider } from "react-redux";
import { store } from "./src/app/store/configureStore";
import { useAppDispatch, useAppSelector } from "./src/app/store/hooks";
import { appReset } from "./src/app/store/actions";
import { ledgerChanged } from "./src/app/store/recordsSlice";
import { valuesPatched } from "./src/app/store/valuesSlice";
import {
  selectAppValues,
  selectLedger,
  selectLocalReady,
  selectPracticeSessions,
  selectStorageIssue,
} from "./src/app/store/selectors";
import { demoSignedOut } from "./src/features/auth/slice";
import {
  practiceCompleted,
  practiceHistoryCleared,
} from "./src/features/practice/slice";
import { registerRootComponent } from "expo";
import { useFonts } from "expo-font";
import { useEffect, useRef, useState } from "react";
import {
  Linking,
  BackHandler,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  Context,
  model,
  type AppModel,
  type Route,
  type Values,
  isRoute,
  titles,
} from "./src/model";
import { parseSiteLink } from "./src/siteLinks";
import { screens } from "./src/routes";
const web = Platform.OS === "web";
function current(): Route {
  const h = web ? window.location.hash.slice(1) : "";
  return isRoute(h) ? h : "H01D";
}
function Root() {
  const [fonts, error] = useFonts(fontAssets);
  const [launchComplete, setLaunchComplete] = useState(false);
  const [initialLinkReady, setInitialLinkReady] = useState(web);
  const dispatch = useAppDispatch();
  const ledger = useAppSelector(selectLedger);
  const v = useAppSelector(selectAppValues);
  const sessions = useAppSelector(selectPracticeSessions);
  const localReady = useAppSelector(selectLocalReady);
  const remoteReady = useAppSelector((s) => s.remote.ready);
  const ready = localReady && remoteReady;
  const storageIssue = useAppSelector(selectStorageIssue);
  const [stack, push] = useState<Route[]>([current()]);
  const [toast, message] = useState(""),
    [show, open] = useState(false),
    [query, search] = useState("");
  const [prompt, ask] = useState<{ text: string; action: () => void }>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const requestedRoute = stack[stack.length - 1];
  const signedIn = v.signed === "1";
  usePushRenewal(!demo && signedIn, v.deviceId, v.pushSession);
  const needsOnboarding = !signedIn && v.onboardingVersion !== "1";
  const id =
    !signedIn && requestedRoute !== "A02"
      ? "A01"
      : !demo &&
          signedIn &&
          (requestedRoute === "A01" || requestedRoute === "A02")
        ? "H01D"
        : requestedRoute;
  useEffect(() => {
    if (!demo && !signedIn) {
      ask(undefined);
      open(false);
      message("");
    }
  }, [signedIn]);
  const Page =
    demo || id.startsWith("JP")
      ? screens[id]
      : liveScreens[id] || liveScreens.H01D!;
  const isAuthScreen = id === "A01" || id === "A02";
  const data = model(id, v),
    { t, title } = data;
  function notify(s: string) {
    message(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => message(""), 2200);
  }
  function set(changes: Values) {
    if (Object.keys(changes).length) dispatch(valuesPatched(changes));
  }
  function go(to: Route, changes: Values = {}, replace = false) {
    open(false);
    set(changes);
    if (web && current() !== to)
      window.history[replace ? "replaceState" : "pushState"](
        null,
        "",
        "#" + to,
      );
    push((prev) => {
      if (replace) return [to];
      const i = prev.lastIndexOf(to);
      return i < 0 ? [...prev.slice(-39), to] : prev.slice(0, i + 1);
    });
  }
  function back() {
    if (stack.length > 1) go(stack[stack.length - 2]);
    else go("H01D");
  }
  useEffect(() => {
    if (storageIssue === "read") {
      notify(t("Local data unavailable", "स्थानिक माहिती उपलब्ध नाही"));
    } else if (storageIssue === "write") {
      notify(t("Changes not saved", "बदल जतन झाले नाहीत"));
    }
  }, [storageIssue, v.lang]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (web || !ready) return;
    let disposed = false,
      received = false;
    function follow(url: string) {
      const target = parseSiteLink(url);
      if (target) go(target.route, target.lang ? { lang: target.lang } : {});
    }
    const sub = Linking.addEventListener("url", ({ url }) => {
      received = true;
      follow(url);
    });
    void Linking.getInitialURL()
      .then((url) => {
        if (url && !disposed && !received) follow(url);
      })
      .catch(() => {})
      .finally(() => {
        if (!disposed) setInitialLinkReady(true);
      });
    return () => {
      disposed = true;
      sub.remove();
    };
  }, [ready]);
  useEffect(() => {
    if (web) {
      document.title = title(id) + " · Namo Budha";
      document.documentElement.lang = data.en ? "en" : "mr";
    }
    const sync = () => push([current()]);
    if (web) window.addEventListener("popstate", sync);
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (needsOnboarding || id === "H01D" || (!signedIn && id === "A01"))
        return false;
      if (!signedIn && id === "A02") {
        go("A01", { "A01.method": "phone" }, true);
        return true;
      }
      if (id === "JP03") go("JP04");
      else back();
      return true;
    });
    return () => {
      sub.remove();
      if (web) window.removeEventListener("popstate", sync);
    };
  }, [stack, id, needsOnboarding, signedIn, v.lang]);
  const readyToOpen = ready && initialLinkReady && (fonts || !!error);
  const m: AppModel = {
    ...data,
    ledger,
    dispatch: (change) => dispatch(ledgerChanged(change)),
    signOut: () => {
      if (demo) dispatch(demoSignedOut());
      else
        void schedule(dispatch, logout).catch(() =>
          notify(t("Sign out failed", "पुन्हा प्रयत्न करा")),
        );
    },
    set,
    go,
    back,
    sessions,
    notify,
    confirm: (text, action) => ask({ text, action }),
    directory: () => {
      search("");
      open(true);
    },
    reset: () => {
      dispatch(appReset());
      go("A01", { onboardingVersion: "1" }, true);
    },
    clear: () => dispatch(practiceHistoryCleared()),
    finish: (seconds, count) => {
      if (seconds || count) {
        dispatch(
          practiceCompleted({
            date: Date.now(),
            mode: data.mode,
            seconds,
            count,
            goal: data.goal,
          }),
        );
      }
      go("JP05", { seconds: "0", count: "0" }, true);
    },
  };
  if (!launchComplete) {
    return (
      <LaunchSplashScreen
        brandFontReady={fonts}
        readyToOpen={readyToOpen}
        onComplete={setLaunchComplete}
      />
    );
  }
  if (needsOnboarding) {
    return (
      <OnboardingScreen
        en={data.en}
        onLanguage={() => set({ lang: data.en ? "mr" : "en" })}
        onComplete={(mode) =>
          go(
            "A01",
            {
              onboardingVersion: "1",
              "A01.method": "email",
              "A01.mode": mode,
            },
            true,
          )
        }
      />
    );
  }
  return (
    <Context.Provider value={m}>
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: isAuthScreen
            ? theme.screen.auth
            : theme.border.default,
        }}
      >
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{
            flex: 1,
            width: "100%",
            maxWidth: id.startsWith("W") ? 1100 : 448,
            alignSelf: "center",
            backgroundColor: isAuthScreen
              ? theme.screen.auth
              : theme.screen.background,
          }}
        >
          <Page key={id} />
          {!!toast && (
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                bottom: 92,
                alignSelf: "center",
                maxWidth: "90%",
                backgroundColor: colors.primary,
                borderRadius: 14,
                padding: 14,
              }}
            >
              <Text
                accessibilityLiveRegion="polite"
                style={{ color: colors.white, fontFamily: fontFamily.semibold }}
              >
                {toast}
              </Text>
            </View>
          )}
        </KeyboardAvoidingView>
        <Modal
          transparent
          visible={show || !!prompt}
          animationType="fade"
          onRequestClose={() => {
            open(false);
            ask(undefined);
          }}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: colors.modalScrim,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                maxHeight: "80%",
                width: "90%",
                maxWidth: 440,
                padding: 18,
                borderRadius: 20,
                backgroundColor: colors.canvas,
                gap: 12,
              }}
            >
              <Pressable
                onPress={() => {
                  open(false);
                  ask(undefined);
                }}
              >
                <Text
                  style={{ fontSize: fontSize.px18, color: colors.primary }}
                >
                  × {t("Close", "बंद करा")}
                </Text>
              </Pressable>
              {prompt ? (
                <>
                  <Text style={{ fontSize: fontSize.px17 }}>{prompt.text}</Text>
                  <Pressable
                    onPress={() => {
                      ask(undefined);
                      prompt.action();
                    }}
                    style={{
                      backgroundColor: colors.primary,
                      borderRadius: 12,
                      padding: 14,
                    }}
                  >
                    <Text style={{ color: colors.white }}>
                      {t("Confirm", "निश्चित करा")}
                    </Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <TextInput
                    placeholder={t("Find a screen", "स्क्रीन शोधा")}
                    value={query}
                    onChangeText={search}
                    style={{
                      padding: 10,
                      backgroundColor: colors.white,
                      borderRadius: 12,
                    }}
                  />
                  <ScrollView keyboardShouldPersistTaps="handled">
                    {(Object.keys(titles) as Route[])
                      .filter((r) =>
                        (r + title(r))
                          .toLowerCase()
                          .includes(query.toLowerCase()),
                      )
                      .map((r) => (
                        <Pressable
                          key={r}
                          onPress={() => go(r)}
                          style={{ paddingVertical: 12 }}
                        >
                          <Text
                            style={{
                              fontFamily: fontFamily.semibold,
                              color: colors.primary,
                            }}
                          >
                            {r} · {title(r)}
                          </Text>
                        </Pressable>
                      ))}
                  </ScrollView>
                </>
              )}
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Context.Provider>
  );
}
function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <Root />
      </SafeAreaProvider>
    </Provider>
  );
}
registerRootComponent(App);
