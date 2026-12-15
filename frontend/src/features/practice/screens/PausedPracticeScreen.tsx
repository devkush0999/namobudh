import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Slot } from "../../../components";
export default function PausedPracticeScreen() {
  return (
    <Screen>
      <View style={ui.s212}>
        <View>
          <View style={ui.header}>
            <Action
              style={ui.iconButton}
              link={0}
              to="JP03"
              label={"साधनेकडे परत जा"}
            >
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"साधना थांबवली आहे"} heading />
          </View>
        </View>
        <View style={ui.s499}>
          <View style={ui.s434}>
            <View style={ui.s490}>
              <Glyph name="pause-circle" size={24} color={colors.accentText} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s195} value={"नमो तस्स"} />
              <Copy style={ui.s491} value={"२ / ९"} />
              <Copy style={ui.s433} value={"झालेला वेळ: ०१:१४ मिनिटे"} />
            </View>
            <View style={ui.s494}>
              <Glyph name="smartphone" size={14} color={colors.mutedText} />
              <Copy
                style={ui.s493}
                value={"ही प्रगती फक्त तुमच्या या डिव्हाइसवर सुरक्षित राहते."}
              />
            </View>
          </View>
          <View style={ui.section}>
            <Action style={ui.primaryButton} link={1} to="JP03">
              <Glyph name="play-arrow" size={16} color={colors.white} />
              <Copy style={ui.flexOnPrimary} value={"२ / ९ पासून पुढे सुरू ठेवा"} />
            </Action>
            <Action style={ui.s314} link={2} to="JP05">
              <Glyph name="save" size={16} color={colors.primary} />
              <Copy style={ui.s207} value={"जतन करून पूर्ण करा"} />
            </Action>
            <Action style={ui.s495} index={0}>
              <Glyph name="delete-outline" size={14} color={colors.danger} />
              <Copy style={ui.s421} value={"सध्याची साधना रद्द करा"} />
            </Action>
            <Slot name="discard-confirm">
              <View style={ui.s498}>
                <View style={ui.s251}>
                  <Glyph name="warning" size={16} color={colors.danger} />
                  <View style={ui.compactText}>
                    <Copy style={ui.s428} value={"साधना रद्द करायची का?"} />
                    <Copy
                      style={ui.s429}
                      value={"या सत्राची २ जपांची नोंद जतन केली जाणार नाही."}
                    />
                  </View>
                </View>
                <View style={ui.stack}>
                  <View style={ui.row}>
                    <View style={{ flex: 1 }}>
                      <Action style={ui.s496} index={1}>
                        <Copy style={ui.s318} value={"परत जा"} />
                      </Action>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Action style={ui.s497} link={3} to="JP01">
                        <Copy style={ui.s71} value={"होय, रद्द करा"} />
                      </Action>
                    </View>
                  </View>
                </View>
              </View>
            </Slot>
          </View>
        </View>
      </View>
    </Screen>
  );
}
