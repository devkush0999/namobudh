import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Action,
  Glyph,
  Field,
  Slot,
  Toggle,
} from "../../../components";
export default function PracticeSetupScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="JP01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={16} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"नमो तस्स — तयारी"} heading />
            <Copy style={ui.body} value={"साधनेपूर्वी आपल्या सोयीनुसार मांडणी करा"} />
          </View>
        </View>
        <View style={ui.content}>
          <View style={ui.card}>
            <View style={ui.s93}>
              <View style={ui.s233}>
                <Glyph
                  name="auto-stories"
                  size={12}
                  color={colors.accentText}
                />
                <Copy style={ui.s232} value={"पाली वंदना"} />
              </View>
              <Copy style={ui.s67} value={"Amaravati Chanting Book"} />
            </View>
            <Copy
              style={ui.s486}
              value={"Namo tassa bhagavato arahato sammāsambuddhassa"}
              name="chant"
            />
            <View style={ui.s359}>
              <Copy style={ui.s66} value={"मराठी अर्थ"} />
              <Copy
                style={ui.s96}
                value={"त्या भगवान, अरहंत, सम्यक संबुद्धांना माझा नमस्कार असो."}
              />
            </View>
          </View>
          <View style={ui.stack}>
            <Copy style={ui.titleSmall} value={"अक्षर आकार"} />
            <View style={ui.stack}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s250} index={0}>
                    <Copy style={ui.s318} value={"लहान"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s249} index={1}>
                    <Copy style={ui.s71} value={"मध्यम"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s250} index={2}>
                    <Copy style={ui.s318} value={"मोठा"} />
                  </Action>
                </View>
              </View>
            </View>
          </View>
          <View style={ui.stack}>
            <View style={ui.s133}>
              <Copy style={ui.s121} value={"ऐच्छिक जप लक्ष्य"} />
              <Copy style={ui.s67} value={"तुमच्या निवडीप्रमाणे"} />
            </View>
            <View style={ui.stack}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s250} index={3}>
                    <Copy style={ui.s318} value={"३ वेळा"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s249} index={4}>
                    <Copy style={ui.s71} value={"९ वेळा"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s250} index={5}>
                    <Copy style={ui.s318} value={"सानुकूल"} />
                  </Action>
                </View>
              </View>
            </View>
            <Slot name="custom-goal-box">
              <View style={ui.s485}>
                <Copy style={ui.s407} value={"हवी असलेली संख्या"} />
                <Field index={0} style={ui.s487} />
              </View>
            </Slot>
          </View>
          <View style={ui.s103}>
            <View style={ui.s489}>
              <View style={ui.headerGroup}>
                <Glyph name="timer" size={18} color={colors.primary} />
                <View style={ui.shrink}>
                  <Copy style={ui.titleSmall} value={"टायमर मोड"} />
                  <Copy style={ui.body} value={"जपासोबत शांत वेळ नोंदवा"} />
                </View>
              </View>
              <Toggle index={6} label={"टायमर मोड"} initial={true} />
            </View>
            <View style={ui.s489}>
              <View style={ui.headerGroup}>
                <Glyph name="vibration" size={18} color={colors.primary} />
                <View style={ui.shrink}>
                  <Copy style={ui.titleSmall} value={"हलके स्पर्श कंपन"} />
                  <Copy style={ui.body} value={"प्रत्येक जप मोजताना सौम्य जाणीव"} />
                </View>
              </View>
              <Toggle index={7} label={"हलके स्पर्श कंपन"} initial={true} />
            </View>
          </View>
          <Action style={ui.primaryButton} link={1} to="JP03">
            <Glyph name="play-circle" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"सुरू करा"} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
