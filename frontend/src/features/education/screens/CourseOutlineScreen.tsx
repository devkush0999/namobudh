import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function CourseOutlineScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="ED01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"धम्माची ओळख"} heading />
          </View>
          <Action style={ui.s214} index={0}>
            <Glyph
              name="download-for-offline"
              size={14}
              color={colors.primary}
            />
            <Copy style={ui.s213} value={"ऑफलाइन जतन"} name="offline-label" />
          </Action>
        </View>
        <View style={ui.content}>
          <View style={ui.s256}>
            <View style={ui.s93}>
              <Copy style={ui.s158} value={"१ / ३ पाठ पूर्ण"} />
              <View style={ui.s223}>
                <Glyph name="menu-book" size={14} color={colors.mutedText} />
                <Copy style={ui.s67} value={"ऑडिओशिवाय वाचनीय"} />
              </View>
            </View>
            <Copy style={ui.s45} value={"बुद्ध, धम्म आणि दैनंदिन आचरण"} heading />
            <Copy
              style={ui.body}
              value={
                "तीन लहान आणि सोप्या मराठी पाठांतून धम्माची मूलभूत ओळख. सर्व पाठ केवळ मजकूर स्वरूपातही पूर्ण वाचता येतात."
              }
            />
          </View>
          <View style={ui.stack}>
            <Copy style={ui.title} value={"तीन लहान पाठ"} heading />
            <Action style={ui.s227} link={3} to="ED03">
              <View style={ui.headerGroup}>
                <View style={ui.s344}>
                  <Glyph
                    name="check-circle"
                    size={16}
                    color={colors.successText}
                  />
                </View>
                <View style={ui.shrink}>
                  <Copy style={ui.titleSmall} value={"१. धम्म म्हणजे काय?"} />
                  <Copy style={ui.body} value={"पूर्ण • ३ मिनिटे"} />
                </View>
              </View>
              <Copy style={ui.s350} value={"पूर्ण"} />
            </Action>
            <Action style={ui.s351} link={1} to="ED03">
              <View style={ui.headerGroup}>
                <View style={ui.s342}>
                  <Glyph
                    name="play-circle"
                    size={16}
                    color={colors.accentText}
                  />
                </View>
                <View style={ui.shrink}>
                  <Copy style={ui.s78} value={"सध्याचा पाठ"} />
                  <Copy style={ui.title} value={"२. त्रिशरण"} />
                  <Copy style={ui.body} value={"४ मिनिटे • मजकूर उपलब्ध"} />
                </View>
              </View>
              <Glyph name="arrow-forward" size={16} color={colors.primary} />
            </Action>
            <Action style={ui.s227} link={4} to="ED03">
              <View style={ui.headerGroup}>
                <View style={ui.s345}>
                  <Glyph name="article" size={16} color={colors.mutedText} />
                </View>
                <View style={ui.shrink}>
                  <Copy style={ui.titleSmall} value={"३. पंचशील"} />
                  <Copy style={ui.body} value={"५ मिनिटे"} />
                </View>
              </View>
              <Copy style={ui.s352} value={"पुढील पाठ"} />
            </Action>
          </View>
          <Action style={ui.primaryButton} link={2} to="ED03">
            <Glyph name="menu-book" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"त्रिशरण पाठ सुरू ठेवा"} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
