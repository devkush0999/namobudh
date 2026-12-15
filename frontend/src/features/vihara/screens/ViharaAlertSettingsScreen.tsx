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
export default function ViharaAlertSettingsScreen() {
  return (
    <Screen>
      <View style={ui.s212}>
        <View style={ui.s200}>
          <View style={ui.s197}>
            <View style={ui.s89}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </View>
            <Copy style={ui.s305} value={"विहार माहिती"} />
            <View style={ui.s89}>
              <Glyph name="share" size={18} color={colors.text} />
            </View>
          </View>
          <View style={ui.s306}>
            <View style={ui.s220}>
              <Photo index={8} label={""} style={ui.s54} />
            </View>
            <Copy style={ui.heroTitle} value={"त्रिरत्न बुद्ध विहार"} heading />
          </View>
        </View>
        <View style={ui.s201} />
        <View style={ui.s290}>
          <View style={ui.s202} />
          <View style={ui.s281}>
            <View style={ui.compactText}>
              <Copy
                style={ui.heading}
                value={"विहार सूचना सेटिंग्ज"}
                heading
                name="sheet-title"
              />
              <Copy style={ui.body} value={"त्रिरत्न बुद्ध विहार, इंदोरा"} />
            </View>
            <Action style={ui.s280} link={0} to="T01" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.stack}>
            <Choice style={ui.s308} index={0}>
              <View style={ui.compactText}>
                <Copy style={ui.s257} value={"फक्त बदल व रद्द सूचना"} />
                <Copy
                  style={ui.s112}
                  value={"वेळ बदलल्यास किंवा कार्यक्रम रद्द झाल्यास कळवा."}
                />
              </View>
              <Field index={0} style={ui.s283} />
            </Choice>
            <Choice style={ui.s307} index={1}>
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"साप्ताहिक सारांश"} />
                <Copy
                  style={ui.body}
                  value={"दर शनिवारी पुढील आठवड्यातील कार्यक्रमांची यादी."}
                />
              </View>
              <Field index={1} style={ui.s285} />
            </Choice>
            <Choice style={ui.s307} index={2}>
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"सर्व सूचना"} />
                <Copy
                  style={ui.body}
                  value={"प्रत्येक नवीन कार्यक्रम, वंदना व बदलाची माहिती."}
                />
              </View>
              <Field index={2} style={ui.s285} />
            </Choice>
          </View>
          <View style={ui.s581}>
            <Glyph
              name="notifications-off"
              size={16}
              color={colors.mutedText}
            />
            <Copy
              style={ui.flexBody}
              value={
                "डिव्हाइस सूचना परवानगी बंद असली तरी विहाराचे शांत अनुसरण सुरू राहते."
              }
            />
          </View>
          <View style={ui.stack}>
            <Action style={ui.primaryButton} link={1} to="T01">
              <Copy style={ui.flexOnPrimary} value={"पसंती जतन करा"} />
            </Action>
            <Action style={ui.s289} link={2} to="T01">
              <Copy style={ui.s207} value={"रद्द करा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
