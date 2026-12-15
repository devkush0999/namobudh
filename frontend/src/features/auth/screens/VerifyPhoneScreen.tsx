import { demoSignInCompleted } from "../slice";
import { useAppDispatch } from "../../../app/store/hooks";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useApp } from "../../../model";
import {
  AuthButton,
  AuthError,
  AuthInput,
  AuthLayout,
  authStyles,
} from "../components/AuthForm";
import { demoCode, isPhoneNumber, normalizeDigits } from "../validation";

export default function VerifyPhoneScreen() {
  const dispatch = useAppDispatch();
  const { t, v, go } = useApp();
  const phone = v["A01.phone"] || "";
  const hasPhone = isPhoneNumber(phone);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [showCode, setShowCode] = useState(false);
  const editNumber = () => go("A01", { "A01.method": "phone" });

  function verify() {
    if (code !== demoCode) {
      setError(
        t(
          "Enter the six-digit demo code to continue.",
          "पुढे जाण्यासाठी सहा अंकी नमुना कोड टाका.",
        ),
      );
      return;
    }
    dispatch(demoSignInCompleted());
    go(
      "H01D",
      { onboardingVersion: "1", "A01.phone": "", "A01.method": "" },
      true,
    );
  }

  return (
    <AuthLayout
      title={t("Verify your mobile number", "मोबाईल क्रमांक पडताळा")}
      detail={
        hasPhone
          ? t(
              "Enter the demo code for +91 ••••••" + phone.slice(-4) + ".",
              "+91 ••••••" + phone.slice(-4) + " साठी नमुना कोड टाका.",
            )
          : t(
              "Enter a mobile number to start verification.",
              "पडताळणी सुरू करण्यासाठी मोबाईल क्रमांक टाका.",
            )
      }
      note={t("Demo · No SMS is sent.", "नमुना · एसएमएस पाठवला जात नाही.")}
      onBack={editNumber}
    >
      <View style={authStyles.form}>
        {hasPhone ? (
          <>
            <AuthInput
              testID="auth-otp"
              label={t("Six-digit code", "सहा अंकी कोड")}
              keyboardType="number-pad"
              value={code}
              placeholder="000000"
              maxLength={12}
              onChangeText={(value) => {
                setCode(normalizeDigits(value).slice(0, 6));
                setError("");
              }}
              returnKeyType="go"
              onSubmitEditing={verify}
            />
            <AuthError message={error} />
            <AuthButton
              testID="link-1"
              label={t("Verify and continue", "पडताळून पुढे जा")}
              onPress={verify}
            />
            {showCode && (
              <Text style={authStyles.body} accessibilityLiveRegion="polite">
                {t("Demo code", "नमुना कोड")} · {demoCode}
              </Text>
            )}
          </>
        ) : null}
        <View style={authStyles.linkRow}>
          {hasPhone && (
            <Pressable
              testID="auth-show-code"
              accessibilityRole="button"
              onPress={() => setShowCode(!showCode)}
              style={authStyles.link}
            >
              <Text style={authStyles.linkText}>
                {showCode
                  ? t("Hide demo code", "नमुना कोड लपवा")
                  : t("Show demo code", "नमुना कोड पहा")}
              </Text>
            </Pressable>
          )}
          <Pressable
            testID="link-0"
            accessibilityRole="button"
            onPress={editNumber}
            style={authStyles.link}
          >
            <Text style={authStyles.linkText}>
              {hasPhone
                ? t("Change mobile number", "मोबाईल क्रमांक बदला")
                : t("Enter mobile number", "मोबाईल क्रमांक टाका")}
            </Text>
          </Pressable>
        </View>
      </View>
    </AuthLayout>
  );
}
