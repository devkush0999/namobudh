import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function CircleDetailsScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="CM01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={16} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"वाचन मंडळ"} heading />
            <Copy style={ui.body} value={"सोनगाव · नागपूर"} />
          </View>
        </View>
        <View style={ui.content}>
          <View style={ui.s160}>
            <Photo
              index={3}
              label={"सोनगाव वाचन मंडळातील रहिवासी"}
              style={ui.s54}
            />
            <View style={ui.s237}>
              <View style={ui.s234}>
                <View style={ui.s233}>
                  <Glyph
                    name="verified-user"
                    size={12}
                    color={colors.accentText}
                  />
                  <Copy style={ui.s232} value={"नियंत्रित सदस्यता"} />
                </View>
                <Copy style={ui.s67} value={"एकूण १९ सदस्य"} />
              </View>
              <Copy
                style={ui.s96}
                value={
                  "डॉ. बाबासाहेब आंबेडकर यांचे लेखन, धम्म विचार आणि शालेय वाचनावर एकत्र चर्चा करण्यासाठी सोनगावमधील रहिवाशांचा खुला व शांत वाचन गट."
                }
              />
              <View style={ui.s236}>
                <Copy style={ui.s168} value={"समन्वयक: राजेश गायकवाड"} />
                <Copy style={ui.s235} value={"फक्त एकूण संख्या दिसते"} />
              </View>
            </View>
          </View>
          <View style={ui.s238}>
            <Copy style={ui.titleSmall} value={"गटाचे नियम"} heading />
            <View style={ui.compactStack}>
              <Copy
                style={ui.body}
                value={"• सर्वांशी आदरपूर्वक व विषयनिष्ठ संवाद साधावा."}
              />
              <Copy
                style={ui.body}
                value={"• सार्वजनिक मंचावर कोणाचाही फोन नंबर लिहू नये."}
              />
              <Copy
                style={ui.body}
                value={"• सदस्यता विनंती समन्वयकांच्या मान्यतेनंतरच सक्रिय होते."}
              />
            </View>
          </View>
          <View style={ui.compactStack}>
            <Action style={ui.primaryButton} link={1} to="CM03">
              <Glyph name="group-add" size={16} color={colors.white} />
              <Copy style={ui.flexOnPrimary} value={"सदस्यत्वाची विनंती पाठवा"} />
            </Action>
            <Copy
              style={ui.s171}
              value={"गट सदस्यता आणि कार्यक्रमातील सहभाग हे दोन्ही स्वतंत्र आहेत."}
            />
          </View>
          <View style={ui.stack}>
            <Copy style={ui.title} value={"पुढील खुले वाचन सत्र"} heading />
            <Action style={ui.s227} link={2} to="VE02">
              <View style={ui.compactText}>
                <Copy style={ui.s78} value={"२४ जाने २०२७ • सायं. ५:००"} />
                <Copy
                  style={ui.titleSmall}
                  value={"पुस्तक वाचन मंडळ (सर्वांसाठी खुले)"}
                />
                <Copy style={ui.body} value={"सार्वजनिक गाव वाचनालय, सोनगाव"} />
              </View>
              <Glyph name="chevron-right" size={16} color={colors.mutedText} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
