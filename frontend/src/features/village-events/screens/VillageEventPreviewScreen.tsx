import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function VillageEventPreviewScreen() {
  return (
    <Screen
      footer={
        <View style={ui.s511}>
          <View style={ui.s99}>
            <View style={{ flex: 1 }}>
              <Action style={ui.s419} link={2} to="VE04">
                <Copy style={ui.s60} value={"माहिती बदला"} />
              </Action>
            </View>
            <View style={{ flex: 1 }}>
              <Action style={ui.s510} link={3} to="VE06">
                <Copy style={ui.s109} value={"तपासणीसाठी पाठवा"} />
              </Action>
            </View>
          </View>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VE04" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"कार्यक्रम पूर्वावलोकन"} heading />
          </View>
          <Action style={ui.s181} link={1} to="VE04">
            <Copy style={ui.s51} value={"बदला"} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s160}>
            <Photo
              index={3}
              label={"सार्वजनिक गाव वाचनालय, सोनगाव"}
              style={ui.s278}
            />
            <View style={ui.s637}>
              <View style={ui.s93}>
                <Copy style={ui.s158} value={"समुदाय आयोजक"} />
                <Copy style={ui.s242} value={"३० जागा उपलब्ध"} />
              </View>
              <View style={ui.compactStack}>
                <Copy style={ui.s45} value={"पुस्तक वाचन मंडळ"} heading />
                <Copy
                  style={ui.body}
                  value={
                    "डॉ. बाबासाहेब आंबेडकर यांच्या विचारांवर आधारित सामूहिक पुस्तक वाचन व शांत चर्चा सत्र."
                  }
                />
              </View>
              <View style={ui.s636}>
                <Copy
                  style={ui.s149}
                  value={"तारीख व वेळ: रविवार, २४ जानेवारी २०२७ • सायं. ५:०० IST"}
                />
                <Copy
                  style={ui.body}
                  value={"ठिकाण: सार्वजनिक गाव वाचनालय, सोनगाव · नागपूर"}
                />
              </View>
            </View>
          </View>
          <View style={ui.s114}>
            <Glyph name="verified-user" size={16} color={colors.primaryDark} />
            <Copy
              style={ui.s113}
              value={
                "तपासणी व मंजुरीनंतरच हा कार्यक्रम सोनगावच्या सार्वजनिक यादीत प्रसिद्ध केला जाईल."
              }
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
