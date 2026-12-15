import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function CorrectionReceiptScreen() {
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
          <View style={ui.s322}>
            <View style={ui.s309}>
              <Glyph name="task-alt" size={20} color={colors.successText} />
            </View>
            <View style={ui.compactText}>
              <Copy
                style={ui.heading}
                value={"दुरुस्ती नोंदवली आहे"}
                heading
                name="sheet-title"
              />
              <Copy
                style={ui.body}
                value={"तुमची माहिती दीक्षाभूमी स्मारक समितीकडे पाठवली आहे."}
              />
            </View>
          </View>
          <View style={ui.s324}>
            <View style={ui.compactRowLabel}>
              <Copy style={ui.s247} value={"संदर्भ क्रमांक"} />
              <Copy style={ui.s121} value={"क्र. ४८२९"} />
            </View>
            <View style={ui.s323}>
              <Copy style={ui.s247} value={"सध्याची स्थिती"} />
              <View style={ui.s233}>
                <Glyph
                  name="hourglass-top"
                  size={14}
                  color={colors.accentText}
                />
                <Copy style={ui.s294} value={"तपासणी प्रलंबित"} />
              </View>
            </View>
          </View>
          <Copy
            style={ui.body}
            value={
              "समितीकडून पडताळणी पूर्ण होईपर्यंत सध्याची प्रकाशित कार्यक्रम सूचना जशीच्या तशी कायम राहील."
            }
          />
          <Action style={ui.primaryButton} link={0} to="E01">
            <Glyph name="arrow-back" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"कार्यक्रमाकडे परत जा"} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
