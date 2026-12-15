import { colors } from "../../../theme";
import { Entries } from "../../../Activity";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph, Slot } from "../../../components";
export default function VillageEventsScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VG01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"गावातील कार्यक्रम"} heading />
              <Copy style={ui.body} value={"सोनगाव · नागपूर"} />
            </View>
          </View>
          <Action style={ui.s118} link={1} to="VE04">
            <Glyph name="add" size={14} color={colors.white} />
            <Copy style={ui.s109} value={"जोडा"} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s595}>
            <Action style={ui.s265} index={0}>
              <Copy style={ui.s71} value={"सर्व"} />
            </Action>
            <Action style={ui.s424} index={1}>
              <Copy style={ui.s73} value={"आज"} />
            </Action>
            <Action style={ui.s424} index={2}>
              <Copy style={ui.s73} value={"या आठवड्यात"} />
            </Action>
            <Action style={ui.s424} index={3}>
              <Copy style={ui.s73} value={"मी सहभागी"} />
            </Action>
          </View>
          <Entries />
          <Slot
            name="card0"
            search={
              "समुदाय आयोजक (विहार समिती नव्हे) १८ / ३० सहभागी पुस्तक वाचन मंडळ रविवार, २४ जानेवारी २०२७ • सायं. ५:०० IST सार्वजनिक गाव वाचनालय, सोनगाव"
            }
          >
            <View style={ui.s160}>
              <Action link={2} to="VE02">
                <Photo
                  index={3}
                  label={"सार्वजनिक गाव वाचनालय"}
                  style={ui.s278}
                />
                <View style={ui.s237}>
                  <View style={ui.s93}>
                    <Copy
                      style={ui.s158}
                      value={"समुदाय आयोजक (विहार समिती नव्हे)"}
                    />
                    <Copy style={ui.s242} value={"१८ / ३० सहभागी"} />
                  </View>
                  <Copy style={ui.s45} value={"पुस्तक वाचन मंडळ"} heading />
                  <Copy
                    style={ui.body}
                    value={"रविवार, २४ जानेवारी २०२७ • सायं. ५:०० IST"}
                  />
                  <Copy
                    style={ui.body}
                    value={"सार्वजनिक गाव वाचनालय, सोनगाव"}
                  />
                </View>
              </Action>
            </View>
          </Slot>
          <View style={ui.section}>
            <Slot
              name="card1"
              search={
                "समुदाय आयोजक • २६ जानेवारी युवा क्रीडा स्पर्धा सकाळी ८:०० IST • २४ सहभागी पहा"
              }
            >
              <View style={ui.s227}>
                <View style={ui.compactText}>
                  <Copy style={ui.s66} value={"समुदाय आयोजक • २६ जानेवारी"} />
                  <Copy style={ui.title} value={"युवा क्रीडा स्पर्धा"} />
                  <Copy style={ui.body} value={"सकाळी ८:०० IST • २४ सहभागी"} />
                </View>
                <Action style={ui.s181} link={3} to="VE02">
                  <Copy style={ui.s51} value={"पहा"} />
                </Action>
              </View>
            </Slot>
            <Slot
              name="card2"
              search={
                "समुदाय आयोजक • ३० जानेवारी गावातील स्वच्छता मोहीम सकाळी ७:३० IST • १५ सहभागी पहा"
              }
            >
              <View style={ui.s227}>
                <View style={ui.compactText}>
                  <Copy style={ui.s66} value={"समुदाय आयोजक • ३० जानेवारी"} />
                  <Copy style={ui.title} value={"गावातील स्वच्छता मोहीम"} />
                  <Copy style={ui.body} value={"सकाळी ७:३० IST • १५ सहभागी"} />
                </View>
                <Action style={ui.s181} link={4} to="VE02">
                  <Copy style={ui.s51} value={"पहा"} />
                </Action>
              </View>
            </Slot>
          </View>
        </View>
      </View>
    </Screen>
  );
}
