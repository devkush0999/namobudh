import { useState, type ReactNode } from "react";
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
  theme,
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
  onBack?: () => void;
  children: ReactNode;
}) {
  const { t } = useApp();
  return (
    <Screen>
      <View style={authStyles.page}>
        <View style={authStyles.header}>
          {onBack && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Back", "मागे जा")}
              onPress={onBack}
              style={[ui.iconButton, authStyles.back]}
            >
              <Glyph name="arrow-back" size={20} />
            </Pressable>
          )}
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
  onFocus,
  onBlur,
  ...props
}: TextInputProps & {
  label: string;
  leading?: ReactNode;
  trailing?: ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={authStyles.field}>
      <Text style={authStyles.label}>{label}</Text>
      <View style={[authStyles.inputRow, focused && authStyles.inputFocused]}>
        {leading}
        <TextInput
          {...props}
          accessibilityLabel={label}
          placeholderTextColor={theme.field.placeholder}
          style={authStyles.input}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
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
        pressed && { opacity: theme.button.pressedOpacity },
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
  page: {
    flexGrow: 1,
    backgroundColor: theme.screen.auth,
    padding: spacing.screen,
    gap: spacing.medium,
  },
  back: { borderColor: theme.border.strong },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.medium },
  brand: theme.text.brand,
  intro: { gap: spacing.small, paddingTop: spacing.small },
  title: theme.text.display,
  body: { ...theme.text.body, flexShrink: 1 },
  form: { gap: spacing.small },
  linkRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    columnGap: spacing.medium,
  },
  field: { gap: spacing.xsmall },
  label: theme.text.label,
  inputRow: {
    ...theme.field.base,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.small,
    paddingHorizontal: spacing.medium,
  },
  inputFocused: theme.field.focused,
  input: {
    outlineWidth: 0,
    flex: 1,
    minWidth: 0,
    minHeight: control.fieldHeight,
    paddingVertical: spacing.small,
    color: colors.text,
    fontFamily: fontFamily.regular,
    fontSize: fontSize.px16,
  },
  buttonText: {
    ...theme.button.text.onPrimary,
    textAlign: "center",
    flexShrink: 1,
  },
  secondary: {
    ...theme.button.secondary,
    width: "auto",
    flex: 1,
    minHeight: control.touchTarget,
    paddingHorizontal: spacing.small,
  },
  secondaryText: theme.button.text.onSecondary,
  note: theme.text.caption,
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
  linkText: { ...theme.text.link, textAlign: "center" },
});
