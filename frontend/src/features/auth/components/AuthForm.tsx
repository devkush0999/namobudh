import type { ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { Screen, Glyph } from "../../../components";
import { useApp } from "../../../model";
import {
  colors,
  control,
  fontFamily,
  fontSize,
  lineHeight,
  radius,
  spacing,
} from "../../../theme";
import { ui } from "../../../styles";

export function AuthLayout({
  title,
  detail,
  note,
  onBack,
  children,
}: {
  title: string;
  detail?: string;
  note?: string;
  onBack: () => void;
  children: ReactNode;
}) {
  const { t } = useApp();
  return (
    <Screen>
      <View style={authStyles.page}>
        <View style={authStyles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Back", "मागे जा")}
            onPress={onBack}
            style={ui.iconButton}
          >
            <Glyph name="arrow-back" size={20} />
          </Pressable>
          <Text style={authStyles.brand}>Namo Budha</Text>
        </View>
        <View style={authStyles.intro}>
          <Text accessibilityRole="header" style={authStyles.title}>
            {title}
          </Text>
          {detail && <Text style={authStyles.body}>{detail}</Text>}
          <Text style={authStyles.note}>
            {note ??
              t(
                "Demo · Use sample details.",
                "नमुना · उदाहरणातील माहिती वापरा.",
              )}
          </Text>
        </View>
        {children}
      </View>
    </Screen>
  );
}

export function AuthInput({
  label,
  leading,
  trailing,
  ...props
}: TextInputProps & {
  label: string;
  leading?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <View style={authStyles.field}>
      <Text style={authStyles.label}>{label}</Text>
      <View style={authStyles.inputRow}>
        {leading}
        <TextInput
          {...props}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          style={authStyles.input}
        />
        {trailing}
      </View>
    </View>
  );
}

export function AuthButton({
  label,
  onPress,
  secondary,
  testID,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        ui.primaryButton,
        secondary && authStyles.secondary,
        pressed && { opacity: control.pressedOpacity },
      ]}
    >
      <Text
        style={[authStyles.buttonText, secondary && authStyles.secondaryText]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function AuthError({ message }: { message: string }) {
  return message ? (
    <Text accessibilityRole="alert" style={authStyles.error}>
      {message}
    </Text>
  ) : null;
}

export const authStyles = StyleSheet.create({
  page: { flexGrow: 1, padding: spacing.screen, gap: spacing.medium },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.medium },
  brand: {
    color: colors.primary,
    fontFamily: fontFamily.display,
    fontSize: fontSize.px22,
  },
  intro: { gap: spacing.small, paddingTop: spacing.small },
  title: {
    color: colors.text,
    fontFamily: fontFamily.bold,
    fontSize: fontSize.px26,
    lineHeight: lineHeight.px34,
  },
  body: {
    color: colors.mutedText,
    fontFamily: fontFamily.regular,
    fontSize: fontSize.px14,
    lineHeight: lineHeight.px21,
    flexShrink: 1,
  },
  form: { gap: spacing.small },
  linkRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    columnGap: spacing.medium,
  },
  field: { gap: spacing.xsmall },
  label: {
    color: colors.text,
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px14,
    lineHeight: lineHeight.px20,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.small,
    minHeight: control.fieldHeight,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.strongBorder,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.medium,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: control.fieldHeight,
    paddingVertical: spacing.small,
    color: colors.text,
    fontFamily: fontFamily.regular,
    fontSize: fontSize.px16,
  },
  buttonText: {
    color: colors.white,
    fontFamily: fontFamily.semibold,
    fontSize: fontSize.px14,
    lineHeight: lineHeight.px20,
    textAlign: "center",
    flexShrink: 1,
  },
  secondary: {
    backgroundColor: colors.white,
    borderColor: colors.strongBorder,
    borderWidth: 1,
    width: "auto",
    flex: 1,
    minHeight: control.touchTarget,
    paddingHorizontal: spacing.small,
  },
  secondaryText: { color: colors.primary },
  note: {
    color: colors.mutedText,
    fontFamily: fontFamily.regular,
    fontSize: fontSize.px12,
    lineHeight: lineHeight.px20,
  },
  error: {
    color: colors.dangerText,
    backgroundColor: colors.dangerSurface,
    borderRadius: radius.control,
    padding: spacing.medium,
    fontFamily: fontFamily.medium,
    fontSize: fontSize.px14,
  },
  link: {
    minHeight: control.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  linkText: {
    color: colors.primary,
    fontFamily: fontFamily.semibold,
    textAlign: "center",
    fontSize: fontSize.px14,
  },
});
