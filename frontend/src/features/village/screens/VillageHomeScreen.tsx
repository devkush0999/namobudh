import { colors } from "../../../theme";
import { Entries } from "../../../Activity";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph, Shade } from "../../../components";
export default function VillageHomeScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="H01D" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"माझं गाव"} heading />
          </View>
          <Action style={ui.s424} link={1} to="VG02">
            <Copy style={ui.s59} value={"गाव बदला"} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <Entries />
          <View style={ui.s220}>
            <Photo
              index={2}
              label={"सोनगाव, नागपूर ग्रामीण परिसर"}
              style={ui.s54}
            />
            <Shade />
            <View style={ui.s646}>
              <View style={ui.compactText}>
                <Copy style={ui.s644} value={"नमुना गाव"} />
                <Copy style={ui.s462} value={"सोनगाव · नागपूर"} heading />
                <Copy style={ui.s645} value={"तालुका कामठी • ३ आगामी कार्यक्रम"} />
              </View>
            </View>
          </View>
          <View style={ui.section}>
            <View style={ui.s99}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s648} link={2} to="VE04">
                  <Glyph name="add-circle" size={20} color={colors.accent} />
                  <Copy style={ui.s647} value={"कार्यक्रम जोडा"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s650} link={3} to="VB04">
                  <Glyph name="handyman" size={20} color={colors.primary} />
                  <Copy style={ui.s649} value={"माझी सेवा नोंदवा"} />
                </Action>
              </View>
            </View>
          </View>
          <View style={ui.section}>
            <View style={ui.s467}>
              <Copy style={ui.s104} value={"गावातील आगामी उपक्रम"} />
              <Action style={ui.centered} link={4} to="VE01">
                <Copy style={ui.s51} value={"सर्व पहा"} />
              </Action>
            </View>
            <Action style={ui.s138} link={5} to="VE02">
              <View style={ui.s652}>
                <Copy style={ui.s651} value={"२४"} />
                <Copy style={ui.s336} value={"जाने"} />
              </View>
              <View style={ui.s316}>
                <Copy style={ui.title} value={"पुस्तक वाचन मंडळ"} />
                <Copy
                  style={ui.body}
                  value={"सार्वजनिक गाव वाचनालय • १८/३० सहभागी"}
                />
              </View>
              <Glyph name="chevron-right" size={18} color={colors.primary} />
            </Action>
            <Action style={ui.s138} link={6} to="VE01">
              <View style={ui.s654}>
                <Copy style={ui.s653} value={"२६"} />
                <Copy style={ui.s157} value={"जाने"} />
              </View>
              <View style={ui.s316}>
                <Copy style={ui.title} value={"युवा क्रीडा स्पर्धा"} />
                <Copy style={ui.body} value={"शाळा मैदान • २४ सहभागी"} />
              </View>
              <Glyph name="chevron-right" size={18} color={colors.mutedText} />
            </Action>
            <Action style={ui.s138} link={7} to="VE01">
              <View style={ui.s656}>
                <Copy style={ui.s655} value={"३०"} />
                <Copy style={ui.s135} value={"जाने"} />
              </View>
              <View style={ui.s316}>
                <Copy style={ui.title} value={"गावातील स्वच्छता मोहीम"} />
                <Copy style={ui.body} value={"चावडी चौक • १५ सहभागी"} />
              </View>
              <Glyph name="chevron-right" size={18} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.section}>
            <View style={ui.s467}>
              <Copy style={ui.s104} value={"व्यवसाय व सेवा"} />
              <Action style={ui.centered} link={8} to="VB01">
                <Copy style={ui.s51} value={"सर्व पहा"} />
              </Action>
            </View>
            <View style={ui.s597}>
              <Copy style={ui.s657} value={"शेती व अवजारे"} />
              <Copy style={ui.s596} value={"दुरुस्ती व वीज"} />
              <Copy style={ui.s596} value={"शिक्षण व मार्गदर्शन"} />
            </View>
            <View style={ui.s103}>
              <View style={ui.s489}>
                <View style={ui.shrink}>
                  <Copy style={ui.titleSmall} value={"प्रकाश ढोले"} />
                  <Copy
                    style={ui.body}
                    value={"सौर पंप व मोटार दुरुस्ती • सोनगाव"}
                  />
                </View>
                <Copy style={ui.s188} value={"उपलब्ध"} />
              </View>
              <View style={ui.s489}>
                <View style={ui.shrink}>
                  <Copy style={ui.titleSmall} value={"सुनिता वाघमारे"} />
                  <Copy
                    style={ui.body}
                    value={"शिलाई व महिला प्रशिक्षण • सोनगाव"}
                  />
                </View>
                <Copy style={ui.s188} value={"उपलब्ध"} />
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
