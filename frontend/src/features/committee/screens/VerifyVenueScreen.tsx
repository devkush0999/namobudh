import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function VerifyVenueScreen() {
  return (
    <Screen
      footer={
        <View style={ui.s511}>
          <View style={ui.s99}>
            <View style={{ flex: 1 }}>
              <Action style={ui.s419} link={1} to="M02">
                <Copy style={ui.s60} value={"परत पाठवा"} />
              </Action>
            </View>
            <View style={{ flex: 1 }}>
              <Action style={ui.s510} link={2} to="M02">
                <Copy style={ui.s109} value={"सभागृह मंजूर करा"} />
              </Action>
            </View>
          </View>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="M02" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"सभागृह पडताळणी"} heading />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.card}>
            <Copy style={ui.s51} value={"फक्त सभागृह, वेळ व पावती तपासणी"} />
            <View style={ui.s509}>
              <View style={ui.s507}>
                <Copy style={ui.flexBody} value={"विहार / सभागृह"} />
                <Copy style={ui.s121} value={"त्रिरत्न बुद्ध विहार, इंदोरा"} />
              </View>
              <View style={ui.s508}>
                <Copy style={ui.flexBody} value={"तारीख व वेळ"} />
                <Copy style={ui.s121} value={"२४ जाने २०२७ • सायं. ५:०० (IST)"} />
              </View>
              <View style={ui.s508}>
                <Copy style={ui.flexBody} value={"सभागृह पावती क्र."} />
                <Copy style={ui.s121} value={"TV-२७०१-१९"} />
              </View>
            </View>
          </View>
          <View style={ui.spacedStack}>
            <Glyph name="visibility-off" size={16} color={colors.mutedText} />
            <Copy
              style={ui.flexBody}
              value={"खाजगी पाहुण्यांची यादी व वैयक्तिक तपशील समितीला दिसत नाहीत."}
            />
          </View>
          <View style={ui.s175}>
            <Glyph name="info" size={16} color={colors.accentText} />
            <Copy
              style={ui.s174}
              value={
                "सभागृह मंजुरी दिल्यासही ती सार्वजनिक दिनदर्शिकेत प्रसिद्ध करण्याची परवानगी मानली जाणार नाही."
              }
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
