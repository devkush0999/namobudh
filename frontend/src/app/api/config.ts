import { Platform } from "react-native";
const configured = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "");
export const demo = process.env.EXPO_PUBLIC_DEMO === "true";
export const baseURL =
  configured ||
  (__DEV__
    ? "http://" +
      (Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1") +
      ":8082/v1"
    : "");
export const validServer =
  /^https:\/\/[^/]+\/v1$/.test(baseURL) ||
  (__DEV__ && /^http:\/\/[^/]+\/v1$/.test(baseURL)) ||
  (Platform.OS === "web" && baseURL === "/v1");
