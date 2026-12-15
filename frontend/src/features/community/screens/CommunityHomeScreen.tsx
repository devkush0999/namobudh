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
  Slot,
} from "../../../components";
export default function CommunityHomeScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="H01D" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"समुदाय"} heading />
          </View>
          <Action style={ui.s214} link={1} to="VG02">
            <Glyph name="location-on" size={14} color={colors.primary} />
            <Copy style={ui.s213} value={"सोनगाव · नागपूर"} />
          </Action>
        </View>
        <View style={ui.content}>
          <Entries />
          <View style={ui.s220}>
            <Photo
              index={11}
              label={"सोनगाव, नागपूर जिल्हा ग्रामीण परिसर"}
              style={ui.s156}
            />
            <Shade />
            <View style={ui.s219}>
              <View style={ui.compactText}>
                <Copy style={ui.s215} value={"सोनगाव समुदाय"} />
                <Copy style={ui.s216} value={"एकत्र वाचन व गाव उपक्रम"} heading />
              </View>
              <Action style={ui.s218} link={2} to="VE04">
                <Glyph name="add" size={12} color={colors.deepAccentText} />
                <Copy style={ui.s217} value={"कार्यक्रम"} />
              </Action>
            </View>
          </View>
          <View style={ui.stack}>
            <View style={ui.row}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s221} link={3} to="VE01">
                  <Glyph name="event" size={16} color={colors.primary} />
                  <Copy style={ui.s121} value={"आगामी कार्यक्रम"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s221} link={4} to="CM04">
                  <Glyph name="forum" size={16} color={colors.primary} />
                  <Copy style={ui.s121} value={"प्रश्न विचारा"} />
                </Action>
              </View>
            </View>
          </View>
          <View style={ui.stack}>
            <View style={ui.s93}>
              <Copy style={ui.s132} value={"गाव मंडळे"} heading />
              <View style={ui.s223}>
                <Action style={ui.s72} index={0}>
                  <Copy style={ui.s116} value={"सर्व"} />
                </Action>
                <Action style={ui.s222} index={1}>
                  <Copy style={ui.s125} value={"माझी मंडळे"} />
                </Action>
              </View>
            </View>
            <View style={ui.stack}>
              <Slot
                name="circle0"
                search={"menu_book वाचन मंडळ १९ सदस्य • सार्वजनिक वाचनालय सदस्य"}
              >
                <View style={ui.s227}>
                  <Action style={ui.s225} link={5} to="CM02">
                    <View style={ui.s224}>
                      <Glyph
                        name="menu-book"
                        size={18}
                        color={colors.accentText}
                      />
                    </View>
                    <View style={ui.shrink}>
                      <Copy style={ui.titleSmall} value={"वाचन मंडळ"} />
                      <Copy
                        style={ui.body}
                        value={"१९ सदस्य • सार्वजनिक वाचनालय"}
                      />
                    </View>
                  </Action>
                  <Action style={ui.s226} link={6} to="CM03">
                    <Copy style={ui.s135} value={"सदस्य"} />
                  </Action>
                </View>
              </Slot>
              <Slot
                name="circle1"
                search={"handyman कौशल्य मार्गदर्शन १४ सदस्य • युवा व विद्यार्थी पहा"}
              >
                <View style={ui.s227}>
                  <View style={ui.s225}>
                    <View style={ui.s228}>
                      <Glyph
                        name="handyman"
                        size={18}
                        color={colors.primaryDark}
                      />
                    </View>
                    <View style={ui.shrink}>
                      <Copy style={ui.titleSmall} value={"कौशल्य मार्गदर्शन"} />
                      <Copy
                        style={ui.body}
                        value={"१४ सदस्य • युवा व विद्यार्थी"}
                      />
                    </View>
                  </View>
                  <Action style={ui.s229} link={7} to="CM02">
                    <Copy style={ui.s86} value={"पहा"} />
                  </Action>
                </View>
              </Slot>
              <Slot
                name="circle2"
                search={
                  "cleaning_services गाव स्वच्छता २२ सदस्य • रविवार श्रमदान पहा"
                }
              >
                <View style={ui.s227}>
                  <View style={ui.s225}>
                    <View style={ui.s230}>
                      <Glyph
                        name="cleaning-services"
                        size={18}
                        color={colors.successText}
                      />
                    </View>
                    <View style={ui.shrink}>
                      <Copy style={ui.titleSmall} value={"गाव स्वच्छता"} />
                      <Copy style={ui.body} value={"२२ सदस्य • रविवार श्रमदान"} />
                    </View>
                  </View>
                  <Action style={ui.s229} link={8} to="CM02">
                    <Copy style={ui.s86} value={"पहा"} />
                  </Action>
                </View>
              </Slot>
            </View>
          </View>
          <View style={ui.stack}>
            <View style={ui.s133}>
              <Copy style={ui.s132} value={"गावातील उपयुक्त प्रश्न"} heading />
              <Action style={ui.centered} link={9} to="CM04">
                <Copy style={ui.s78} value={"नवीन प्रश्न"} />
              </Action>
            </View>
            <Action style={ui.s231} link={10} to="CM05">
              <View style={ui.s93}>
                <Copy style={ui.s79} value={"वाचन मंडळ"} />
                <Copy style={ui.s67} value={"२ उपयुक्त उत्तरे"} />
              </View>
              <Copy
                style={ui.titleSmall}
                value={"अभ्यासाची जुनी पुस्तके कोठे मिळतील?"}
              />
              <Copy
                style={ui.body}
                value={"इयत्ता १० वी व १२ वी मराठी माध्यम पुस्तकांबाबत मार्गदर्शन..."}
              />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
