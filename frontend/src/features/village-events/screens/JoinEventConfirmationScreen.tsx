import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Photo,
  Action,
  Glyph,
  Field,
  Choice,
} from "../../../components";
export default function JoinEventConfirmationScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VE01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"सहभाग निश्चित"} heading />
          </View>
          <Action style={ui.iconButton} link={1} to="E05" label={"शेअर करा"}>
            <Glyph name="share" size={18} color={colors.text} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s631}>
            <Glyph name="check-circle" size={20} color={colors.successText} />
            <View style={ui.compactText}>
              <Copy style={ui.s630} value={"तुम्ही सहभागी झाला आहात"} heading />
              <Copy
                style={ui.s253}
                value={"पुस्तक वाचन मंडळ • आता एकूण १९ / ३० सहभागी"}
              />
            </View>
          </View>
          <View style={ui.card}>
            <View style={ui.s145}>
              <Photo index={3} label={"पुस्तक वाचन मंडळ"} style={ui.s134} />
              <View style={ui.shrink}>
                <Copy style={ui.title} value={"पुस्तक वाचन मंडळ"} />
                <Copy style={ui.body} value={"२४ जाने २०२७ • सायं. ५:०० IST"} />
                <Copy style={ui.body} value={"सार्वजनिक गाव वाचनालय, सोनगाव"} />
              </View>
            </View>
            <Choice style={ui.s626} index={0}>
              <View style={ui.shrink}>
                <Copy style={ui.titleSmall} value={"कार्यक्रम स्मरणपत्र"} />
                <Copy style={ui.body} value={"सत्रापूर्वी २ तास आधी सूचना मिळवा"} />
              </View>
              <Field index={0} style={ui.s619} />
            </Choice>
          </View>
          <View style={ui.s114}>
            <Glyph name="visibility-off" size={16} color={colors.primaryDark} />
            <Copy
              style={ui.s113}
              value={
                "सहभागींची गोपनीयता: इतर सहभागींची नावे किंवा मोबाईल क्रमांक कोणालाही दाखवले जात नाहीत."
              }
            />
          </View>
          <View style={ui.section}>
            <Action style={ui.s632} link={2} to="E05">
              <Glyph name="share" size={14} color={colors.primary} />
              <Copy style={ui.s207} value={"दुवा शेअर करा"} />
            </Action>
            <Action style={ui.s632} link={3} to="VE02">
              <Glyph name="cancel" size={14} color={colors.danger} />
              <Copy style={ui.s313} value={"माझा सहभाग रद्द करा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
