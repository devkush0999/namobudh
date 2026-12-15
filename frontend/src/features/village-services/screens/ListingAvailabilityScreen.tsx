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
export default function ListingAvailabilityScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.s610} link={1} to="VB06">
            <Copy style={ui.flexOnPrimary} value={"सार्वजनिक पूर्वदृश्य पहा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="VB04" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"गाव, वेळ व गोपनीयता"} heading />
            <Copy style={ui.body} value={"टप्पा २ / २ • सोनगाव · नागपूर"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.card}>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"मुख्य गाव"} />
              <Field index={0} style={ui.s528} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"इतर सेवा गावे (ऐच्छिक)"} />
              <Field index={1} style={ui.s529} />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.s318} value={"उपलब्ध दिवस"} />
                    <Field index={2} style={ui.s529} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.s318} value={"कामाची वेळ (IST)"} />
                    <Field index={3} style={ui.s529} />
                  </View>
                </View>
              </View>
            </View>
          </View>
          <View style={ui.card}>
            <Copy style={ui.s51} value={"संपर्क गोपनीयता निवड"} />
            <Choice style={ui.s607} index={4}>
              <Field index={4} style={ui.s606} />
              <View style={ui.shrink}>
                <Copy style={ui.s257} value={"केवळ संपर्क विनंती (मूळ निवड)"} />
                <Copy
                  style={ui.s112}
                  value={"तुमचा फोन क्रमांक लपवलेला राहील; ग्राहक विनंती पाठवतील."}
                />
              </View>
            </Choice>
            <Choice style={ui.s608} index={5}>
              <Field index={5} style={ui.s534} />
              <View style={ui.shrink}>
                <Copy
                  style={ui.titleSmall}
                  value={"व्यवसाय क्रमांक सार्वजनिक करा (ऐच्छिक)"}
                />
                <Copy
                  style={ui.body}
                  value={"सध्या बंद आहे. केवळ स्वतंत्र व्यवसाय क्रमांकासाठीच सुरू करा."}
                />
              </View>
            </Choice>
            <View style={ui.s609}>
              <Glyph name="place" size={16} color={colors.primary} />
              <Copy
                style={ui.s67}
                value={"घराचा अचूक पत्ता कधीही सार्वजनिक केला जात नाही."}
              />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
