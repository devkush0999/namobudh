import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function ShareProgrammeScreen() {
  return (
    <Screen>
      <View style={ui.s212}>
        <View style={ui.s200}>
          <View style={ui.s197}>
            <View style={ui.s89}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </View>
            <Copy style={ui.s305} value={"कार्यक्रम तपशील"} />
            <View style={ui.s89}>
              <Glyph name="share" size={18} color={colors.text} />
            </View>
          </View>
          <View style={ui.s306}>
            <View style={ui.s220}>
              <Photo index={10} label={""} style={ui.s278} />
            </View>
            <Copy
              style={ui.heroTitle}
              value={"धम्मदेसना आणि सामूहिक वंदना"}
              heading
            />
          </View>
        </View>
        <View style={ui.s201} />
        <View style={ui.s290}>
          <View style={ui.s202} />
          <View style={ui.s281}>
            <View style={ui.compactText}>
              <Copy
                style={ui.heading}
                value={"कार्यक्रम शेअर करा"}
                heading
                name="sheet-title"
              />
              <Copy
                style={ui.body}
                value={"धम्मदेसना • दीक्षाभूमी • १७ जाने २०२७, स. ९:०० वा."}
              />
            </View>
            <Action style={ui.s280} link={0} to="E01" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.s186}>
            <View style={ui.s316}>
              <Copy style={ui.caption} value={"सध्याची कायमस्वरूपी लिंक"} />
              <Copy
                style={ui.s149}
                value={"namobudha.org/nagpur/deekshabhoomi-17jan"}
              />
            </View>
            <Action style={ui.s317} index={0}>
              <Copy style={ui.s91} value={"लिंक कॉपी"} />
            </Action>
          </View>
          <View style={ui.section}>
            <View style={ui.s99}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s319} index={1}>
                  <Glyph name="chat" size={20} color={colors.primary} />
                  <Copy style={ui.s318} value={"व्हॉट्सअॅप"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s319} index={2}>
                  <Glyph name="sms" size={20} color={colors.primary} />
                  <Copy style={ui.s318} value={"संदेश"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s319} index={3}>
                  <Glyph name="more-horiz" size={20} color={colors.primary} />
                  <Copy style={ui.s318} value={"इतर"} />
                </Action>
              </View>
            </View>
          </View>
          <Copy
            style={ui.body}
            value={
              "कार्यक्रम रद्द झाल्यास या लिंकवर केवळ रद्द झाल्याची अद्ययावत माहिती दिसेल. शेअर न करता बंद केल्यास कोणतीही नोंद होत नाही."
            }
          />
          <Action style={ui.s289} link={1} to="E01">
            <Copy style={ui.s207} value={"बंद करा"} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
