import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function NotificationPermissionScreen() {
  return (
    <Screen>
      <View style={ui.s212}>
        <View style={ui.s200}>
          <View style={ui.s197}>
            <View style={ui.s89}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </View>
            <Copy style={ui.s305} value={"कार्यक्रम तपशील"} />
            <View style={ui.s89}>
              <Glyph name="share" size={18} color={colors.text} />
            </View>
          </View>
          <View style={ui.s306}>
            <View style={ui.s220}>
              <Photo index={10} label={""} style={ui.s278} />
            </View>
            <Copy
              style={ui.heroTitle}
              value={"धम्मदेसना आणि सामूहिक वंदना"}
              heading
            />
          </View>
        </View>
        <View style={ui.s201} />
        <View style={ui.s290}>
          <View style={ui.s202} />
          <View style={ui.s281}>
            <View style={ui.s310}>
              <View style={ui.s315}>
                <Glyph
                  name="notifications-paused"
                  size={20}
                  color={colors.dangerText}
                />
              </View>
              <View style={ui.compactText}>
                <Copy
                  style={ui.heading}
                  value={"सूचना परवानगी बंद आहे"}
                  heading
                  name="sheet-title"
                />
                <Copy
                  style={ui.body}
                  value={
                    "डिव्हाइसवर परवानगी नसल्याने वेळेचे स्मरणपत्र पाठवता येणार नाही."
                  }
                />
              </View>
            </View>
            <Action style={ui.s280} link={0} to="E01" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.spacedStack}>
            <Glyph name="info" size={16} color={colors.mutedText} />
            <Copy
              style={ui.flexBody}
              value={
                "सेटिंग्जमधून परवानगी सुरू करून पुन्हा तपासा, किंवा केवळ “जतन केलेले” यादीत कार्यक्रम ठेवा."
              }
            />
          </View>
          <View style={ui.stack}>
            <Action style={ui.primaryButton} index={0}>
              <Glyph name="settings" size={16} color={colors.white} />
              <Copy
                style={ui.flexOnPrimary}
                value={"सेटिंग्ज उघडा व पुन्हा तपासा"}
              />
            </Action>
            <Action style={ui.s314} link={1} to="H01D">
              <Glyph name="bookmark-add" size={16} color={colors.primary} />
              <Copy style={ui.s207} value={"केवळ यादीत जतन करा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
