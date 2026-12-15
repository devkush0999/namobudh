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
export default function RevokeInvitationScreen() {
  return (
    <Screen>
      <View style={ui.s212}>
        <View style={ui.s200}>
          <View style={ui.s197}>
            <View style={ui.s89}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </View>
            <Copy style={ui.s305} value={"निमंत्रण व्यवस्थापन"} />
            <Copy style={ui.s425} value={"मंजूर"} />
          </View>
          <View style={ui.s279}>
            <View style={ui.s426}>
              <Copy
                style={ui.title}
                value={"स्मृती सभा — कै. वामनराव गजभिये"}
                heading
              />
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
                value={"निमंत्रण लिंक बदला किंवा रद्द करा"}
                heading
                name="sheet-title"
              />
              <Copy style={ui.body} value={"स्मृती सभा • २४ जानेवारी २०२७"} />
            </View>
            <Action style={ui.s280} link={0} to="F06" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.section}>
            <Choice style={ui.s427} index={0}>
              <View style={ui.compactText}>
                <Copy style={ui.s257} value={"लिंक बदला (नवीन टोकन)"} />
                <Copy
                  style={ui.s112}
                  value={
                    "जुनी लिंक व जुना टोकन तात्काळ निष्क्रिय होईल आणि नवीन लिंक तयार होईल. आधी मंजूर पाहुण्यांना नवीन लिंक पाठवावी लागेल."
                  }
                />
              </View>
              <Field index={0} style={ui.s395} />
            </Choice>
            <Choice style={ui.s431} index={1}>
              <View style={ui.compactText}>
                <Copy style={ui.s428} value={"संपूर्ण प्रवेश रद्द करा"} />
                <Copy
                  style={ui.s429}
                  value={
                    "सर्व पाहुण्यांच्या सध्याच्या परवानग्या व शेअर लिंक कायमच्या बंद होतील; कोणीही निमंत्रण पाहू शकणार नाही."
                  }
                />
              </View>
              <Field index={1} style={ui.s430} />
            </Choice>
          </View>
          <View style={ui.stack}>
            <Action style={ui.s314} link={1} to="F06">
              <Copy style={ui.s313} value={"पुष्टी करा व लागू करा"} />
            </Action>
            <Action style={ui.s289} link={2} to="F06">
              <Copy style={ui.s207} value={"रद्द करा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
