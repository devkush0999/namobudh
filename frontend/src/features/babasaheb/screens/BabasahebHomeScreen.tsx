import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph, Shade } from "../../../components";
export default function BabasahebHomeScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action
              style={ui.iconButton}
              link={0}
              to="H01D"
              label={"मुख्यपृष्ठावर परत जा"}
            >
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"बाबासाहेब"} heading />
              <Copy style={ui.body} value={"जीवन, लेखन आणि धम्म"} />
            </View>
          </View>
          <Action style={ui.iconButton} link={1} to="E05" label={"शेअर करा"}>
            <Glyph name="share" size={18} color={colors.text} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s40}>
            <Photo
              index={1}
              label={"डॉ. भीमराव रामजी आंबेडकर यांचे छायाचित्र"}
              style={ui.s33}
            />
            <Shade />
            <View style={ui.s39}>
              <View style={ui.s36}>
                <SvgXml
                  xml={`<svg width="18" height="18" viewBox="0 0 24 24" fill="none"  aria-hidden="true">               <circle cx="12" cy="12" r="9" stroke="${colors.accent}" stroke-width="1.6"></circle>               <circle cx="12" cy="12" r="2.2" stroke="${colors.accent}" stroke-width="1.5"></circle>               <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" stroke="${colors.accent}" stroke-width="1.3"></path>             </svg>`}
                  width={18}
                  height={18}
                />
                <Copy
                  style={ui.s35}
                  value={"भारतरत्न • भारतीय संविधानाचे शिल्पकार"}
                />
              </View>
              <Copy style={ui.s37} value={"डॉ. बाबासाहेब आंबेडकर"} heading />
              <Copy style={ui.s38} value={"१४ एप्रिल १८९१ – ६ डिसेंबर १९५६"} />
            </View>
          </View>
          <View>
            <Action style={ui.s44} link={2} to="B04">
              <View style={ui.compactText}>
                <Copy style={ui.s41} value={"वाचन सुरू ठेवा • खंड ११, पृष्ठ ३०६"} />
                <Copy style={ui.title} value={"The Buddha and His Dhamma"} />
                <Copy
                  style={ui.body}
                  value={"जन्मापेक्षा व्यक्तीच्या गुणांना महत्त्व का द्यावे?"}
                />
              </View>
              <View style={ui.s43}>
                <Glyph name="menu-book" size={16} color={colors.white} />
              </View>
            </Action>
          </View>
          <View style={ui.section}>
            <Copy style={ui.s45} value={"प्रमुख विभाग"} />
            <Action style={ui.s47} link={3} to="B02">
              <View style={ui.headerGroup}>
                <View style={ui.s46}>
                  <Glyph name="timeline" size={20} color={colors.primary} />
                </View>
                <View style={ui.shrink}>
                  <Copy style={ui.title} value={"जीवनप्रवास"} />
                  <Copy
                    style={ui.body}
                    value={"१८९१ ते १९५६ मधील ऐतिहासिक टप्पे व नागपूर धम्मदीक्षा"}
                  />
                </View>
              </View>
              <Glyph name="chevron-right" size={18} color={colors.primary} />
            </Action>
            <Action style={ui.s47} link={4} to="B03">
              <View style={ui.headerGroup}>
                <View style={ui.s46}>
                  <Glyph
                    name="library-books"
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <View style={ui.shrink}>
                  <Copy style={ui.title} value={"ग्रंथालय"} />
                  <Copy
                    style={ui.body}
                    value={"मूळ इंग्रजी ग्रंथ व सोप्या मराठी वाचन मार्गदर्शिका"}
                  />
                </View>
              </View>
              <Glyph name="chevron-right" size={18} color={colors.primary} />
            </Action>
            <Action style={ui.s47} link={5} to="B05">
              <View style={ui.headerGroup}>
                <View style={ui.s48}>
                  <Glyph name="event" size={20} color={colors.accentText} />
                </View>
                <View style={ui.shrink}>
                  <Copy style={ui.title} value={"स्मृतिदिन व कार्यक्रम"} />
                  <Copy
                    style={ui.body}
                    value={"जयंती, धम्मदीक्षा दिन, महापरिनिर्वाण व नागपूर अभ्यास सत्रे"}
                  />
                </View>
              </View>
              <Glyph name="chevron-right" size={18} color={colors.primary} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
