import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Action,
  Glyph,
  Field,
  Choice,
} from "../../../components";
export default function InvitationPreviewScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="F05">
            <Glyph name="send" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"समितीकडे तपासणीसाठी पाठवा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="F03" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"निमंत्रण पूर्वदृश्य"} heading />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s405}>
            <SvgXml
              xml={`<svg width="72" height="44" viewBox="0 0 72 44" fill="none"  aria-hidden="true">           <path d="M36 6C31 15 31 26 36 34C41 26 41 15 36 6Z" stroke="${colors.accent}" stroke-width="1.4" stroke-linejoin="round"></path>           <path d="M36 34C27 29 22 20 24 11C29 15 33 23 36 34Z" stroke="${colors.accent}" stroke-width="1.3" stroke-linejoin="round"></path>           <path d="M36 34C45 29 50 20 48 11C43 15 39 23 36 34Z" stroke="${colors.accent}" stroke-width="1.3" stroke-linejoin="round"></path>           <path d="M36 34C23 34 14 27 12 18C19 20 27 26 36 34Z" stroke="${colors.accent}" stroke-width="1.2" stroke-linejoin="round"></path>           <path d="M36 34C49 34 58 27 60 18C53 20 45 26 36 34Z" stroke="${colors.accent}" stroke-width="1.2" stroke-linejoin="round"></path>           <path d="M18 39H54" stroke="${colors.primary}" stroke-width="1.2" stroke-linecap="round"></path>         </svg>`}
              width={72}
              height={44}
            />
            <Copy style={ui.s399} value={"कौटुंबिक निमंत्रण • मंजूर पाहुण्यांसाठी"} />
            <Copy style={ui.s400} value={"स्मृती सभा"} heading />
            <Copy style={ui.s401} value={"कै. वामनराव गजभिये यांच्या स्मरणार्थ"} />
            <View style={ui.s404}>
              <Copy
                style={ui.s402}
                value={"रविवार, २४ जानेवारी २०२७ • सायंकाळी ५:०० (IST)"}
              />
              <Copy style={ui.s403} value={"त्रिरत्न बुद्ध विहार, इंदोरा, नागपूर"} />
            </View>
            <Copy
              style={ui.s403}
              value={
                "सायंकाळी ५:०० वा. त्रिशरण, पंचशील व धम्मवंदना. कृपया कुटुंबासह शांततेत उपस्थित रहावे."
              }
            />
          </View>
          <Copy
            style={ui.body}
            value={
              "टीप: पाहुण्यांना दिसणाऱ्या या निमंत्रणात खाजगी सभागृह पावती क्रमांक दाखवला जाणार नाही."
            }
          />
          <Choice style={ui.s375} index={0}>
            <Field index={0} style={ui.s406} />
            <Copy
              style={ui.s407}
              value={
                "सार्वजनिक प्रकाशनासाठी समितीची स्वतंत्र मंजुरी आवश्यक आहे हे मला मान्य आहे. दोनदा क्लिक केल्यासही एकच तपासणी विनंती तयार होईल."
              }
            />
          </Choice>
        </View>
      </View>
    </Screen>
  );
}
