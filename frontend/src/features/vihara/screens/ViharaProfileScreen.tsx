import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function ViharaProfileScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s197}>
          <Action style={ui.s89} link={0} to="S01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.s132} value={"विहार माहिती"} />
          <Action style={ui.s89} index={0} label={"विहार शेअर करा"}>
            <Glyph name="share" size={18} color={colors.text} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s220}>
            <Photo
              index={8}
              label={"त्रिरत्न बुद्ध विहार परिसर पॅनोरॅमिक दृश्य"}
              style={ui.s575}
            />
          </View>
          <View style={ui.section}>
            <View style={ui.compactStack}>
              <View style={ui.s36}>
                <View style={ui.s383}>
                  <Glyph name="verified" size={14} color={colors.successText} />
                  <Copy style={ui.s382} value={"प्रमाणित विहार समिती"} />
                </View>
              </View>
              <Copy style={ui.s576} value={"त्रिरत्न बुद्ध विहार"} heading />
              <View style={ui.s36}>
                <Glyph name="location-on" size={16} color={colors.primary} />
                <Copy style={ui.s577} value={"इंदोरा, उत्तर नागपूर • ४४००१७"} />
              </View>
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s578} index={1}>
                    <Glyph name="add" size={16} color={colors.white} />
                    <Copy
                      style={ui.flexOnPrimary}
                      value={"अनुसरण करा"}
                      name="followLabel"
                    />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action
                    style={ui.s579}
                    link={1}
                    to="https://www.google.com/maps/search/?api=1&query=Indora+Nagpur"
                  >
                    <Glyph name="directions" size={16} color={colors.primary} />
                    <Copy style={ui.s207} value={"दिशानिर्देश"} />
                  </Action>
                </View>
              </View>
            </View>
          </View>
          <View style={ui.stack}>
            <View style={ui.compactRowLabel}>
              <Copy style={ui.s104} value={"भेट देण्याच्या वेळा"} heading />
              <Copy style={ui.s165} value={"सध्या खुले"} />
            </View>
            <View style={ui.s300}>
              <View style={ui.s580}>
                <Copy style={ui.s121} value={"सकाळची वेळ (दररोज)"} />
                <Copy style={ui.flexBody} value={"६:०० ते १२:००"} />
              </View>
              <View style={ui.s580}>
                <Copy style={ui.s121} value={"सायंकाळची वेळ (दररोज)"} />
                <Copy style={ui.flexBody} value={"४:३० ते ८:३०"} />
              </View>
              <View style={ui.s580}>
                <Copy style={ui.s121} value={"पत्ता"} />
                <Copy style={ui.flexBody} value={"इंदोरा चौक जवळ, नागपूर"} />
              </View>
            </View>
          </View>
          <View style={ui.section}>
            <View style={ui.s446}>
              <Copy style={ui.s104} value={"येणारे कार्यक्रम"} heading />
              <Action style={ui.centered} link={2} to="C01">
                <Copy style={ui.s51} value={"दिनदर्शिका"} />
              </Action>
            </View>
            <Action style={ui.s298} link={3} to="E01">
              <View style={ui.compactText}>
                <Copy style={ui.s51} value={"रविवार, १७ जानेवारी • सायं. ५:००"} />
                <Copy style={ui.title} value={"भिक्खू संघ मार्गदर्शन व चर्चा"} />
                <Copy style={ui.body} value={"फक्त नोंदणीकृत सदस्यांसाठी"} />
              </View>
              <Glyph name="chevron-right" size={18} color={colors.mutedText} />
            </Action>
            <Action style={ui.s298} link={4} to="E01">
              <View style={ui.compactText}>
                <Copy
                  style={ui.s51}
                  value={"शुक्रवार, २२ जानेवारी • सकाळी ८:००"}
                />
                <Copy style={ui.title} value={"पौर्णिमा सामूहिक बुद्ध वंदना"} />
                <Copy style={ui.body} value={"सर्वांसाठी खुला प्रवेश • मराठी"} />
              </View>
              <Glyph name="chevron-right" size={18} color={colors.mutedText} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
