import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function HelpAndSupportScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="E07">
            <Glyph name="send" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"सहाय्य विनंती पाठवा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="P01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"मदत आणि आधार"} heading />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.card}>
            <View style={ui.s75}>
              <SvgXml
                xml={`<svg width="22" height="22" viewBox="0 0 24 24" fill="none"  aria-hidden="true">             <circle cx="12" cy="12" r="8.5" stroke="${colors.accent}" stroke-width="1.5"></circle>             <circle cx="12" cy="12" r="2.2" stroke="${colors.accent}" stroke-width="1.4"></circle>             <path d="M12 3.5V9.8M12 14.2V20.5M3.5 12H9.8M14.2 12H20.5M6 6L10.45 10.45M13.55 13.55L18 18M18 6L13.55 10.45M10.45 13.55L6 18" stroke="${colors.accent}" stroke-width="1.2"></path>           </svg>`}
                width={22}
                height={22}
              />
              <Copy style={ui.s132} value={"विनामूल्य व खात्रीशीर सेवा"} heading />
            </View>
            <Copy
              style={ui.bodyLarge}
              value={
                "Namo Budha ही नागपूरमधील कुटुंबांसाठी पूर्णपणे मोफत सेवा आहे. प्रत्येक कार्यक्रमाची वेळ व तपशील संबंधित विहार समितीकडून खात्री करूनच प्रसिद्ध केला जातो."
              }
            />
          </View>
          <View style={ui.section}>
            <View style={ui.s291}>
              <Copy style={ui.s132} value={"मदतीसाठी संपर्क साधा"} heading />
              <Copy style={ui.s247} value={"सामान्य नोंद"} />
            </View>
            <View style={ui.compactStack}>
              <Copy
                style={ui.titleSmall}
                value={"तुमचा प्रश्न किंवा तांत्रिक अडचण"}
              />
              <Field index={0} style={ui.s292} />
            </View>
            <Copy
              style={ui.body}
              value={
                "ही एक सामान्य मदत नोंद असेल; यासोबत कोणताही असंबद्ध कार्यक्रम जोडला जाणार नाही."
              }
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
