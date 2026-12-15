import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function CommitteeAuthorizationScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="M02">
            <Copy style={ui.flexOnPrimary} value={"अधिकार विनंती पाठवा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.s197}>
          <Action style={ui.iconButton} link={0} to="P01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"समिती अधिकार नोंदणी"} heading />
          <Glyph name="lock" size={18} color={colors.primary} />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.spacedStack}>
            <Glyph name="verified-user" size={16} color={colors.primary} />
            <Copy
              style={ui.flexBody}
              value={
                "ही अधिकार माहिती पूर्णपणे गोपनीय पद्धतीने गोळा केली जाते; ती सार्वजनिक विहार पृष्ठावर दिसणार नाही."
              }
            />
          </View>
          <View style={ui.s392}>
            <View style={ui.compactStack}>
              <Copy
                style={ui.titleSmall}
                value={"पुरावा संदर्भ (अधिकार पत्र क्र.)"}
              />
              <Field index={0} style={ui.s390} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"संस्था / विहार"} />
              <Field index={1} style={ui.s390} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"आयोजक भूमिका"} />
              <Field index={2} style={ui.s390} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"अधिकार मर्यादा"} />
              <Field index={3} style={ui.s390} />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.titleSmall} value={"अधिकार मुदत"} />
                    <Field index={4} style={ui.s391} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.titleSmall} value={"पर्यायी संपर्क"} />
                    <Field index={5} style={ui.s391} />
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
