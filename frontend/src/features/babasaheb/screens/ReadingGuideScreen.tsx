import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Slot } from "../../../components";
export default function ReadingGuideScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="B03" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"वाचन मार्गदर्शक"} heading />
              <Copy
                style={ui.body}
                value={"The Buddha and His Dhamma • खंड ११"}
              />
            </View>
          </View>
          <View style={ui.iconRow}>
            <Action style={ui.s89} index={0} label={"जतन करा"}>
              <Glyph name="bookmark" size={18} color={colors.primary} />
            </Action>
            <Action style={ui.s89} link={1} to="E05" label={"शेअर करा"}>
              <Glyph name="share" size={18} color={colors.text} />
            </Action>
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s93}>
            <Copy style={ui.s92} value={"खंड ११ • पृष्ठ ३०६"} />
            <Copy style={ui.s67} value={"संपादकीय मराठी सारांश"} />
          </View>
          <View style={ui.s94}>
            <Copy style={ui.s51} value={"वाचन मार्गदर्शक:"} />
            <Copy
              style={ui.s45}
              value={"जन्मापेक्षा व्यक्तीच्या गुणांना महत्त्व का द्यावे?"}
              heading
            />
            <Copy
              style={ui.bodyLarge}
              value={
                "या भागात डॉ. बाबासाहेब आंबेडकर स्पष्ट करतात की मानवी समाजाचे मूल्यमापन जन्म, कुळ किंवा वंश यावर आधारित नसावे. व्यक्तीचे चारित्र्य, शील, ज्ञान आणि इतरांप्रती असलेली करुणा हेच खरे मापदंड असावेत."
              }
            />
            <Copy
              style={ui.bodyLarge}
              value={
                "समान संधी आणि सन्मान मिळाल्यास प्रत्येक व्यक्ती स्वतःची आणि समाजाची प्रगती साधू शकते, हा या प्रकरणाचा मुख्य आशय आहे."
              }
            />
          </View>
          <View style={ui.s97}>
            <Copy style={ui.s95} value={"चर्चा प्रश्न"} />
            <Copy
              style={ui.s96}
              value={
                "आपल्या दैनंदिन कौटुंबिक व सामाजिक व्यवहारात आपण जन्माधिष्ठित ओळखीपेक्षा व्यक्तीच्या सद्गुणांना आणि कर्तृत्वाला प्राधान्य कसे देऊ शकतो?"
              }
            />
          </View>
          <View style={ui.s101}>
            <Copy
              style={ui.s66}
              value={
                "स्रोत: डॉ. आंबेडकर फाउंडेशन (Dr. Ambedkar Foundation) • मूळ इंग्रजी ग्रंथ खंड ११"
              }
            />
            <Action style={ui.s98} index={1}>
              <Glyph name="open-in-new" size={14} color={colors.white} />
              <Copy style={ui.flexOnPrimary} value={"मूळ इंग्रजी मजकूर उघडा"} />
            </Action>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s100} link={2} to="E05">
                    <Glyph name="share" size={14} color={colors.primary} />
                    <Copy style={ui.s60} value={"स्रोत शेअर करा"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s100} link={3} to="E06">
                    <Glyph name="flag" size={14} color={colors.primary} />
                    <Copy style={ui.s60} value={"त्रुटी कळवा"} />
                  </Action>
                </View>
              </View>
            </View>
            <Slot name="originalNote">
              <Copy
                style={ui.s78}
                value={"खंड ११, पृष्ठ ३०६ चा अधिकृत इंग्रजी संदर्भ उघडण्यासाठी तयार आहे."}
                name="originalNote"
              />
            </Slot>
          </View>
        </View>
      </View>
    </Screen>
  );
}
