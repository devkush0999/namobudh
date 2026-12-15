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
export default function LanguageSelectionScreen() {
  return (
    <Screen>
      <View style={ui.s212}>
        <View style={ui.s200}>
          <View style={ui.s197}>
            <Copy style={ui.s263} value={"Namo Budha"} />
            <Copy style={ui.s277} value={"नागपूर"} />
          </View>
          <View style={ui.s279}>
            <View style={ui.s220}>
              <Photo index={10} label={""} style={ui.s278} />
            </View>
          </View>
        </View>
        <View style={ui.s201} />
        <View style={ui.s290}>
          <View style={ui.s202} />
          <View style={ui.s281}>
            <View style={ui.compactText}>
              <Copy
                style={ui.heading}
                value={"अॅप भाषा निवडा"}
                heading
                name="sheet-title"
              />
              <Copy style={ui.body} value={"सध्याचे पान तसेच जतन राहील."} />
            </View>
            <Action style={ui.s280} link={0} to="H01D" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.stack}>
            <Choice style={ui.s284} index={0}>
              <View style={ui.compactText}>
                <Copy style={ui.s282} value={"मराठी (Marathi)"} />
                <Copy style={ui.s112} value={"मूळ प्राधान्य भाषा"} />
              </View>
              <Field index={0} style={ui.s283} />
            </Choice>
            <Choice style={ui.s286} index={1}>
              <View style={ui.compactText}>
                <Copy style={ui.title} value={"हिन्दी (Hindi)"} />
                <Copy style={ui.body} value={"मेनू आणि बटणे हिन्दीत दिसतील"} />
              </View>
              <Field index={1} style={ui.s285} />
            </Choice>
          </View>
          <View style={ui.s287}>
            <Glyph name="translate" size={16} color={colors.accentText} />
            <Copy
              style={ui.s174}
              value={
                "कार्यक्रमांचे मूळ शीर्षक विहाराच्या मूळ शब्दांतच राहील; कार्यक्रमात बोलली जाणारी भाषा स्वतंत्रपणे दाखवली जाईल."
              }
            />
          </View>
          <View style={ui.stack}>
            <Action style={ui.s288} link={1} to="H01D">
              <Copy style={ui.flexOnPrimary} value={"भाषा लागू करा"} />
            </Action>
            <Action style={ui.s289} link={2} to="H01D">
              <Copy style={ui.s207} value={"रद्द करा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
