import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Photo,
  Action,
  Glyph,
  Field,
  Shade,
} from "../../../components";
export default function OriginalHomeScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s197}>
          <View style={ui.s122}>
            <SvgXml
              xml={`<svg width="24" height="24" viewBox="0 0 24 24" fill="none"  aria-hidden="true">           <circle cx="12" cy="12" r="8.5" stroke="${colors.accent}" stroke-width="1.5"></circle>           <circle cx="12" cy="12" r="2.2" stroke="${colors.accent}" stroke-width="1.4"></circle>           <path d="M12 1.5V3.5M12 20.5V22.5M1.5 12H3.5M20.5 12H22.5M4.58 4.58L6 6M18 18L19.42 19.42M19.42 4.58L18 6M6 18L4.58 19.42" stroke="${colors.accent}" stroke-width="1.4" stroke-linecap="round"></path>           <path d="M12 3.5V9.8M12 14.2V20.5M3.5 12H9.8M14.2 12H20.5M6 6L10.45 10.45M13.55 13.55L18 18M18 6L13.55 10.45M10.45 13.55L6 18" stroke="${colors.accent}" stroke-width="1.2"></path>         </svg>`}
              width={24}
              height={24}
            />
            <Copy style={ui.s263} value={"Namo Budha"} />
          </View>
          <View style={ui.s122}>
            <Action style={ui.s441} index={0} label={"शहर निवडा"}>
              <Glyph name="location-on" size={14} color={colors.primary} />
              <Copy style={ui.s440} value={"नागपूर"} />
              <Glyph name="expand-more" size={14} color={colors.mutedText} />
            </Action>
            <Action style={ui.s89} link={0} to="N01" label={"सूचना"}>
              <Glyph name="notifications" size={18} color={colors.text} />
              <View style={ui.s442} />
            </Action>
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s443}>
            <Glyph name="search" size={18} color={colors.mutedText} />
            <Field index={0} style={ui.s69} />
            <Action style={ui.s181} link={1} to="S01">
              <Copy style={ui.s59} value={"शोधा"} />
            </Action>
          </View>
          <View>
            <Action style={ui.s220} link={2} to="E01">
              <Photo
                index={10}
                label={"सुवर्ण संध्याकाळी पांढऱ्या घुमटाची दीक्षाभूमी स्तूप"}
                style={ui.s444}
              />
              <Shade />
              <View style={ui.s445}>
                <View style={ui.s409}>
                  <Glyph name="schedule" size={14} color={colors.accentText} />
                  <Copy style={ui.s294} value={"वेळ बदलली: १० ऐवजी ९ वा."} />
                </View>
              </View>
              <View style={ui.s39}>
                <View style={ui.s36}>
                  <Glyph name="verified" size={14} color={colors.accent} />
                  <Copy style={ui.s109} value={"दीक्षाभूमी • मुख्य स्तूप परिसर"} />
                </View>
                <Copy style={ui.s37} value={"धम्मदेसना"} heading />
                <Copy
                  style={ui.s38}
                  value={"पुढील रविवार, १७ जानेवारी २०२७ • सकाळी ९:०० वा."}
                />
              </View>
            </Action>
          </View>
          <View style={ui.section}>
            <View style={ui.s446}>
              <Copy style={ui.s104} value={"आगामी कार्यक्रम"} heading />
              <Action style={ui.centered} link={3} to="C01">
                <Copy style={ui.s51} value={"सर्व पहा"} />
              </Action>
            </View>
            <View style={ui.section}>
              <View style={ui.s138}>
                <Action style={ui.s225} link={4} to="E01">
                  <View style={ui.s348}>
                    <Photo index={16} label={"धम्मदेसना सभागृह"} style={ui.s347} />
                  </View>
                  <View style={ui.s137}>
                    <View style={ui.s36}>
                      <Copy style={ui.s242} value={"१७ जाने"} />
                      <Copy style={ui.s447} value={"•"} />
                      <Copy style={ui.s448} value={"वेळ बदलली"} />
                    </View>
                    <Copy style={ui.s449} value={"धम्मदेसना आणि सामूहिक वंदना"} />
                    <Copy style={ui.body} value={"दीक्षाभूमी • सकाळी ९:०० वा."} />
                  </View>
                </Action>
                <Action style={ui.s450} index={1} label={"जतन करा"}>
                  <Glyph name="bookmark" size={18} color={colors.primary} />
                </Action>
              </View>
              <View style={ui.s138}>
                <Action style={ui.s225} link={5} to="T01">
                  <View style={ui.s348}>
                    <Photo
                      index={9}
                      label={"त्रिरत्न बुद्ध विहार"}
                      style={ui.s347}
                    />
                  </View>
                  <View style={ui.s137}>
                    <Copy style={ui.s51} value={"१७ जाने • सायंकाळी ५:००"} />
                    <Copy style={ui.s449} value={"भिक्खू संघ मार्गदर्शन व चर्चा"} />
                    <Copy style={ui.body} value={"त्रिरत्न बुद्ध विहार, इंदोरा"} />
                  </View>
                </Action>
                <Action style={ui.s450} index={2} label={"जतन करा"}>
                  <Glyph name="bookmark" size={18} color={colors.mutedText} />
                </Action>
              </View>
              <View style={ui.s138}>
                <Action style={ui.s225} link={6} to="T01">
                  <View style={ui.s348}>
                    <Photo
                      index={14}
                      label={"ड्रॅगन पॅलेस विहार"}
                      style={ui.s347}
                    />
                  </View>
                  <View style={ui.s137}>
                    <Copy style={ui.s51} value={"२२ जाने • सकाळी ७:३०"} />
                    <Copy
                      style={ui.s449}
                      value={"पौर्णिमा विपश्यना व परित्राण पाठ"}
                    />
                    <Copy style={ui.body} value={"ड्रॅगन पॅलेस विहार, कामठी"} />
                  </View>
                </Action>
                <Action style={ui.s450} index={3} label={"जतन करा"}>
                  <Glyph name="bookmark" size={18} color={colors.mutedText} />
                </Action>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
