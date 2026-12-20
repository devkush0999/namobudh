import { Platform } from "react-native";
import * as Browser from "expo-web-browser";
import {
  AuthRequest,
  exchangeCodeAsync,
  makeRedirectUri,
  ResponseType,
} from "expo-auth-session";
import {
  request,
  unauthenticated,
  signIn,
  sessionId,
} from "../../app/api/client";
Browser.maybeCompleteAuthSession();
const clientId = Platform.select({
  ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_ID,
  android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_ID,
  web: process.env.EXPO_PUBLIC_GOOGLE_WEB_ID,
});
export const googleEnabled = !!clientId;
const discovery = {
  authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
  tokenEndpoint: "https://oauth2.googleapis.com/token",
};
export async function social(provider: "google" | "apple", link = false) {
  const actor = sessionId();
  const { nonce } = link
    ? await request<{ nonce: string }>("auth/link/social/challenge", "POST", {
        provider,
      })
    : await unauthenticated<{ nonce: string }>("auth/social/challenge", {
        provider,
      });
  let id_token: string | null | undefined;
  if (provider === "apple") {
    const Apple = await import("expo-apple-authentication");
    id_token = (
      await Apple.signInAsync({
        nonce,
        requestedScopes: [Apple.AppleAuthenticationScope.EMAIL],
      })
    ).identityToken;
  } else if (clientId) {
    const redirectUri = makeRedirectUri({ scheme: "namobudha", path: "oauth" });
    const attempt = new AuthRequest({
      clientId,
      redirectUri,
      responseType: ResponseType.Code,
      scopes: ["openid", "email"],
      usePKCE: true,
      extraParams: { nonce },
    });
    const result = await attempt.promptAsync(discovery);
    if (result.type === "success" && attempt.codeVerifier) {
      const tokens = await exchangeCodeAsync(
        {
          clientId,
          code: result.params.code,
          redirectUri,
          extraParams: { code_verifier: attempt.codeVerifier },
        },
        discovery,
      );
      id_token = tokens.idToken;
    }
  }
  if (!id_token) throw new Error("Sign-in cancelled or unavailable.");
  if (link && actor !== sessionId()) throw new Error("Session changed.");
  if (link)
    return request("auth/link/social/confirm", "POST", { provider, id_token });
  return signIn("auth/" + provider, { id_token });
}
