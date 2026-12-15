import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function ReminderConfirmedScreen() {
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
            <View style={ui.s310}>
              <View style={ui.s309}>
                <Glyph
                  name="check-circle"
                  size={20}
                  color={colors.successText}
                />
              </View>
              <View style={ui.compactText}>
                <Copy
                  style={ui.heading}
                  value={"स्मरणपत्र सक्रिय आहे"}
                  heading
                  name="sheet-title"
                />
                <Copy
                  style={ui.body}
                  value={"सध्याच्या डिव्हाइसवर वेळेची सूचना नोंदवली गेली."}
                />
              </View>
            </View>
            <Action style={ui.s280} link={0} to="E01" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.s311}>
            <Copy style={ui.s51} value={"नियोजित सूचना वेळ"} />
            <Copy
              style={ui.title}
              value={"शनिवार, १६ जानेवारी २०२७ • सकाळी ९:०० (IST)"}
            />
            <Copy
              style={ui.body}
              value={"धम्मदेसना (दीक्षाभूमी) सुरू होण्याच्या १ दिवस आधी"}
            />
          </View>
          <View style={ui.s75}>
            <Glyph name="verified" size={16} color={colors.success} />
            <Copy
              style={ui.flexBody}
              value={"स्मरणपत्र काढल्यासही दीक्षाभूमी स्मारक समितीचे अनुसरण सुरूच राहील."}
            />
          </View>
          <View style={ui.stack}>
            <Action style={ui.primaryButton} link={1} to="E02">
              <Glyph name="edit" size={16} color={colors.white} />
              <Copy style={ui.flexOnPrimary} value={"वेळ बदला"} />
            </Action>
            <Action style={ui.s314} link={2} to="E01">
              <Glyph name="notifications-off" size={16} color={colors.danger} />
              <Copy style={ui.s313} value={"स्मरणपत्र काढा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
