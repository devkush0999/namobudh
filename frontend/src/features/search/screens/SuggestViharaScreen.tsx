import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function SuggestViharaScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="S03">
            <Glyph name="send" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"पडताळणीसाठी पाठवा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="S01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"गहाळ विहार सुचवा"} heading />
        </View>
        <View style={ui.contentLarge}>
          <Copy
            style={ui.bodyLarge}
            value={
              "नागपूर जिल्ह्यातील ज्या बुद्ध विहाराची माहिती अद्याप यादीत नाही, ती येथे नोंदवा."
            }
          />
          <View style={ui.s392}>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"विहाराचे नाव (आवश्यक)"} />
              <Field index={0} style={ui.s390} />
            </View>
            <View style={ui.compactStack}>
              <Copy
                style={ui.titleSmall}
                value={"परिसर / भाग, नागपूर (आवश्यक)"}
              />
              <Field index={1} style={ui.s390} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"अतिरिक्त खूण (ऐच्छिक)"} />
              <Field index={2} style={ui.s390} />
            </View>
            <View style={ui.s175}>
              <Glyph name="fact-check" size={16} color={colors.accentText} />
              <Copy
                style={ui.s174}
                value={
                  "तुमची सूचना पडताळणीसाठी समितीच्या रांगेत जाईल; ती आपोआप प्रकाशित होणार नाही."
                }
              />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
