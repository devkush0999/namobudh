import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function ExpiredInvitationScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={0} to="H01D">
            <Copy style={ui.flexOnPrimary} value={"मुख्यपृष्ठावर जा"} />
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
          <Copy style={ui.s247} value={"प्रवेश बंद"} />
        </View>
        <View style={ui.spaciousPage}>
          <View style={ui.s434}>
            <View style={ui.s438}>
              <Glyph name="link-off" size={20} color={colors.mutedText} />
            </View>
            <Copy
              style={ui.s400}
              value={"हा निमंत्रण दुवा आता उपलब्ध नाही"}
              heading
            />
            <Copy
              style={ui.s433}
              value={
                "हा दुवा कालबाह्य झाला आहे, रद्द केला आहे किंवा अवैध आहे. मागे गेल्यासही पूर्वीचे संरक्षित तपशील पुन्हा उघडणार नाहीत."
              }
            />
          </View>
          <Copy
            style={ui.s439}
            value={"आवश्यक असल्यास कृपया कार्यक्रम आयोजकांकडून नवीन निमंत्रण दुवा मागवा."}
          />
        </View>
      </View>
    </Screen>
  );
}
