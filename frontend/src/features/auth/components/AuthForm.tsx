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
  icon,
  onBack,
  children,
}: {
  title: string;
  detail: string;
  icon: "lock-outline" | "verified-user";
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
          <View style={authStyles.emblem}>
            <Glyph name={icon} size={26} />
          </View>
          <Text accessibilityRole="header" style={authStyles.title}>
            {title}
          </Text>
          <Text style={authStyles.body}>{detail}</Text>
        </View>
        <View style={authStyles.notice}>
          <Glyph name="info-outline" size={17} />
          <Text style={authStyles.note}>
            {t(
              "Demo preview. Use sample details. No data is sent to an authentication service.",
              "नमुना आवृत्ती. नमुना माहिती वापरा. कोणत्याही पडताळणी सेवेकडे माहिती पाठवली जात नाही.",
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
  icon,
  testID,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  icon?: ReactNode;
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
      {icon}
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
  page: { flexGrow: 1, padding: spacing.screen, gap: spacing.large },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.medium },
  brand: {
    color: colors.primary,
    fontFamily: fontFamily.display,
    fontSize: fontSize.px22,
  },
  intro: { gap: spacing.small, paddingTop: spacing.small },
  emblem: {
    width: control.primaryHeight,
    height: control.primaryHeight,
    borderRadius: radius.card,
    backgroundColor: colors.accentSurface,
    alignItems: "center",
    justifyContent: "center",
  },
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
  card: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: spacing.large,
    gap: spacing.medium,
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
  },
  secondaryText: { color: colors.primary },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.small,
  },
  note: {
    color: colors.mutedText,
    flex: 1,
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
