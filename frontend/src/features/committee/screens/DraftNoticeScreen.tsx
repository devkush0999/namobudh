import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function DraftNoticeScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="M05">
            <Copy style={ui.flexOnPrimary} value={"पुढे जा: प्रकाशक तपासणी"} />
            <Glyph name="arrow-forward" size={16} color={colors.white} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.s197}>
          <Action style={ui.iconButton} link={0} to="M02" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"सूचना मसुदा"} heading />
          <Copy style={ui.s512} value={"खाजगी मसुदा"} />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.section}>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"सत्र / कार्यक्रम"} />
              <Field index={0} style={ui.s390} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"सभागृह"} />
              <Field index={1} style={ui.s390} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"आयोजक"} />
              <Field index={2} style={ui.s390} />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.titleSmall} value={"बोलली जाणारी भाषा"} />
                    <Field index={3} style={ui.s391} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.titleSmall} value={"प्रवेश नियम"} />
                    <Field index={4} style={ui.s391} />
                  </View>
                </View>
              </View>
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"स्थानिक वेळ (IST)"} />
              <Field index={5} style={ui.s390} />
            </View>
          </View>
          <Copy
            style={ui.body}
            value={
              "अपूर्ण मसुदे केवळ समितीच्या कार्यकक्षात खाजगी राहतील; सर्व आवश्यक रकाने भरल्याशिवाय ते सार्वजनिक दिसणार नाहीत."
            }
          />
        </View>
      </View>
    </Screen>
  );
}
