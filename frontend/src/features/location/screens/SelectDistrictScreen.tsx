import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function SelectDistrictScreen() {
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
                value={"जिल्हा निवडा"}
                heading
                name="sheet-title"
              />
              <Copy
                style={ui.body}
                value={"महाराष्ट्र राज्य • स्थान परवानगी ऐच्छिक आहे"}
              />
            </View>
            <Action style={ui.s280} link={0} to="H01D" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.stack}>
            <Copy style={ui.s51} value={"उपलब्ध जिल्हा"} />
            <View style={ui.s308}>
              <View style={ui.headerGroup}>
                <Glyph name="location-on" size={18} color={colors.primary} />
                <View style={ui.compactText}>
                  <Copy style={ui.s282} value={"नागपूर जिल्हा, महाराष्ट्र"} />
                  <Copy style={ui.s112} value={"सक्रिय • ४८+ विहार व कार्यक्रम"} />
                </View>
              </View>
              <Glyph name="check-circle" size={18} color={colors.primary} />
            </View>
          </View>
          <View style={ui.stack}>
            <Copy style={ui.caption} value={"अद्याप उपलब्ध नसलेले जिल्हे"} />
            <View style={ui.s502}>
              <View style={ui.s501}>
                <Copy style={ui.flexBody} value={"वर्धा जिल्हा"} />
                <Copy style={ui.s247} value={"अद्याप उपलब्ध नाही"} />
              </View>
              <View style={ui.s501}>
                <Copy style={ui.flexBody} value={"अमरावती व चंद्रपूर"} />
                <Copy style={ui.s247} value={"अद्याप उपलब्ध नाही"} />
              </View>
            </View>
          </View>
          <View style={ui.stack}>
            <Action style={ui.primaryButton} link={1} to="L02">
              <Copy style={ui.flexOnPrimary} value={"नागपूर परिसर निवडा"} />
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
