import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function NavigationDrawerScreen() {
  return (
    <Screen>
      <View style={ui.s275}>
        <Action style={ui.s201} link={0} to="H01D" label={"मेनू बंद करा"} />
        <View style={ui.s274}>
          <View style={ui.s272}>
            <View style={ui.s264}>
              <View style={ui.s122}>
                <SvgXml
                  xml={`<svg width="24" height="24" viewBox="0 0 24 24" fill="none"  aria-hidden="true">               <circle cx="12" cy="12" r="8.5" stroke="${colors.accent}" stroke-width="1.5"></circle>               <circle cx="12" cy="12" r="2.2" stroke="${colors.accent}" stroke-width="1.4"></circle>               <path d="M12 1.5V3.5M12 20.5V22.5M1.5 12H3.5M20.5 12H22.5M4.58 4.58L6 6M18 18L19.42 19.42M19.42 4.58L18 6M6 18L4.58 19.42" stroke="${colors.accent}" stroke-width="1.4" stroke-linecap="round"></path>               <path d="M12 3.5V9.8M12 14.2V20.5M3.5 12H9.8M14.2 12H20.5M6 6L10.45 10.45M13.55 13.55L18 18M18 6L13.55 10.45M10.45 13.55L6 18" stroke="${colors.accent}" stroke-width="1.2"></path>             </svg>`}
                  width={24}
                  height={24}
                />
                <Copy style={ui.s263} value={"Namo Budha"} />
              </View>
              <Action style={ui.s203} link={1} to="H01D" label={"बंद करा"}>
                <Glyph name="close" size={16} color={colors.mutedText} />
              </Action>
            </View>
            <View style={ui.s186}>
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"अतिथी वाचक"} />
                <Copy style={ui.body} value={"नागपूर जिल्हा, महाराष्ट्र"} />
              </View>
              <Action style={ui.s265} link={2} to="A01">
                <Copy style={ui.s71} value={"साइन इन"} />
              </Action>
            </View>
            <View>
              <View style={ui.compactStack}>
                <View>
                  <Action style={ui.s268} link={3} to="H01D">
                    <Glyph name="home" size={18} color={colors.primaryDark} />
                    <Copy style={ui.s267} value={"मुख्यपृष्ठ"} />
                  </Action>
                </View>
                <View>
                  <Action style={ui.s271} link={4} to="L01">
                    <Glyph
                      name="location-on"
                      size={18}
                      color={colors.mutedText}
                    />
                    <Copy style={ui.s270} value={"जिल्हा व परिसर (नागपूर)"} />
                  </Action>
                </View>
                <View>
                  <Action style={ui.s271} link={5} to="V01">
                    <Glyph name="bookmark" size={18} color={colors.mutedText} />
                    <Copy style={ui.s270} value={"माझे जतन केलेले"} />
                  </Action>
                </View>
                <View>
                  <Action style={ui.s271} link={6} to="D02">
                    <Glyph
                      name="translate"
                      size={18}
                      color={colors.mutedText}
                    />
                    <Copy style={ui.s270} value={"भाषा (मराठी)"} />
                  </Action>
                </View>
                <View>
                  <Action style={ui.s271} link={7} to="D03">
                    <Glyph
                      name="help-outline"
                      size={18}
                      color={colors.mutedText}
                    />
                    <Copy style={ui.s270} value={"मदत आणि आधार"} />
                  </Action>
                </View>
              </View>
            </View>
          </View>
          <View style={ui.s273}>
            <Copy style={ui.body} value={"नागपूर विहार सेवा • विनामूल्य व मोफत"} />
          </View>
        </View>
      </View>
    </Screen>
  );
}
