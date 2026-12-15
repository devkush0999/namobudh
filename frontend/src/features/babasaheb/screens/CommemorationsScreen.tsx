import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function CommemorationsScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="B01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"स्मृतिदिन व कार्यक्रम"} heading />
            <Copy style={ui.body} value={"प्रमुख ऐतिहासिक तारखा व स्थानिक सत्रे"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.section}>
            <Copy style={ui.s45} value={"प्रमुख स्मृतिदिन"} heading />
            <View style={ui.s103}>
              <View style={ui.s102}>
                <View style={ui.compactText}>
                  <Copy style={ui.s51} value={"१४ एप्रिल"} />
                  <Copy style={ui.title} value={"डॉ. बाबासाहेब आंबेडकर जयंती"} />
                  <Copy
                    style={ui.body}
                    value={"जन्मदिन स्मरण व समता विचार मंथन"}
                  />
                </View>
                <Glyph name="brightness-7" size={18} color={colors.accent} />
              </View>
              <View style={ui.s102}>
                <View style={ui.compactText}>
                  <Copy style={ui.s51} value={"१४ ऑक्टोबर १९५६"} />
                  <Copy style={ui.title} value={"ऐतिहासिक धम्मदीक्षा दिन"} />
                  <Copy
                    style={ui.body}
                    value={"दीक्षाभूमी, नागपूर येथील धम्मचक्र प्रवर्तन स्मृती"}
                  />
                </View>
                <Glyph name="temple-buddhist" size={18} color={colors.accent} />
              </View>
              <View style={ui.s102}>
                <View style={ui.compactText}>
                  <Copy style={ui.s51} value={"६ डिसेंबर"} />
                  <Copy style={ui.title} value={"महापरिनिर्वाण दिन"} />
                  <Copy
                    style={ui.body}
                    value={"श्रद्धांजली, बुद्धवंदना व शांत चिंतन"}
                  />
                </View>
                <Glyph
                  name="local-fire-department"
                  size={18}
                  color={colors.primary}
                />
              </View>
            </View>
          </View>
          <View style={ui.s115}>
            <View style={ui.s93}>
              <Copy style={ui.s104} value={"नागपूरमधील कार्यक्रम"} heading />
              <Copy style={ui.s106} value={"नमुना वाचन मंडळ"} />
            </View>
            <View style={ui.card}>
              <View style={ui.s107}>
                <View style={ui.compactText}>
                  <Copy
                    style={ui.s51}
                    value={"शनिवार, २३ जानेवारी २०२७ • सायं. ६:०० IST"}
                  />
                  <Copy style={ui.title} value={"ग्रंथ वाचन व चर्चा मंडळ (नमुना)"} />
                  <Copy
                    style={ui.body}
                    value={"उदाहरण बुद्ध विहार, नागपूर • खंड ११ अभ्यास सत्र"}
                  />
                </View>
              </View>
              <View style={ui.section}>
                <View style={ui.s99}>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s108} link={1} to="E01">
                      <Copy style={ui.s60} value={"तपशील पहा"} />
                    </Action>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s110} link={2} to="E02">
                      <Glyph
                        name="notifications-active"
                        size={14}
                        color={colors.white}
                      />
                      <Copy style={ui.s109} value={"स्मरणपत्र लावा"} />
                    </Action>
                  </View>
                </View>
              </View>
            </View>
            <View style={ui.s114}>
              <Glyph name="info" size={16} color={colors.primaryDark} />
              <Copy
                style={ui.s113}
                value={
                  "उत्सव किंवा स्मृतिदिनासाठी कोणतीही स्वयंचलित नोंदणी केली जात नाही; आपण केवळ आपल्या पसंतीच्या कार्यक्रमांसाठी स्मरणपत्र लावू शकता."
                }
              />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
