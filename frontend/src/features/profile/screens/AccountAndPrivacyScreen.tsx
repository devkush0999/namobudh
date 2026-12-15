import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function AccountAndPrivacyScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="P01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"खाते आणि गोपनीयता"} heading />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s298}>
            <View style={ui.compactText}>
              <Copy style={ui.caption} value={"नोंदणीकृत मोबाईल क्रमांक"} />
              <Copy style={ui.title} value={"+91 ••••••४८१२"} />
            </View>
            <View style={ui.s383}>
              <Glyph name="verified" size={14} color={colors.successText} />
              <Copy style={ui.s382} value={"पडताळलेले"} />
            </View>
          </View>
          <View style={ui.card}>
            <View style={ui.compactStack}>
              <Copy style={ui.title} value={"साइन आउट"} heading />
              <Copy
                style={ui.body}
                value={
                  "साइन आउट केल्यास संरक्षित दृश्ये व वैयक्तिक जतन केलेली माहिती या डिव्हाइसवरून साफ केली जाईल."
                }
              />
            </View>
            <Action style={ui.s314} link={1} to="P01">
              <Glyph name="logout" size={16} color={colors.primary} />
              <Copy style={ui.s207} value={"साइन आउट करा"} />
            </Action>
          </View>
          <View style={ui.s570}>
            <View style={ui.compactStack}>
              <Copy style={ui.s569} value={"खाते काढून टाकण्याची विनंती"} heading />
              <Copy
                style={ui.body}
                value={
                  "खाते व सर्व वैयक्तिक नोंदी कायमस्वरूपी काढण्यासाठी मोबाईल क्रमांकाची पुन्हा पडताळणी (Re-verify) आवश्यक आहे. त्यानंतर तुम्हाला पावती क्रमांक दिला जाईल."
                }
              />
            </View>
            <Action style={ui.s314} link={2} to="A01">
              <Glyph name="delete-forever" size={16} color={colors.danger} />
              <Copy style={ui.s313} value={"पडताळणी करून खाते काढा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
