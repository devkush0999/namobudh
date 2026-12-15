import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function PrivateInvitationGateScreen() {
  return (
    <Screen
      footer={
        <View style={ui.s435}>
          <Action style={ui.primaryButton} link={1} to="A01">
            <Copy
              style={ui.flexOnPrimary}
              value={"पडताळणी करून प्रवेश विनंती करा"}
            />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.s197}>
          <View style={ui.s122}>
            <SvgXml
              xml={`<svg width="22" height="22" viewBox="0 0 24 24" fill="none"  aria-hidden="true">           <circle cx="12" cy="12" r="8.5" stroke="${colors.accent}" stroke-width="1.5"></circle>           <circle cx="12" cy="12" r="2.2" stroke="${colors.accent}" stroke-width="1.4"></circle>           <path d="M12 3.5V9.8M12 14.2V20.5M3.5 12H9.8M14.2 12H20.5M6 6L10.45 10.45M13.55 13.55L18 18M18 6L13.55 10.45M10.45 13.55L6 18" stroke="${colors.accent}" stroke-width="1.2"></path>         </svg>`}
              width={22}
              height={22}
            />
            <Copy style={ui.s263} value={"Namo Budha"} />
          </View>
          <Action style={ui.centered} link={0} to="H01D">
            <Copy style={ui.s51} value={"मुख्यपृष्ठ"} />
          </Action>
        </View>
        <View style={ui.spaciousPage}>
          <View style={ui.s434}>
            <View style={ui.s432}>
              <Glyph name="lock" size={20} color={colors.primaryDark} />
            </View>
            <Copy style={ui.s400} value={"खाजगी कौटुंबिक निमंत्रण"} heading />
            <Copy
              style={ui.s433}
              value={
                "हे निमंत्रण केवळ आमंत्रित कुटुंब व पाहुण्यांसाठी मर्यादित आहे. तपशील पाहण्यासाठी तुमचा मोबाईल क्रमांक पडताळा."
              }
            />
          </View>
          <View style={ui.s296}>
            <Glyph name="hourglass-top" size={18} color={colors.accentText} />
            <View style={ui.compactText}>
              <Copy style={ui.s239} value={"प्रवेश विनंती प्रतीक्षेत"} heading />
              <Copy
                style={ui.s173}
                value={
                  "तुम्ही आधीच विनंती पाठवली असल्यास ती आयोजकांच्या प्रतीक्षेत राहील; पुन्हा विनंती केल्यास दुहेरी मंजुरी तयार होत नाही."
                }
              />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
