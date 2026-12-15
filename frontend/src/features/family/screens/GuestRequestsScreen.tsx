import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function GuestRequestsScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.s197}>
          <Action style={ui.iconButton} link={0} to="F06" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"पाहुण्यांच्या विनंत्या"} heading />
          <View style={ui.s408} />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.section}>
            <View style={ui.s291}>
              <Copy style={ui.s132} value={"प्रलंबित विनंत्या"} heading />
              <Copy style={ui.s242} value={"१ विनंती"} />
            </View>
            <View style={ui.card}>
              <View style={ui.s107}>
                <View style={ui.compactText}>
                  <View style={ui.s36}>
                    <Copy style={ui.s132} value={"अमित वासनिक"} />
                    <Glyph name="verified" size={14} color={colors.success} />
                  </View>
                  <Copy
                    style={ui.body}
                    value={"+91 ••••••७२१९ • आज स. ९:१० वा."}
                  />
                </View>
                <Copy style={ui.s422} value={"प्रलंबित"} />
              </View>
              <View style={ui.section}>
                <View style={ui.s99}>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s423} index={0}>
                      <Copy style={ui.s109} value={"मंजूर करा"} />
                    </Action>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s108} index={1}>
                      <Copy style={ui.s60} value={"नाकारा"} />
                    </Action>
                  </View>
                </View>
              </View>
            </View>
            <Copy
              style={ui.body}
              value={
                "विनंती नाकारल्यास पाहुण्याला कोणताही अंतर्गत तपशील किंवा कारण दाखवले जात नाही."
              }
            />
          </View>
          <View style={ui.section}>
            <View style={ui.s291}>
              <Copy style={ui.s132} value={"मंजूर पाहुणे"} heading />
              <Copy style={ui.s247} value={"प्रवेश नियंत्रण"} />
            </View>
            <View style={ui.s47}>
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"संदीप कांबळे"} />
                <Copy style={ui.body} value={"+91 ••••••३१०५ • मंजूर"} />
              </View>
              <Action style={ui.s424} link={1} to="F08">
                <Copy style={ui.s420} value={"प्रवेश रद्द करा"} />
              </Action>
            </View>
            <Copy
              style={ui.body}
              value={
                "प्रवेश रद्द केल्यास संबंधित पाहुण्याचा पुढील प्रवेश तात्काळ थांबवला जातो."
              }
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
