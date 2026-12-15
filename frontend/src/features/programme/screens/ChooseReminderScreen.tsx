import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Photo,
  Action,
  Glyph,
  Field,
  Choice,
} from "../../../components";
export default function ChooseReminderScreen() {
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
                value={"स्मरणपत्र निवडा"}
                heading
                name="sheet-title"
              />
              <Copy
                style={ui.body}
                value={"प्रारंभ: रविवार, १७ जानेवारी २०२७ • सकाळी ९:०० (IST)"}
              />
            </View>
            <Action style={ui.s280} link={0} to="E01" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.stack}>
            <Choice style={ui.s307} index={0}>
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"१ तास आधी"} />
                <Copy
                  style={ui.body}
                  value={"१७ जानेवारी २०२७ • सकाळी ८:०० (IST)"}
                />
              </View>
              <Field index={0} style={ui.s285} />
            </Choice>
            <Choice style={ui.s308} index={1}>
              <View style={ui.compactText}>
                <Copy style={ui.s257} value={"१ दिवस आधी"} />
                <Copy
                  style={ui.s112}
                  value={"१६ जानेवारी २०२७ • सकाळी ९:०० (IST)"}
                />
              </View>
              <Field index={1} style={ui.s283} />
            </Choice>
            <Choice style={ui.s307} index={2}>
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"२ दिवस आधी"} />
                <Copy
                  style={ui.body}
                  value={"१५ जानेवारी २०२७ • सकाळी ९:०० (IST)"}
                />
              </View>
              <Field index={2} style={ui.s285} />
            </Choice>
          </View>
          <View style={ui.s287}>
            <Glyph name="info" size={16} color={colors.accentText} />
            <Copy
              style={ui.s174}
              value={
                "स्मरणपत्र केवळ वेळेची आठवण करून देते; यामुळे प्रवेश किंवा आसन आरक्षित होत नाही."
              }
            />
          </View>
          <View style={ui.stack}>
            <Action style={ui.primaryButton} link={1} to="E03">
              <Glyph
                name="notifications-active"
                size={16}
                color={colors.white}
              />
              <Copy style={ui.flexOnPrimary} value={"स्मरणपत्र निश्चित करा"} />
            </Action>
            <Action style={ui.s289} link={2} to="E01">
              <Copy style={ui.s207} value={"रद्द करा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
