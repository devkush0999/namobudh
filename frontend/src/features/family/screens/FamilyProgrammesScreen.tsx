import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function FamilyProgrammesScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={4} to="F02">
            <Glyph name="add" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"नवीन कार्यक्रम विनंती करा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.s197}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="P01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"कौटुंबिक कार्यक्रम"} heading />
          </View>
          <View style={ui.s383}>
            <Glyph name="verified" size={14} color={colors.successText} />
            <Copy style={ui.s382} value={"पडताळलेले"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s384}>
            <View style={ui.compactText}>
              <Copy style={ui.caption} value={"आयोजक खाते (+91 ••••••४८१२)"} />
              <Copy
                style={ui.s149}
                value={"येथे केवळ तुमचे मसुदे, प्रलंबित, मंजूर व मागील कार्यक्रम दिसतात."}
              />
            </View>
          </View>
          <View style={ui.section}>
            <Copy style={ui.s385} value={"प्रलंबित व मंजूर कार्यक्रम"} heading />
            <Action style={ui.s256} link={1} to="F05">
              <View style={ui.compactRowLabel}>
                <Copy
                  style={ui.s242}
                  value={"२४ जानेवारी २०२७ • सायं. ५:०० (IST)"}
                />
                <Copy style={ui.s386} value={"समिती प्रतीक्षा"} />
              </View>
              <Copy style={ui.title} value={"स्मृती सभा — कै. वामनराव गजभिये"} />
              <Copy
                style={ui.body}
                value={"त्रिरत्न बुद्ध विहार, इंदोरा, नागपूर • खाजगी निमंत्रण"}
              />
            </Action>
            <Action style={ui.s256} link={2} to="F06">
              <View style={ui.compactRowLabel}>
                <Copy
                  style={ui.s242}
                  value={"२४ जानेवारी २०२७ • सायं. ५:०० (IST)"}
                />
                <Copy style={ui.s387} value={"मंजूर"} />
              </View>
              <Copy style={ui.title} value={"स्मृती सभा (निमंत्रण व्यवस्थापन)"} />
              <Copy style={ui.body} value={"मंजूर पाहुणे • शेअर व आकडेवारी उपलब्ध"} />
            </Action>
            <Action style={ui.s256} link={3} to="F02">
              <View style={ui.compactRowLabel}>
                <Copy style={ui.s247} value={"मसुदा"} />
                <Copy style={ui.s242} value={"पूर्ण करा"} />
              </View>
              <Copy style={ui.title} value={"परित्राण पाठ व भोजन दान"} />
              <Copy style={ui.body} value={"सभागृह निवड बाकी"} />
            </Action>
          </View>
          <View style={ui.section}>
            <Copy style={ui.s389} value={"मागील कार्यक्रम"} heading />
            <View style={ui.s311}>
              <View style={ui.compactRowLabel}>
                <Copy style={ui.s247} value={"१८ ऑक्टोबर २०२६"} />
                <Copy style={ui.s247} value={"पूर्ण झाले"} />
              </View>
              <Copy style={ui.titleSmall} value={"कौटुंबिक धम्म वंदना"} />
              <Copy style={ui.body} value={"शांतीवन बुद्ध विहार, अजनी"} />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
