import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function EducationHomeScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="H01D" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"शिक्षण"} heading />
              <Copy style={ui.body} value={"धम्म, अभ्यास आणि मार्गदर्शन"} />
            </View>
          </View>
          <Action style={ui.s214} link={1} to="B03">
            <Glyph name="local-library" size={14} color={colors.primary} />
            <Copy style={ui.s213} value={"ग्रंथालय"} />
          </Action>
        </View>
        <View style={ui.content}>
          <View>
            <Action style={ui.s341} link={2} to="ED02">
              <View style={ui.s93}>
                <View style={ui.s233}>
                  <Glyph
                    name="auto-stories"
                    size={12}
                    color={colors.accentText}
                  />
                  <Copy style={ui.s232} value={"वाचन सुरू ठेवा"} />
                </View>
                <Copy style={ui.s337} value={"१ / ३ पूर्ण"} />
              </View>
              <View style={ui.s340}>
                <View style={ui.compactText}>
                  <Copy style={ui.s57} value={"धम्माची ओळख"} heading />
                  <Copy style={ui.s338} value={"पुढील पाठ: त्रिशरण • ४ मिनिटे"} />
                </View>
                <View style={ui.s339}>
                  <Glyph name="arrow-forward" size={16} color={colors.accent} />
                </View>
              </View>
            </Action>
          </View>
          <View style={ui.stack}>
            <Copy style={ui.title} value={"अभ्यास विभाग"} heading />
            <View style={ui.s346}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s221} link={3} to="ED02">
                    <View style={ui.s342}>
                      <Glyph name="spa" size={16} color={colors.accentText} />
                    </View>
                    <View style={ui.shrink}>
                      <Copy style={ui.titleSmall} value={"धम्म"} />
                      <Copy style={ui.body} value={"मूलभूत पाठ"} />
                    </View>
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s221} link={4} to="B01">
                    <View style={ui.s343}>
                      <Glyph
                        name="history-edu"
                        size={16}
                        color={colors.primaryDark}
                      />
                    </View>
                    <View style={ui.shrink}>
                      <Copy style={ui.titleSmall} value={"बाबासाहेब"} />
                      <Copy style={ui.body} value={"लेखन व विचार"} />
                    </View>
                  </Action>
                </View>
              </View>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s221} link={5} to="ED05">
                    <View style={ui.s344}>
                      <Glyph
                        name="school"
                        size={16}
                        color={colors.successText}
                      />
                    </View>
                    <View style={ui.shrink}>
                      <Copy style={ui.titleSmall} value={"शालेय अभ्यास"} />
                      <Copy style={ui.body} value={"DIKSHA व QR"} />
                    </View>
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s221} link={6} to="ED06">
                    <View style={ui.s345}>
                      <Glyph
                        name="fact-check"
                        size={16}
                        color={colors.primary}
                      />
                    </View>
                    <View style={ui.shrink}>
                      <Copy style={ui.titleSmall} value={"शिष्यवृत्ती"} />
                      <Copy style={ui.body} value={"MahaDBT माहिती"} />
                    </View>
                  </Action>
                </View>
              </View>
            </View>
          </View>
          <View>
            <Action style={ui.s349} link={7} to="B03">
              <View style={ui.s348}>
                <Photo
                  index={6}
                  label={"सार्वजनिक वाचनालय व पुस्तकांचे कपाट"}
                  style={ui.s347}
                />
              </View>
              <View style={ui.s137}>
                <Copy style={ui.s78} value={"वाचन संग्रह"} />
                <Copy style={ui.titleSmall} value={"डॉ. आंबेडकर ग्रंथालय"} />
                <Copy style={ui.body} value={"निवडक ग्रंथ व वाचन मार्गदर्शक"} />
              </View>
              <Glyph name="chevron-right" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.stack}>
            <Copy style={ui.title} value={"स्थानिक अभ्यास मंडळ"} heading />
            <Action style={ui.s138} link={8} to="VE02">
              <View style={ui.s348}>
                <Photo
                  index={3}
                  label={"सोनगाव वाचनालयात एकत्र वाचन करणारे रहिवासी"}
                  style={ui.s347}
                />
              </View>
              <View style={ui.s137}>
                <Copy style={ui.s41} value={"२४ जाने २०२७ • सायं. ५:००"} />
                <Copy style={ui.titleSmall} value={"पुस्तक वाचन मंडळ"} />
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
