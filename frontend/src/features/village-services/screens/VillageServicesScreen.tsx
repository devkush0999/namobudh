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
export default function VillageServicesScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VG01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"व्यवसाय व सेवा"} heading />
          </View>
          <Action style={ui.s265} link={1} to="VB04">
            <Copy style={ui.s116} value={"नोंदणी करा"} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <Entries />
          <View style={ui.section}>
            <View style={ui.s70}>
              <Glyph name="search" size={18} color={colors.mutedText} />
              <Field index={0} style={ui.s69} />
              <Slot name="local0" search={"शोधा"}>
                <Action style={ui.s181} link={2} to="VB02">
                  <Copy style={ui.s51} value={"शोधा"} />
                </Action>
              </Slot>
            </View>
            <View style={ui.s75}>
              <Action style={ui.s587} link={3} to="VG02">
                <Glyph
                  name="location-on"
                  size={14}
                  color={colors.primaryDark}
                />
                <Copy style={ui.s586} value={"सोनगाव · नागपूर"} />
              </Action>
              <Action style={ui.s589} index={0}>
                <Glyph name="radar" size={14} color={colors.text} />
                <Copy style={ui.s588} value={"जवळपासचे परिसर"} />
              </Action>
            </View>
          </View>
          <View style={ui.section}>
            <Copy style={ui.s45} value={"सेवा वर्ग"} heading />
            <View style={ui.stack}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Slot name="local1" search={"content_cut शिंपी"}>
                    <Action style={ui.s590} link={4} to="VB02">
                      <Glyph
                        name="content-cut"
                        size={20}
                        color={colors.primary}
                      />
                      <Copy style={ui.s130} value={"शिंपी"} />
                    </Action>
                  </Slot>
                </View>
                <View style={{ flex: 1 }}>
                  <Slot name="local2" search={"bolt वीजतंत्री"}>
                    <Action style={ui.s590} link={5} to="VB02">
                      <Glyph name="bolt" size={20} color={colors.primary} />
                      <Copy style={ui.s130} value={"वीजतंत्री"} />
                    </Action>
                  </Slot>
                </View>
                <View style={{ flex: 1 }}>
                  <Slot name="local3" search={"plumbing नलतंत्री"}>
                    <Action style={ui.s590} link={6} to="VB02">
                      <Glyph name="plumbing" size={20} color={colors.primary} />
                      <Copy style={ui.s130} value={"नलतंत्री"} />
                    </Action>
                  </Slot>
                </View>
                <View style={{ flex: 1 }}>
                  <Slot name="local4" search={"school शिक्षक"}>
                    <Action style={ui.s590} link={7} to="VB02">
                      <Glyph name="school" size={20} color={colors.primary} />
                      <Copy style={ui.s130} value={"शिक्षक"} />
                    </Action>
                  </Slot>
                </View>
              </View>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Slot name="local5" search={"build मेकॅनिक"}>
                    <Action style={ui.s590} link={8} to="VB02">
                      <Glyph name="build" size={20} color={colors.primary} />
                      <Copy style={ui.s130} value={"मेकॅनिक"} />
                    </Action>
                  </Slot>
                </View>
                <View style={{ flex: 1 }}>
                  <Slot name="local6" search={"agriculture शेतकरी"}>
                    <Action style={ui.s590} link={9} to="VB02">
                      <Glyph
                        name="agriculture"
                        size={20}
                        color={colors.primary}
                      />
                      <Copy style={ui.s130} value={"शेतकरी"} />
                    </Action>
                  </Slot>
                </View>
                <View style={{ flex: 1 }}>
                  <Slot name="local7" search={"storefront दुकान"}>
                    <Action style={ui.s590} link={10} to="VB02">
                      <Glyph
                        name="storefront"
                        size={20}
                        color={colors.primary}
                      />
                      <Copy style={ui.s130} value={"दुकान"} />
                    </Action>
                  </Slot>
                </View>
                <View style={{ flex: 1 }}>
                  <Slot name="local8" search={"computer संगणक"}>
                    <Action style={ui.s590} link={11} to="VB02">
                      <Glyph name="computer" size={20} color={colors.primary} />
                      <Copy style={ui.s130} value={"संगणक"} />
                    </Action>
                  </Slot>
                </View>
              </View>
            </View>
          </View>
          <View style={ui.section}>
            <Copy style={ui.s45} value={"गावातील शिफारस सेवा"} heading />
            <Slot
              name="local9"
              search={
                "शिंपी • सुनीता टेलर्स उपलब्ध सुनीता मोरे सोनगाव · ब्लाउज व कपडे दुरुस्ती"
              }
            >
              <Action style={ui.s138} link={12} to="VB03">
                <Photo index={12} label={"सुनीता टेलर्स"} style={ui.s134} />
                <View style={ui.s137}>
                  <View style={ui.s80}>
                    <Copy style={ui.s79} value={"शिंपी • सुनीता टेलर्स"} />
                    <Copy style={ui.s591} value={"उपलब्ध"} />
                  </View>
                  <Copy style={ui.title} value={"सुनीता मोरे"} />
                  <Copy style={ui.body} value={"सोनगाव · ब्लाउज व कपडे दुरुस्ती"} />
                </View>
              </Action>
            </Slot>
            <Slot
              name="local10"
              search={
                "bolt वीजतंत्री • वैयक्तिक उपलब्ध प्रकाश ढोले सोनगाव · सौर पंप व घरगुती वीज"
              }
            >
              <Action style={ui.s138} link={13} to="VB03">
                <View style={ui.s592}>
                  <Glyph name="bolt" size={20} color={colors.primary} />
                </View>
                <View style={ui.s137}>
                  <View style={ui.s80}>
                    <Copy style={ui.s79} value={"वीजतंत्री • वैयक्तिक"} />
                    <Copy style={ui.s591} value={"उपलब्ध"} />
                  </View>
                  <Copy style={ui.title} value={"प्रकाश ढोले"} />
                  <Copy style={ui.body} value={"सोनगाव · सौर पंप व घरगुती वीज"} />
                </View>
              </Action>
            </Slot>
          </View>
          <Action style={ui.s98} link={14} to="VB04">
            <Glyph name="add-business" size={14} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"माझी नोंदणी करा"} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
