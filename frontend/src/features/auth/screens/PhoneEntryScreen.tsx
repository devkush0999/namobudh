import { useApp } from "../../../model";
import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function PhoneEntryScreen() {
  const { t } = useApp();
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="A02">
            <Copy
              style={ui.flexOnPrimary}
              value={t("Continue to demo verification", "नमुना पडताळणीकडे जा")}
            />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="P01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"मोबाईल क्रमांक पडताळणी"} heading />
        </View>
        <View style={ui.spaciousPage}>
          <View style={ui.stack}>
            <Copy
              style={ui.heroTitle}
              value={"संरक्षित क्रियेसाठी साइन इन करा"}
              heading
            />
            <Copy
              style={ui.bodyLarge}
              value={t(
                "Use a sample 10-digit Indian phone number to try this flow.",
                "हा प्रवाह वापरून पाहण्यासाठी नमुना १० अंकी भारतीय मोबाईल क्रमांक वापरा.",
              )}
            />
          </View>
          <View style={ui.compactStack}>
            <Copy style={ui.titleSmall} value={"मोबाईल क्रमांक"} />
            <View style={ui.inputGroup}>
              <Copy style={ui.fixedTitle} value={"+91"} />
              <Copy style={ui.flexSeparator} value={"|"} />
              <Field index={0} style={ui.plainInput} />
            </View>
            <Copy
              style={ui.body}
              value={"केवळ १० अंकी क्रमांक स्वीकारला जातो; चुकीची लांबी नाकारली जाईल."}
              name="phone-hint"
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
