import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  ChangePhoto,
  Screen,
  Copy,
  Photo,
  Action,
  Glyph,
  Field,
} from "../../../components";
export default function CreateVillageEventScreen() {
  return (
    <Screen
      footer={
        <View style={ui.s511}>
          <View style={ui.s99}>
            <View style={{ flex: 1 }}>
              <Action style={ui.s419} index={0}>
                <Copy style={ui.s60} value={"मसुदा जतन करा"} />
              </Action>
            </View>
            <View style={{ flex: 1 }}>
              <Action style={ui.s510} link={1} to="VE05">
                <Copy style={ui.s109} value={"पूर्वदृश्य पहा"} />
              </Action>
            </View>
          </View>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="VG01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"कार्यक्रम तयार करा"} heading />
            <Copy style={ui.body} value={"सोनगाव रहिवासी समुदाय उपक्रम"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.card}>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"कार्यक्रमाचे नाव"} />
              <Field index={0} style={ui.s528} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"छायाचित्र"} />
              <View style={ui.s635}>
                <Photo index={3} label={"निवडलेले छायाचित्र"} style={ui.s633} />
                <Copy style={ui.s634} value={"वाचनालय छायाचित्र निवडले"} />
                <ChangePhoto index={3} />
              </View>
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.s318} value={"प्रकार"} />
                    <Field index={1} style={ui.s529} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.s318} value={"गाव"} />
                    <Field index={2} style={ui.s529} />
                  </View>
                </View>
              </View>
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"सार्वजनिक ठिकाण"} />
              <Field index={3} style={ui.s528} />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.s318} value={"तारीख (IST)"} />
                    <Field index={4} style={ui.s529} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.s318} value={"वेळ (IST)"} />
                    <Field index={5} style={ui.s529} />
                  </View>
                </View>
              </View>
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"कमाल क्षमता (ऐच्छिक)"} />
              <Field index={6} style={ui.s528} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"कार्यक्रमाचा तपशील"} />
              <Field index={7} style={ui.s529} />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
