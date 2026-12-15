import { colors } from "../../../theme";
import { Entries } from "../../../Activity";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Photo,
  Action,
  Glyph,
  Shade,
  HomeHeader,
} from "../../../components";
export default function HomeScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <HomeHeader />
        <View style={ui.s187}>
          <View style={ui.s470}>
            <Action style={ui.s122} link={2} to="VG01">
              <View style={ui.s469}>
                <Glyph name="cottage" size={14} color={colors.accentText} />
              </View>
              <View style={ui.shrink}>
                <Copy style={ui.s66} value={"माझं गाव"} />
                <Copy style={ui.titleSmall} value={"सोनगाव · नागपूर"} />
              </View>
            </Action>
            <Action style={ui.s229} link={3} to="VG02">
              <Copy style={ui.s86} value={"बदला"} />
            </Action>
          </View>
          <Action style={ui.s471} link={4} to="E01">
            <View style={ui.s122}>
              <Glyph name="schedule" size={16} color={colors.accentText} />
              <Copy
                style={ui.s294}
                value={"वेळ बदलली: धम्मदेसना आता सकाळी ९:०० वा."}
              />
            </View>
            <Glyph name="chevron-right" size={14} color={colors.accentText} />
          </Action>
          <View>
            <Action style={ui.s220} link={5} to="E01">
              <Photo
                index={10}
                label={"सुवर्ण संध्याकाळी पांढऱ्या घुमटाची दीक्षाभूमी स्तूप, नागपूर"}
                style={ui.s156}
              />
              <Shade />
              <View style={ui.s219}>
                <View style={ui.compactText}>
                  <View style={ui.s36}>
                    <Glyph name="verified" size={12} color={colors.accent} />
                    <Copy style={ui.s117} value={"दीक्षाभूमी, नागपूर"} />
                  </View>
                  <Copy
                    style={ui.s216}
                    value={"धम्मदेसना • १७ जानेवारी २०२७"}
                    heading
                  />
                </View>
                <View style={ui.s472}>
                  <Glyph
                    name="arrow-forward"
                    size={14}
                    color={colors.primary}
                  />
                </View>
              </View>
            </Action>
          </View>
          <View>
            <Action style={ui.s456} link={6} to="B01">
              <View style={ui.s473}>
                <Photo index={1} label={"डॉ. बाबासाहेब आंबेडकर"} style={ui.s347} />
              </View>
              <View style={ui.s137}>
                <Copy style={ui.s465} value={"डॉ. बाबासाहेब आंबेडकर"} heading />
                <Copy style={ui.s338} value={"जीवन, लेखन आणि धम्म"} />
              </View>
              <View style={ui.s466}>
                <Glyph name="arrow-forward" size={16} color={colors.accent} />
              </View>
            </Action>
          </View>
          <View style={ui.s479}>
            <View style={ui.s99}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s475} link={7} to="JP01">
                  <View style={ui.s474}>
                    <Glyph
                      name="self-improvement"
                      size={20}
                      color={colors.accentText}
                    />
                  </View>
                  <View style={ui.compactStack}>
                    <Copy style={ui.title} value={"नामजप"} />
                    <Copy style={ui.body} value={"वंदना व ध्यान"} />
                  </View>
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s475} link={8} to="ED01">
                  <View style={ui.s476}>
                    <Glyph
                      name="menu-book"
                      size={20}
                      color={colors.primaryDark}
                    />
                  </View>
                  <View style={ui.compactStack}>
                    <Copy style={ui.title} value={"शिक्षण"} />
                    <Copy style={ui.body} value={"ग्रंथ व वाचन"} />
                  </View>
                </Action>
              </View>
            </View>
            <View style={ui.s99}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s475} link={9} to="CM01">
                  <View style={ui.s477}>
                    <Glyph name="groups" size={20} color={colors.successText} />
                  </View>
                  <View style={ui.compactStack}>
                    <Copy style={ui.title} value={"समुदाय"} />
                    <Copy style={ui.body} value={"गावातील उपक्रम"} />
                  </View>
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s475} link={10} to="BL01">
                  <View style={ui.s478}>
                    <Glyph name="storefront" size={20} color={colors.primary} />
                  </View>
                  <View style={ui.compactStack}>
                    <Copy style={ui.title} value={"व्यवसाय"} />
                    <Copy style={ui.body} value={"स्थानिक सेवा"} />
                  </View>
                </Action>
              </View>
            </View>
          </View>
          <View style={ui.stack}>
            <View style={ui.s467}>
              <Copy style={ui.s104} value={"गावातील पुढील कार्यक्रम"} heading />
              <Action style={ui.centered} link={11} to="VE01">
                <Copy style={ui.s51} value={"सर्व पहा"} />
              </Action>
            </View>
            <Action style={ui.s138} link={12} to="VE02">
              <View style={ui.s468}>
                <Photo
                  index={3}
                  label={"सार्वजनिक गाव वाचनालय, सोनगाव"}
                  style={ui.s347}
                />
              </View>
              <View style={ui.s137}>
                <Copy style={ui.s78} value={"२४ जाने २०२७ • सायं. ५:००"} />
                <Copy style={ui.titleSmall} value={"पुस्तक वाचन मंडळ"} />
                <Copy style={ui.body} value={"सार्वजनिक गाव वाचनालय, सोनगाव"} />
              </View>
              <Glyph name="chevron-right" size={16} color={colors.mutedText} />
            </Action>
          </View>
        </View>
      </View>
      <View style={{ paddingHorizontal: 18 }}>
        <Entries />
      </View>
    </Screen>
  );
}
