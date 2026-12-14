import { useEffect, useRef, useState } from "react";
import { BackHandler, Linking, Share, StatusBar } from "react-native";
import { registerRootComponent } from "expo";
import { File, Paths } from "expo-file-system";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import WebView from "react-native-webview";
const html: string = require("./native-ui.js");
const stateFile = new File(Paths.document, "namo-v1.json");
const baseUrl = "https://namo.invalid/";
function source() {
  try {
    if (stateFile.exists) {
      const state = JSON.stringify(JSON.parse(stateFile.textSync())).replace(
        /</g,
        "\\u003c",
      );
      return {
        baseUrl,
        html: html.replace(
          "<head>",
          () => "<head><script>window.initial=" + state + "</script>",
        ),
      };
    }
  } catch {
    console.warn("Could not read local preferences");
  }
  return { html, baseUrl };
}
function App() {
  const [page] = useState(source);
  const ref = useRef<WebView<object>>(null);
  const back = useRef(false);
  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!back.current) return false;
      ref.current?.goBack();
      return true;
    });
    return () => listener.remove();
  }, []);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#faf8f2" }}>
        <StatusBar barStyle="dark-content" />
        <WebView<object>
          ref={ref}
          source={page}
          style={{ backgroundColor: "#faf8f2" }}
          originWhitelist={["https://*", "about:blank"]}
          setSupportMultipleWindows={false}
          onNavigationStateChange={(s) => {
            back.current = s.canGoBack;
          }}
          onShouldStartLoadWithRequest={({ url }) => {
            if (
              url === "about:blank" ||
              url === baseUrl ||
              url.startsWith(baseUrl + "#")
            )
              return true;
            if (
              /^https:\/\/(www\.google\.com|suttacentral\.net|diksha\.gov\.in|mahadbt\.maharashtra\.gov\.in)(\/|$)/.test(
                url,
              )
            )
              void Linking.openURL(url);
            return false;
          }}
          onMessage={({ nativeEvent }) => {
            try {
              const message = JSON.parse(nativeEvent.data);
              if (typeof message.share === "string")
                void Share.share({ message: message.share });
              else if (
                message.state?.values &&
                Array.isArray(message.state.history)
              ) {
                if (!stateFile.exists) stateFile.create();
                stateFile.write(JSON.stringify(message.state));
              }
            } catch {
              console.warn("Unable to process local action");
            }
          }}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
registerRootComponent(App);
