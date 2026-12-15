import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function DiscussionDetailsScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="CM03" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"चर्चा तपशील"} heading />
          </View>
          <Action style={ui.s214} index={0}>
            <Glyph name="check-circle" size={12} color={colors.primary} />
            <Copy style={ui.s213} value={"सुटले"} name="resolve-label" />
          </Action>
        </View>
        <View style={ui.content}>
          <View style={ui.s256}>
            <View style={ui.s93}>
              <Copy style={ui.s188} value={"मान्यताप्राप्त प्रश्न"} />
              <Copy style={ui.s67} value={"वाचन मंडळ"} />
            </View>
            <Copy
              style={ui.s45}
              value={"अभ्यासाची जुनी पुस्तके कोठे मिळतील?"}
              heading
            />
            <Copy
              style={ui.bodyLarge}
              value={
                "सोनगावमधील इयत्ता १० वी किंवा १२ वीची मराठी माध्यमाची अभ्यास पुस्तके कोणाकडे उपलब्ध असल्यास कृपया कळवावीत."
              }
            />
          </View>
          <Action style={ui.s259} link={1} to="ED05">
            <View style={ui.s122}>
              <Glyph name="school" size={16} color={colors.primaryDark} />
              <Copy style={ui.s258} value={"शालेय अभ्यास व DIKSHA पुस्तके पहा"} />
            </View>
            <Glyph name="chevron-right" size={16} color={colors.primaryDark} />
          </Action>
          <View style={ui.stack}>
            <Copy style={ui.title} value={"२ उपयुक्त उत्तरे"} heading />
            <View style={ui.s231}>
              <View style={ui.compactRowLabel}>
                <Copy style={ui.s121} value={"अनिता वाघमारे"} />
                <Copy style={ui.s79} value={"३ जणांना उपयुक्त"} />
              </View>
              <Copy
                style={ui.body}
                value={
                  "सार्वजनिक गाव वाचनालयाच्या दुसऱ्या कपाटात १० वी व १२ वीची मराठी माध्यमाची मागील वर्षांची पुस्तके उपलब्ध आहेत."
                }
              />
            </View>
            <View style={ui.s231}>
              <View style={ui.compactRowLabel}>
                <Copy style={ui.s121} value={"प्रशांत कांबळे"} />
                <Copy style={ui.s79} value={"२ जणांना उपयुक्त"} />
              </View>
              <Copy
                style={ui.body}
                value={
                  "माझ्याकडे १२ वी विज्ञानाची पुस्तके आहेत. गरज असल्यास संपर्क विनंती पाठवा."
                }
              />
              <View style={ui.s261}>
                <Action style={ui.s260} link={2} to="VB07">
                  <Glyph name="handshake" size={12} color={colors.white} />
                  <Copy style={ui.s117} value={"संमतीने संपर्क विनंती करा"} />
                </Action>
              </View>
            </View>
          </View>
          <View style={ui.s248}>
            <Action style={ui.s223} link={3} to="E06">
              <Glyph name="flag" size={14} color={colors.mutedText} />
              <Copy style={ui.s247} value={"तक्रार करा"} />
            </Action>
            <Action style={ui.s223} index={1}>
              <Glyph name="block" size={14} color={colors.danger} />
              <Copy style={ui.s246} value={"सदस्य ब्लॉक करा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
