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
  Field,
  Slot,
} from "../../../components";
export default function DiscoverServicesScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="H01D" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"व्यवसाय व सेवा"} heading />
          </View>
          <Action style={ui.s118} link={1} to="VB04">
            <Glyph name="add-business" size={12} color={colors.white} />
            <Copy style={ui.s117} value={"नोंदणी करा"} />
          </Action>
        </View>
        <View style={ui.s142}>
          <View style={ui.s120}>
            <Glyph name="search" size={16} color={colors.mutedText} />
            <Field index={0} style={ui.s69} />
          </View>
          <Action style={ui.s124} link={2} to="VG02">
            <View style={ui.s122}>
              <Glyph name="location-on" size={16} color={colors.primary} />
              <Copy style={ui.s121} value={"सोनगाव · नागपूर (५ किमी परिसर)"} />
            </View>
            <Copy style={ui.s123} value={"गाव बदला"} />
          </Action>
          <View style={ui.s127}>
            <Action style={ui.s72} index={0}>
              <Copy style={ui.s116} value={"आज उपलब्ध"} />
            </Action>
            <Action style={ui.s126} index={1}>
              <Copy style={ui.s125} value={"वैयक्तिक"} />
            </Action>
            <Action style={ui.s126} index={2}>
              <Copy style={ui.s125} value={"दुकान"} />
            </Action>
          </View>
          <View style={ui.stack}>
            <View style={ui.row}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s129} index={3}>
                  <Glyph
                    name="content-cut"
                    size={18}
                    color={colors.accentText}
                  />
                  <Copy style={ui.s128} value={"शिंपी"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s131} index={4}>
                  <Glyph
                    name="electrical-services"
                    size={18}
                    color={colors.primary}
                  />
                  <Copy style={ui.s130} value={"इलेक्ट्रिशियन"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s131} index={5}>
                  <Glyph name="work-outline" size={18} color={colors.primary} />
                  <Copy style={ui.s130} value={"करिअर मार्गदर्शक"} />
                </Action>
              </View>
            </View>
          </View>
          <View style={ui.stack}>
            <View style={ui.s133}>
              <Copy style={ui.s132} value={"सोनगावमधील सेवा"} heading />
              <Action style={ui.centered} link={3} to="BL06">
                <Copy style={ui.s78} value={"माझी चौकशी पहा"} />
              </Action>
            </View>
            <Entries />
            <Slot
              name="provider0"
              search={"सुनीता टेलर्स आज उपलब्ध शिंपी • दुकान • सोनगाव"}
            >
              <Action style={ui.s138} link={4} to="BL03">
                <Photo
                  index={12}
                  label={"सुनीता टेलर्स, सोनगाव"}
                  style={ui.s134}
                />
                <View style={ui.s137}>
                  <View style={ui.s80}>
                    <Copy style={ui.s121} value={"सुनीता टेलर्स"} />
                    <Copy style={ui.s136} value={"आज उपलब्ध"} />
                  </View>
                  <Copy style={ui.body} value={"शिंपी • दुकान • सोनगाव"} />
                </View>
              </Action>
            </Slot>
            <Slot
              name="provider1"
              search={
                "bolt प्रवीण मेश्राम वैयक्तिक इलेक्ट्रिशियन • घरगुती वायरिंग • सोनगाव"
              }
            >
              <Action style={ui.s138} link={5} to="BL03">
                <View style={ui.s139}>
                  <Glyph name="bolt" size={20} color={colors.primaryDark} />
                </View>
                <View style={ui.s137}>
                  <View style={ui.s80}>
                    <Copy style={ui.s121} value={"प्रवीण मेश्राम"} />
                    <Copy style={ui.s140} value={"वैयक्तिक"} />
                  </View>
                  <Copy
                    style={ui.body}
                    value={"इलेक्ट्रिशियन • घरगुती वायरिंग • सोनगाव"}
                  />
                </View>
              </Action>
            </Slot>
            <Slot
              name="provider2"
              search={"school अशोक डोंगरे वैयक्तिक नोकरी व करिअर मार्गदर्शक • सोनगाव"}
            >
              <Action style={ui.s138} link={6} to="BL03">
                <View style={ui.s141}>
                  <Glyph name="school" size={20} color={colors.accentText} />
                </View>
                <View style={ui.s137}>
                  <View style={ui.s80}>
                    <Copy style={ui.s121} value={"अशोक डोंगरे"} />
                    <Copy style={ui.s140} value={"वैयक्तिक"} />
                  </View>
                  <Copy
                    style={ui.body}
                    value={"नोकरी व करिअर मार्गदर्शक • सोनगाव"}
                  />
                </View>
              </Action>
            </Slot>
          </View>
        </View>
      </View>
    </Screen>
  );
}
