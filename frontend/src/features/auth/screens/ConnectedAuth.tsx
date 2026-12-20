import { useState } from "react";
import { Platform, View, Pressable, Text } from "react-native";
import { useApp } from "../../../model";
import { useAppSelector } from "../../../app/store/hooks";
import { useCommand } from "../../../app/api/hooks";
import { signIn, unauthenticated, restore } from "../../../app/api/client";
import {
  AuthLayout,
  AuthButton,
  AuthInput,
  authStyles,
} from "../components/AuthForm";
import { isEmail, isPhoneNumber, normalizeDigits } from "../validation";
import { social, googleEnabled } from "../social";

type Mode =
  | "login"
  | "register"
  | "verify"
  | "phone"
  | "otp"
  | "forgot"
  | "reset";
export function ConnectedAuth() {
  const { t, v, go, notify } = useApp();
  const [mode, change] = useState<Mode>(
    v["A01.mode"] === "signUp" ? "register" : "login",
  );
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [code, setCode] = useState(""),
    [phone, setPhone] = useState(""),
    [repeat, setRepeat] = useState("");
  const { run, busy } = useCommand();
  const restoreError = useAppSelector((s) => s.remote.restoreError);
  const mobile = mode === "phone" || mode === "otp";
  const next = (m: Mode) => {
    setCode("");
    setRepeat("");
    setPassword("");
    change(m);
  };
  const done = () =>
    go("H01D", { onboardingVersion: "1", "A01.mode": "" }, true);
  const title = {
    login: t("Sign in", "साइन इन करा"),
    register: t("Create account", "खाते तयार करा"),
    verify: t("Verify email", "ईमेल पडताळा"),
    phone: t("Send OTP", "OTP पाठवा"),
    otp: t("Verify OTP", "OTP पडताळा"),
    forgot: t("Send reset code", "कोड पाठवा"),
    reset: t("Reset password", "पासवर्ड बदला"),
  }[mode];
  function submit() {
    if (busy) return;
    const address = email.trim();
    if ((mobile && !isPhoneNumber(phone)) || (!mobile && !isEmail(address)))
      return notify(
        t("Check your email or phone number.", "ईमेल किंवा क्रमांक तपासा."),
      );
    if (
      (mode === "register" || mode === "reset" || mode === "verify") &&
      (password.length < 15 || password.length > 128)
    )
      return notify(t("Use 15–128 characters.", "१५ ते १२८ अक्षरे वापरा."));
    if ((mode === "register" || mode === "reset") && password !== repeat)
      return notify(t("Passwords must match.", "पासवर्ड जुळत नाहीत."));
    const credentials = { email: address, password };
    void run(
      async () => {
        switch (mode) {
          case "phone":
            await unauthenticated("auth/mobile/otp/request", {
              phone_number: phone,
            });
            next("otp");
            return;
          case "otp":
            await signIn("auth/mobile/otp/verify", {
              phone_number: phone,
              otp: code,
            });
            break;
          case "register":
            await unauthenticated("auth/register", credentials);
            change("verify");
            await unauthenticated("auth/email-verification/request", {
              email: address,
            });
            return;
          case "verify":
            await unauthenticated("auth/verify-email", {
              ...credentials,
              token: code.trim(),
            });
            break;
          case "forgot":
            await unauthenticated("auth/forgot-password", { email: address });
            next("reset");
            return;
          case "reset":
            await unauthenticated("auth/reset-password", {
              email: address,
              token: code.trim(),
              new_password: password,
            });
            next("login");
            notify(t("Password changed", "पासवर्ड बदलला"));
            return;
        }
        if (!mobile) await signIn("auth/login", credentials);
      },
      () => {
        if (["login", "verify", "otp"].includes(mode)) done();
      },
      false,
    );
  }
  const link = (label: string, m: Mode) => (
    <Pressable disabled={busy} style={authStyles.link} onPress={() => next(m)}>
      <Text style={authStyles.linkText}>{label}</Text>
    </Pressable>
  );
  return (
    <AuthLayout
      title={title}
      note={
        mode === "otp"
          ? t("Enter the six-digit SMS code.", "एसएमएसमधील सहा अंकी कोड भरा.")
          : mode === "verify" || mode === "reset"
            ? t("Paste the token from your email.", "ईमेलमधील टोकन भरा.")
            : t("Your Namo Budha account", "तुमचे नमो बुद्ध खाते")
      }
      onBack={mode === "login" ? undefined : () => next("login")}
    >
      <View style={authStyles.form} pointerEvents={busy ? "none" : "auto"}>
        {restoreError && (
          <AuthButton
            secondary
            label={t("Retry previous session", "पुन्हा प्रयत्न करा")}
            onPress={() =>
              void run(restore, (id) => {
                if (id) done();
              })
            }
          />
        )}
        {mobile ? (
          <AuthInput
            label={t("Mobile number (+91)", "मोबाईल क्रमांक (+91)")}
            keyboardType="phone-pad"
            editable={mode === "phone"}
            value={phone}
            onChangeText={(s) =>
              setPhone(
                normalizeDigits(s)
                  .replace(/^91(?=\d{10}$)/, "")
                  .slice(0, 10),
              )
            }
          />
        ) : (
          <AuthInput
            testID="auth-email"
            label={t("Email", "ईमेल")}
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
        )}
        {["verify", "reset", "otp"].includes(mode) && (
          <AuthInput
            label={mode === "otp" ? "OTP" : t("Email token", "ईमेल टोकन")}
            value={code}
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={(x) =>
              setCode(mobile ? normalizeDigits(x).slice(0, 6) : x)
            }
          />
        )}
        {!mobile && mode !== "forgot" && (
          <AuthInput
            testID="auth-password"
            secureTextEntry
            label={t("Password", "पासवर्ड")}
            placeholder={
              mode === "login" ? "" : t("15–128 characters", "१५ ते १२८ अक्षरे")
            }
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={submit}
          />
        )}
        {(mode === "register" || mode === "reset") && (
          <AuthInput
            secureTextEntry
            label={t("Confirm password", "पासवर्ड पुन्हा टाका")}
            value={repeat}
            onChangeText={setRepeat}
          />
        )}
        <AuthButton
          testID="auth-email-submit"
          label={busy ? t("Please wait…", "कृपया थांबा…") : title}
          onPress={submit}
        />
        {mode === "login" && (
          <>
            <AuthButton
              secondary
              label={t("Continue with mobile OTP", "मोबाईल OTP वापरा")}
              onPress={() => next("phone")}
            />
            {googleEnabled && (
              <AuthButton
                secondary
                label="Google"
                onPress={() => void run(() => social("google"), done)}
              />
            )}
            {Platform.OS === "ios" && (
              <AuthButton
                secondary
                label={t("Sign in with Apple", "Apple वापरा")}
                onPress={() => void run(() => social("apple"), done)}
              />
            )}
            {link(t("Forgot password?", "पासवर्ड विसरलात?"), "forgot")}
            {link(t("Create an account", "खाते तयार करा"), "register")}
            {link(
              t("Already have a verification code?", "पडताळणी कोड आहे?"),
              "verify",
            )}
          </>
        )}
        {mode === "otp" &&
          link(
            t("Change number or resend", "क्रमांक बदला किंवा पुन्हा पाठवा"),
            "phone",
          )}
        {mode === "verify" && (
          <AuthButton
            secondary
            label={t("Resend email", "ईमेल पुन्हा पाठवा")}
            onPress={() =>
              void run(
                () =>
                  unauthenticated("auth/email-verification/request", {
                    email: email.trim(),
                  }),
                () => notify(t("Check your inbox", "ईमेल तपासा")),
              )
            }
          />
        )}
      </View>
    </AuthLayout>
  );
}
