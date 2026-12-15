import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function RequestVenueCheckScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="F03">
            <Copy style={ui.flexOnPrimary} value={"पुढे जा: निमंत्रित वर्ग"} />
            <Glyph name="arrow-forward" size={16} color={colors.white} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="F01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"सभागृह तपासणी विनंती"} heading />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s392}>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"विहार / सभागृह"} />
              <Field index={0} style={ui.s390} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"परिसर (नागपूर)"} />
              <Field index={1} style={ui.s390} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"कार्यक्रमाचे नाव"} />
              <Field index={2} style={ui.s390} />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.titleSmall} value={"तारीख (भविष्यातील)"} />
                    <Field index={3} style={ui.s391} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.titleSmall} value={"वेळ (IST)"} />
                    <Field index={4} style={ui.s391} />
                  </View>
                </View>
              </View>
            </View>
            <View style={ui.compactStack}>
              <Copy
                style={ui.titleSmall}
                value={"खाजगी सभागृह संदर्भ (पावती क्र.)"}
              />
              <Field index={5} style={ui.s390} />
              <Copy
                style={ui.body}
                value={
                  "हा संदर्भ फक्त समितीच्या तपासणीसाठी आहे; पाहुण्यांना दिसणार नाही."
                }
              />
            </View>
          </View>
          <View style={ui.s175}>
            <Glyph name="fact-check" size={16} color={colors.accentText} />
            <Copy
              style={ui.s174}
              value={
                "तपासणी मर्यादा: विहार समिती केवळ तारीख, सभागृह उपलब्धता आणि वेळेची खात्री करते; खाजगी आयोजनाची जबाबदारी कुटुंबाची असेल."
              }
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
