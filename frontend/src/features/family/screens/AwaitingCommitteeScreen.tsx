import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function AwaitingCommitteeScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.s197}>
          <Action style={ui.iconButton} link={0} to="F01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.s132} value={"समिती तपासणी स्थिती"} />
          <View style={ui.s408} />
        </View>
        <View style={ui.spaciousPage}>
          <View style={ui.s410}>
            <View style={ui.s409}>
              <Glyph name="hourglass-top" size={14} color={colors.accentText} />
              <Copy style={ui.s294} value={"समितीच्या प्रतीक्षेत"} />
            </View>
            <Copy
              style={ui.heroTitle}
              value={"स्मृती सभा — तपासणी सुरू आहे"}
              heading
            />
            <Copy
              style={ui.bodyLarge}
              value={
                "त्रिरत्न बुद्ध विहार समितीकडून तारीख व सभागृहाची खात्री होईपर्यंत निमंत्रण शेअर करता येणार नाही."
              }
            />
          </View>
          <View style={ui.s414}>
            <Action style={ui.s413} index={0}>
              <Glyph name="lock" size={16} color={colors.mutedText} />
              <Copy style={ui.s412} value={"निमंत्रण शेअर करा (मंजुरीनंतर)"} />
            </Action>
            <Copy
              style={ui.body}
              value={
                "समितीने काही दुरुस्ती सुचवून विनंती परत पाठवल्यास तुमचा सर्व मजकूर सुरक्षित राहील. फक्त सभागृह नोंद निवडल्यास निमंत्रणाशिवाय प्रक्रिया पूर्ण होते."
              }
            />
          </View>
          <View style={ui.stack}>
            <Action style={ui.s298} link={1} to="F02">
              <Copy style={ui.s121} value={"विनंती तपशील पहा / सुधारा"} />
              <Glyph name="chevron-right" size={18} color={colors.mutedText} />
            </Action>
            <Action style={ui.s298} link={2} to="F06">
              <Copy style={ui.s163} value={"मंजूर झाल्यानंतरचे निमंत्रण व्यवस्थापन"} />
              <Glyph name="chevron-right" size={18} color={colors.primary} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
