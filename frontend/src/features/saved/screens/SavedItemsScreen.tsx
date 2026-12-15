import { colors } from "../../../theme";
import { Entries } from "../../../Activity";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function SavedItemsScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s197}>
          <View style={ui.s122}>
            <SvgXml
              xml={`<svg width="22" height="22" viewBox="0 0 24 24" fill="none"  aria-hidden="true">           <circle cx="12" cy="12" r="8.5" stroke="${colors.accent}" stroke-width="1.5"></circle>           <circle cx="12" cy="12" r="2.2" stroke="${colors.accent}" stroke-width="1.4"></circle>           <path d="M12 3.5V9.8M12 14.2V20.5M3.5 12H9.8M14.2 12H20.5M6 6L10.45 10.45M13.55 13.55L18 18M18 6L13.55 10.45M10.45 13.55L6 18" stroke="${colors.accent}" stroke-width="1.2"></path>         </svg>`}
              width={22}
              height={22}
            />
            <Copy style={ui.flexHeading} value={"जतन केलेले"} heading />
          </View>
          <Action style={ui.s89} link={0} to="N01" label={"सूचना"}>
            <Glyph name="notifications" size={18} color={colors.text} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.section}>
            <View style={ui.s467}>
              <Copy style={ui.s132} value={"सक्रिय स्मरणपत्रे (वेळेनुसार)"} heading />
              <Copy style={ui.s242} value={"२ नियोजित"} />
            </View>
            <Action style={ui.s47} link={1} to="E03">
              <View style={ui.compactText}>
                <Copy
                  style={ui.s51}
                  value={"स्मरणपत्र: १६ जानेवारी • सकाळी ९:०० (IST)"}
                />
                <Copy style={ui.title} value={"धम्मदेसना आणि सामूहिक वंदना"} />
                <Copy
                  style={ui.body}
                  value={"दीक्षाभूमी • रविवार, १७ जानेवारी स. ९:०० वा."}
                />
              </View>
              <Glyph
                name="notifications-active"
                size={18}
                color={colors.primary}
              />
            </Action>
            <Action style={ui.s47} link={2} to="E03">
              <View style={ui.compactText}>
                <Copy
                  style={ui.s51}
                  value={"स्मरणपत्र: २१ जानेवारी • सायंकाळी ७:०० (IST)"}
                />
                <Copy
                  style={ui.title}
                  value={"पौर्णिमा विपश्यना व परित्राण पाठ"}
                />
                <Copy style={ui.body} value={"ड्रॅगन पॅलेस विहार, कामठी"} />
              </View>
              <Glyph
                name="notifications-active"
                size={18}
                color={colors.primary}
              />
            </Action>
          </View>
          <View style={ui.section}>
            <View style={ui.s467}>
              <Copy
                style={ui.s132}
                value={"शांतपणे जतन केलेले (सूचनांशिवाय)"}
                heading
              />
              <Copy style={ui.s247} value={"१ जतन"} />
            </View>
            <Action style={ui.s47} link={3} to="T01">
              <View style={ui.compactText}>
                <Copy style={ui.caption} value={"केवळ यादीत जतन"} />
                <Copy style={ui.title} value={"भिक्खू संघ मार्गदर्शन व चर्चा"} />
                <Copy style={ui.body} value={"त्रिरत्न बुद्ध विहार, इंदोरा"} />
              </View>
              <Glyph name="bookmark" size={18} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.section}>
            <View style={ui.s467}>
              <Copy style={ui.s583} value={"रद्द झालेले कार्यक्रम"} heading />
            </View>
            <Action style={ui.s585} link={4} to="E08">
              <View style={ui.compactText}>
                <Copy style={ui.s331} value={"रद्द • स्मरणपत्र बंद केले"} />
                <Copy style={ui.s584} value={"सायंकाळचे विपश्यना सत्र"} />
                <Copy style={ui.s429} value={"शांतीवन बुद्ध विहार, अजनी"} />
              </View>
              <Glyph name="event-busy" size={18} color={colors.dangerText} />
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
