import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Action,
  Glyph,
  Field,
  Choice,
} from "../../../components";
export default function ChooseAudienceScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="F04">
            <Copy style={ui.flexOnPrimary} value={"पुढे जा: निमंत्रण पूर्वदृश्य"} />
            <Glyph name="arrow-forward" size={16} color={colors.white} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="F02" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"निमंत्रित वर्ग निवडा"} heading />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.compactStack}>
            <Copy
              style={ui.title}
              value={"स्मृती सभा — २४ जानेवारी २०२७"}
              heading
            />
            <Copy
              style={ui.body}
              value={"पुढे जाण्यापूर्वी प्रत्येक पर्यायाचा परिणाम तपासा."}
            />
          </View>
          <View style={ui.section}>
            <Choice style={ui.s396} index={0}>
              <View style={ui.compactText}>
                <View style={ui.s75}>
                  <Copy style={ui.s393} value={"मंजूर पाहुणे (खाजगी)"} />
                  <Copy style={ui.s394} value={"शिफारस"} />
                </View>
                <Copy
                  style={ui.s112}
                  value={
                    "निमंत्रण लिंक पुढे पाठवली (Forward) तरी केवळ तुम्ही मंजूर केलेल्या पाहुण्यांनाच तपशील दिसेल."
                  }
                />
              </View>
              <Field index={0} style={ui.s395} />
            </Choice>
            <Choice style={ui.s398} index={1}>
              <View style={ui.compactText}>
                <Copy style={ui.title} value={"सार्वजनिक (सर्व नागपूर)"} />
                <Copy
                  style={ui.body}
                  value={
                    "विहार दिनदर्शिकेत सर्वांना दिसेल. यासाठी विहार समितीची स्वतंत्र सार्वजनिक मंजुरी आवश्यक असेल."
                  }
                />
              </View>
              <Field index={1} style={ui.s397} />
            </Choice>
            <Choice style={ui.s398} index={2}>
              <View style={ui.compactText}>
                <Copy style={ui.title} value={"फक्त सभागृह नोंद (निमंत्रण नाही)"} />
                <Copy
                  style={ui.body}
                  value={
                    "केवळ सभागृह वेळ नोंदवण्यासाठी. कोणतीही निमंत्रण लिंक किंवा शेअर कार्ड तयार होणार नाही."
                  }
                />
              </View>
              <Field index={2} style={ui.s397} />
            </Choice>
          </View>
        </View>
      </View>
    </Screen>
  );
}
