import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Slot } from "../../../components";
export default function PublishedNoticeScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="M02" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"प्रसिद्ध सूचना"} heading />
              <Copy style={ui.body} value={"दीक्षाभूमी समिती • नागपूर"} />
            </View>
          </View>
          <Action
            style={ui.iconButton}
            link={1}
            to="M10"
            label={"कार्यनोंद व प्रतिनिधी"}
          >
            <Glyph name="history" size={18} color={colors.primary} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.card}>
            <View style={ui.s93}>
              <View style={ui.s383}>
                <Glyph
                  name="check-circle"
                  size={14}
                  color={colors.successText}
                />
                <Copy style={ui.s190} value={"थेट प्रसिद्ध"} />
              </View>
              <Copy style={ui.s422} value={"वेळ सुधारित"} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s45} value={"धम्मदेसना — दीक्षाभूमी"} heading />
              <Copy
                style={ui.body}
                value={
                  "रविवार, १७ जानेवारी २०२७ • सकाळी ९:०० IST (पूर्वी सकाळी १०:००)"
                }
              />
              <Copy
                style={ui.body}
                value={"मुख्य स्तूप सभागृह • सर्वांसाठी खुला प्रवेश"}
              />
            </View>
          </View>
          <View style={ui.card}>
            <View style={ui.s93}>
              <Copy style={ui.s242} value={"कायमस्वरूपी दुवा व QR कोड"} />
              <Copy style={ui.s67} value={"एकाच सत्राशी जोडलेला"} />
            </View>
            <View style={ui.s518}>
              <View style={ui.s517}>
                <SvgXml
                  xml={`<svg viewBox="0 0 64 64"  fill="${colors.text}" aria-hidden="true">               <rect x="4" y="4" width="18" height="18" rx="2" fill="none" stroke="${colors.text}" stroke-width="4"></rect>               <rect x="10" y="10" width="6" height="6"></rect>               <rect x="42" y="4" width="18" height="18" rx="2" fill="none" stroke="${colors.text}" stroke-width="4"></rect>               <rect x="48" y="10" width="6" height="6"></rect>               <rect x="4" y="42" width="18" height="18" rx="2" fill="none" stroke="${colors.text}" stroke-width="4"></rect>               <rect x="10" y="48" width="6" height="6"></rect>               <rect x="28" y="6" width="4" height="8"></rect>               <rect x="28" y="18" width="8" height="4"></rect>               <rect x="26" y="28" width="12" height="12" rx="2" fill="none" stroke="${colors.text}" stroke-width="3"></rect>               <rect x="30" y="32" width="4" height="4" ></rect>               <rect x="6" y="28" width="12" height="4"></rect>               <rect x="44" y="28" width="14" height="4"></rect>               <rect x="28" y="44" width="6" height="6"></rect>               <rect x="40" y="44" width="10" height="4"></rect>               <rect x="54" y="42" width="6" height="12"></rect>               <rect x="38" y="54" width="12" height="6"></rect>               <rect x="28" y="54" width="6" height="6"></rect>             </svg>`}
                  width={"100%"}
                  height={"100%"}
                />
              </View>
              <View style={ui.s137}>
                <Copy
                  style={ui.s149}
                  value={"namobudha.org/nagpur/dhammadesana-17jan"}
                />
                <Copy
                  style={ui.body}
                  value={
                    "हा कायमस्वरूपी दुवा आणि QR कोड नेहमी १७ जानेवारीच्या सुधारित सत्राकडेच नेतात."
                  }
                />
              </View>
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s100} index={0}>
                    <Glyph
                      name="content-copy"
                      size={14}
                      color={colors.primary}
                    />
                    <Copy style={ui.s60} value={"दुवा कॉपी करा"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s110} link={2} to="E05">
                    <Glyph name="share" size={14} color={colors.white} />
                    <Copy style={ui.s109} value={"शेअर करा"} />
                  </Action>
                </View>
              </View>
            </View>
            <Slot name="copyFeedback">
              <Copy
                style={ui.s243}
                value={"सुधारित कार्यक्रमाचा कायमस्वरूपी दुवा कॉपी झाला."}
                name="copyFeedback"
              />
            </Slot>
          </View>
          <View style={ui.s523}>
            <View style={ui.s93}>
              <Copy style={ui.s242} value={"मुद्रित सूचना फलक नमुना"} />
              <Copy style={ui.s67} value={"A5 फलकासाठी तयार"} />
            </View>
            <View style={ui.s522}>
              <View style={ui.s519}>
                <View style={ui.s122}>
                  <SvgXml
                    xml={`<svg viewBox="0 0 24 24"  fill="none" stroke="${colors.accent}" stroke-width="1.6" aria-hidden="true">                 <circle cx="12" cy="12" r="9"></circle>                 <circle cx="12" cy="12" r="2.2"></circle>                 <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"></path>               </svg>`}
                    width={20}
                    height={20}
                  />
                  <Copy style={ui.s263} value={"Namo Budha"} />
                </View>
                <Copy style={ui.s67} value={"संदर्भ क्र.: NB-७४२१"} />
              </View>
              <View style={ui.compactStack}>
                <Copy style={ui.s45} value={"धम्मदेसना — दीक्षाभूमी"} />
                <Copy
                  style={ui.s149}
                  value={"तारीख: रविवार, १७ जानेवारी २०२७"}
                />
                <View>
                  <Copy style={ui.s149} value={"सुधारित वेळ: सकाळी ९:०० IST"} />
                  <Copy style={ui.s520} value={"स. १०:००"} />
                </View>
                <Copy
                  style={ui.body}
                  value={"स्थळ: मुख्य स्तूप सभागृह, दीक्षाभूमी, नागपूर"}
                />
              </View>
              <View style={ui.s521}>
                <Copy
                  style={ui.s235}
                  value={"निर्मिती: १४ डिसें २०२६, ९:४१ IST"}
                />
                <Copy style={ui.s235} value={"अधिकृत समिती सूचना"} />
              </View>
            </View>
          </View>
          <View style={ui.section}>
            <Copy style={ui.s51} value={"समिती व्यवस्थापन"} />
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s437} link={3} to="M07">
                    <Glyph name="schedule" size={14} color={colors.primary} />
                    <Copy style={ui.s60} value={"वेळ सुधारा"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s437} link={4} to="M09">
                    <Glyph name="inbox" size={14} color={colors.primary} />
                    <Copy style={ui.s60} value={"दुरुस्ती पेटी (२)"} />
                  </Action>
                </View>
              </View>
            </View>
            <Action style={ui.s524} link={5} to="M08">
              <Glyph name="cancel" size={14} color={colors.danger} />
              <Copy style={ui.s313} value={"कार्यक्रम रद्द करा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
