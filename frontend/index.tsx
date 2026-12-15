import { colors, fontFamily, fontSize, fontAssets } from "./src/theme";
import { photoKeys, removePhotos } from "./src/media";
import { resetAlerts } from "./src/reminders";
import { useReducer } from "react";
import { empty, migrate, reduceLedger } from "./src/records";
import { registerRootComponent } from "expo";
import { useFonts } from "expo-font";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import {
  Linking,
  ActivityIndicator,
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
  type Session,
  type Values,
  isRoute,
  persisted,
  titles,
} from "./src/model";
import { parseSiteLink } from "./src/siteLinks";
import { screens } from "./src/routes";
const key = "namo.native.v1";
const web = Platform.OS === "web";
function current(): Route {
  const h = web ? window.location.hash.slice(1) : "";
  return isRoute(h) ? h : "H01D";
}
function Root() {
  const [fonts, error] = useFonts(fontAssets);
  const [ledger, dispatch] = useReducer(reduceLedger, empty);
  const previous = useRef(new Set<string>());
  const writes = useRef(Promise.resolve());
  const [v, update] = useState<Values>({}),
    [sessions, log] = useState<Session[]>([]),
    [ready, readySet] = useState(false);
  const [stack, push] = useState<Route[]>([current()]);
  const [toast, message] = useState(""),
    [show, open] = useState(false),
    [query, search] = useState("");
  const [prompt, ask] = useState<{ text: string; action: () => void }>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const id = stack[stack.length - 1],
    Page = screens[id];
  const data = model(id, v),
    { t, title } = data;
  function notify(s: string) {
    message(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => message(""), 2200);
  }
  function set(changes: Values) {
    update((prev) => ({ ...prev, ...changes }));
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
    AsyncStorage.getItem(key)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.v && Array.isArray(parsed.sessions)) {
            dispatch({
              type: "replace",
              data: parsed.ledger ?? migrate(parsed.v),
            });
            update(parsed.v);
            log(parsed.sessions);
          }
        }
      })
      .catch(() => notify("Local data unavailable"))
      .finally(() => readySet(true));
  }, []);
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
      .catch(() => {});
    return () => {
      disposed = true;
      sub.remove();
    };
  }, [ready]);
  useEffect(() => {
    if (ready)
      writes.current = writes.current
        .then(async () => {
          await AsyncStorage.setItem(
            key,
            JSON.stringify({ v: persisted(v), sessions, ledger }),
          );
          const keys = photoKeys(ledger, v);
          await removePhotos(previous.current, keys);
          previous.current = keys;
        })
        .catch(() => message(t("Changes not saved", "बदल जतन झाले नाहीत")));
  }, [v, sessions, ready, ledger]);
  useEffect(() => {
    if (web) {
      document.title = title(id) + " · Namo Budha";
      document.documentElement.lang = data.en ? "en" : "mr";
    }
    const sync = () => push([current()]);
    if (web) window.addEventListener("popstate", sync);
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (id === "H01D") return false;
      if (id === "JP03") go("JP04");
      else back();
      return true;
    });
    return () => {
      sub.remove();
      if (web) window.removeEventListener("popstate", sync);
    };
  }, [stack, v.lang]);
  const m: AppModel = {
    ...data,
    ledger,
    dispatch,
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
      resetAlerts();
      update({ lang: v.lang });
      log([]);
      dispatch({ type: "replace", data: empty });
      go("H01D", {}, true);
    },
    clear: () => log([]),
    finish: (seconds, count) => {
      if (seconds || count)
        log((old) =>
          [
            {
              date: Date.now(),
              seconds,
              count,
              mode: data.mode,
              goal: data.goal,
            },
            ...old,
          ].slice(0, 200),
        );
      go("JP05", { seconds: "0", count: "0" }, true);
    },
  };
  if (!ready || (!fonts && !error))
    return <ActivityIndicator style={{ flex: 1 }} />;
  return (
    <Context.Provider value={m}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.border }}>
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{
            flex: 1,
            width: "100%",
            maxWidth: id.startsWith("W") ? 1100 : 448,
            alignSelf: "center",
            backgroundColor: colors.canvas,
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
    <SafeAreaProvider>
      <Root />
    </SafeAreaProvider>
  );
}
registerRootComponent(App);
