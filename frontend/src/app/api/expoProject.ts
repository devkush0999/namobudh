import Constants from "expo-constants";

// Use the ID embedded by EAS for both initial registration and token renewal.
export const expoProjectId: string | undefined =
  Constants.easConfig?.projectId ||
  Constants.expoConfig?.extra?.eas?.projectId ||
  process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim();
