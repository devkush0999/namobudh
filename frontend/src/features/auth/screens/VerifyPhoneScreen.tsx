import { useApp } from "../../../model";
import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function VerifyPhoneScreen() {
  const { t } = useApp();
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="P01">
            <Glyph name="verified-user" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"पडताळणी पूर्ण करा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="A01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"OTP पडताळणी"} heading />
        </View>
        <View style={ui.spaciousPage}>
          <View style={ui.stack}>
            <Copy style={ui.heroTitle} value={"६ अंकी कोड प्रविष्ट करा"} heading />
            <Copy
              style={ui.bodyLarge}
              value={t(
                "Enter 482916 to try verification.",
                "पडताळणी करून पाहण्यासाठी ४८२९१६ प्रविष्ट करा.",
              )}
            />
          </View>
          <View style={ui.row}>
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <View key={index} style={ui.otpCell}>
                <Field index={index} style={ui.otpBox} />
              </View>
            ))}
          </View>
          <View style={ui.section}>
            <View style={ui.compactRowLabel}>
              <Copy
                style={ui.flexBody}
                value={t("Demo verification", "नमुना पडताळणी")}
              />
              <Action style={ui.textButton} index={0}>
                <Copy style={ui.caption} value={t("Show code", "कोड पहा")} />
              </Action>
            </View>
            <View style={ui.spacedStack}>
              <Glyph name="security" size={16} color={colors.mutedText} />
              <Copy
                style={ui.flexBody}
                value={t(
                  "This preview uses a sample code. No SMS is sent.",
                  "या पूर्वावलोकनात नमुना कोड वापरला जातो. एसएमएस पाठवला जात नाही.",
                )}
              />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
