import { demoSignInCompleted } from "../slice";
import { useAppDispatch } from "../../../app/store/hooks";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Glyph } from "../../../components";
import { useApp } from "../../../model";
import {
  colors,
  control,
  fontFamily,
  fontSize,
  radius,
  spacing,
} from "../../../theme";
import {
  AuthButton,
  AuthError,
  AuthInput,
  AuthLayout,
  authStyles,
} from "../components/AuthForm";
import type { AuthMethod, EmailMode, SocialProvider } from "../types";
import { isEmail, isPhoneNumber, normalizeDigits } from "../validation";

export default function AuthEntryScreen() {
  const dispatch = useAppDispatch();
  const { t, v, go, confirm, set } = useApp();
  const [method, setMethod] = useState<AuthMethod>(
    v["A01.method"] === "phone" ? "phone" : "email",
  );
  const requestedMode = v["A01.mode"];
  const [mode, setMode] = useState<EmailMode>(
    requestedMode === "signUp" ? "signUp" : "signIn",
  );
  useEffect(() => {
    if (requestedMode) set({ "A01.mode": "" });
  }, [requestedMode, set]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [phone, setPhone] = useState(v["A01.phone"] || "");
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState("");
  const creating = mode === "signUp";

  function finishPreview() {
    dispatch(demoSignInCompleted());
    go("P01", { "A01.method": "", "A01.phone": "" }, true);
  }

  function submit() {
    setError("");
    if (method === "phone") {
      if (!isPhoneNumber(phone)) {
        setError(
          t(
            "Enter a valid 10-digit Indian mobile number.",
            "भारतातील वैध १० अंकी मोबाईल क्रमांक टाका.",
          ),
        );
        return;
      }
      go("A02", { "A01.method": "phone", "A01.phone": phone });
      return;
    }
    if (!isEmail(email)) {
      setError(t("Enter a valid email address.", "वैध ईमेल पत्ता टाका."));
    } else if (password.length < 8 || !password.trim()) {
      setError(
        t(
          "Use at least 8 characters for the password.",
          "पासवर्डमध्ये किमान ८ अक्षरे वापरा.",
        ),
      );
    } else if (creating && password !== confirmation) {
      setError(t("The passwords need to match.", "दोन्ही पासवर्ड सारखे असावेत."));
    } else {
      finishPreview();
    }
  }

  function switchMethod(value: AuthMethod) {
    if (value === method) return;
    setMethod(value);
    setError("");
    setPassword("");
    setConfirmation("");
    setRevealed(false);
  }

  function previewProvider(provider: SocialProvider) {
    confirm(
      t(
        "Try the " +
          provider +
          " sign-in preview? This will open a local demo account.",
        provider + " साइन इनचा नमुना वापरायचा? या उपकरणावर नमुना खाते उघडेल.",
      ),
      finishPreview,
    );
  }

  return (
    <AuthLayout
      title={
        creating && method === "email"
          ? t("Create an account", "खाते तयार करा")
          : t("Welcome to Namo Budha", "नमो बुद्धमध्ये स्वागत")
      }
      detail={t(
        "Sign in to access your profile and saved activity.",
        "प्रोफाइल आणि जतन केलेले उपक्रम पाहण्यासाठी साइन इन करा.",
      )}
      icon="lock-outline"
      onBack={() => go("P01", { "A01.phone": "", "A01.method": "" })}
    >
      <View style={styles.methods}>
        {(["email", "phone"] as const).map((item) => {
          const active = item === method;
          return (
            <Pressable
              key={item}
              testID={"auth-method-" + item}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => switchMethod(item)}
              style={[styles.method, active && styles.selected]}
            >
              <Glyph
                name={item === "email" ? "mail-outline" : "phone-iphone"}
                size={16}
                color={active ? colors.white : colors.primary}
              />
              <Text
                style={[styles.methodLabel, active && styles.selectedLabel]}
              >
                {item === "email"
                  ? t("Email", "ईमेल")
                  : t("Mobile OTP", "मोबाईल OTP")}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={authStyles.card}>
        {method === "phone" ? (
          <>
            <AuthInput
              testID="auth-phone"
              label={t("Mobile number", "मोबाईल क्रमांक")}
              keyboardType="phone-pad"
              placeholder="98765 43210"
              maxLength={14}
              value={phone}
              onChangeText={(value) => {
                setPhone(normalizeDigits(value).slice(0, 10));
                setError("");
              }}
              leading={<Text style={authStyles.label}>+91</Text>}
              returnKeyType="go"
              onSubmitEditing={submit}
            />
            <Text style={authStyles.body}>
              {t(
                "Use a sample Indian mobile number to try the OTP flow.",
                "OTP चा प्रवाह वापरून पाहण्यासाठी नमुना भारतीय मोबाईल क्रमांक टाका.",
              )}
            </Text>
          </>
        ) : (
          <>
            <AuthInput
              testID="auth-email"
              label={t("Email address", "ईमेल पत्ता")}
              keyboardType="email-address"
              placeholder="you@example.com"
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={254}
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setError("");
              }}
            />
            <AuthInput
              testID="auth-password"
              label={t("Password", "पासवर्ड")}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={128}
              secureTextEntry={!revealed}
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setError("");
              }}
              returnKeyType={creating ? "next" : "go"}
              onSubmitEditing={creating ? undefined : submit}
              trailing={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    revealed
                      ? t("Hide password", "पासवर्ड लपवा")
                      : t("Show password", "पासवर्ड दाखवा")
                  }
                  onPress={() => setRevealed(!revealed)}
                  style={styles.passwordToggle}
                >
                  <Glyph
                    name={revealed ? "visibility-off" : "visibility"}
                    size={20}
                  />
                </Pressable>
              }
            />
            {creating && (
              <AuthInput
                testID="auth-confirm-password"
                label={t("Confirm password", "पासवर्ड पुन्हा टाका")}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={128}
                value={confirmation}
                onChangeText={(value) => {
                  setConfirmation(value);
                  setError("");
                }}
                returnKeyType="go"
                onSubmitEditing={submit}
              />
            )}
          </>
        )}
        <AuthError message={error} />
        <AuthButton
          testID={method === "phone" ? "link-1" : "auth-email-submit"}
          label={
            method === "phone"
              ? t("Continue to OTP", "OTP कडे जा")
              : creating
                ? t("Create demo account", "नमुना खाते तयार करा")
                : t("Sign in to demo", "नमुना खात्यात साइन इन करा")
          }
          onPress={submit}
        />
        {method === "email" && (
          <Pressable
            testID="auth-email-mode"
            accessibilityRole="button"
            style={authStyles.link}
            onPress={() => {
              setMode(creating ? "signIn" : "signUp");
              setPassword("");
              setConfirmation("");
              setRevealed(false);
              setError("");
            }}
          >
            <Text style={authStyles.linkText}>
              {creating
                ? t("Already have an account? Sign in", "खाते आहे? साइन इन करा")
                : t("New here? Create an account", "नवीन आहात? खाते तयार करा")}
            </Text>
          </Pressable>
        )}
      </View>
      {method === "email" && (
        <View style={styles.providers}>
          <Text style={styles.providerHeading}>
            {t("Try another sign-in method", "साइन इनचा दुसरा मार्ग वापरून पहा")}
          </Text>
          <AuthButton
            testID="auth-google"
            secondary
            label={t("Continue with Google", "Google सह पुढे जा")}
            onPress={() => previewProvider("Google")}
          />
          <AuthButton
            testID="auth-apple"
            secondary
            label={t("Continue with Apple", "Apple सह पुढे जा")}
            onPress={() => previewProvider("Apple")}
          />
        </View>
      )}
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  passwordToggle: {
    width: control.touchTarget,
    minHeight: control.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  methods: {
    flexDirection: "row",
    gap: spacing.xsmall,
    padding: spacing.xsmall,
    borderRadius: radius.control,
    backgroundColor: colors.mutedSurface,
  },
  method: {
    flex: 1,
    minHeight: control.touchTarget,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xsmall,
    flexDirection: "row",
    padding: spacing.small,
    borderRadius: radius.control,
  },
  selected: { backgroundColor: colors.primary },
  methodLabel: {
    color: colors.primary,
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px13,
    flexShrink: 1,
  },
  selectedLabel: { color: colors.white },
  providers: { gap: spacing.small },
  providerHeading: {
    color: colors.mutedText,
    fontFamily: fontFamily.medium,
    fontSize: fontSize.px13,
    textAlign: "center",
  },
});
