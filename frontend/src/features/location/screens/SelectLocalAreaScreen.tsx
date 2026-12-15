import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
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
export default function SelectLocalAreaScreen() {
  return (
    <Screen>
      <View style={ui.s212}>
        <View style={ui.s200}>
          <View style={ui.s197}>
            <View style={ui.s122}>
              <SvgXml
                xml={`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" >             <circle cx="12" cy="12" r="8.5" stroke="${colors.accent}" stroke-width="1.5"></circle>             <circle cx="12" cy="12" r="2.2" stroke="${colors.accent}" stroke-width="1.4"></circle>           </svg>`}
                width={22}
                height={22}
              />
              <Copy style={ui.s263} value={"Namo Budha"} />
            </View>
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
                value={"स्थानिक परिसर निवडा"}
                heading
                name="sheet-title"
              />
              <Copy style={ui.body} value={"नागपूर जिल्हा, महाराष्ट्र"} />
            </View>
            <Action style={ui.s280} link={0} to="H01D" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.stack}>
            <Choice style={ui.s284} index={0}>
              <Copy style={ui.s258} value={"संपूर्ण नागपूर जिल्हा"} />
              <Field index={0} style={ui.s283} />
            </Choice>
            <Choice style={ui.s286} index={1}>
              <Copy style={ui.s121} value={"उत्तर नागपूर (इंदोरा, पाचपावली)"} />
              <Field index={1} style={ui.s285} />
            </Choice>
            <Choice style={ui.s286} index={2}>
              <Copy
                style={ui.s121}
                value={"पश्चिम नागपूर (दीक्षाभूमी, लक्ष्मीनगर)"}
              />
              <Field index={2} style={ui.s285} />
            </Choice>
            <Choice style={ui.s286} index={3}>
              <Copy style={ui.s121} value={"कामठी रोड व ड्रॅगन पॅलेस परिसर"} />
              <Field index={3} style={ui.s285} />
            </Choice>
          </View>
          <Copy
            style={ui.body}
            value={
              "परिसर बदलल्यास मुख्यपृष्ठावरील कार्यक्रम यादी बदलेल, परंतु तुमचे विहार अनुसरण कायम राहील. बंद केल्यास पूर्वीची निवड कायम राहते."
            }
          />
          <View style={ui.stack}>
            <Action style={ui.s288} link={1} to="H01D">
              <Copy style={ui.flexOnPrimary} value={"लागू करा"} />
            </Action>
            <Action style={ui.s289} link={2} to="H01D">
              <Copy style={ui.s207} value={"बंद करा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
