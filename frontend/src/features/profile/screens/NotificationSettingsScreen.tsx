import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function NotificationSettingsScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="P01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"सूचना सेटिंग्ज"} heading />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s47}>
            <View style={ui.compactText}>
              <Copy style={ui.title} value={"डिव्हाइस सूचना परवानगी"} />
              <Copy style={ui.s563} value={"सध्या सुरू आहे"} />
            </View>
            <Action style={ui.s564} link={1} to="E04">
              <Copy style={ui.s318} value={"तपासा"} />
            </Action>
          </View>
          <View style={ui.s567}>
            <View style={ui.s340}>
              <View style={ui.compactText}>
                <Copy
                  style={ui.s565}
                  value={"सर्व सूचना तात्पुरत्या बंद (Global Mute)"}
                  heading
                />
              </View>
              <Field index={0} style={ui.s566} />
            </View>
            <Copy
              style={ui.s173}
              value={
                "जागतिक मूक सुरू केल्यास इतर सर्व पसंती असूनही डिव्हाइसवर कोणतीही सूचना पाठवली जाणार नाही."
              }
            />
          </View>
          <View style={ui.s47}>
            <View style={ui.compactText}>
              <Copy style={ui.title} value={"साप्ताहिक सारांश"} />
              <Copy
                style={ui.body}
                value={"दर शनिवारी सायंकाळी ६:०० वा. (IST)"}
              />
            </View>
            <Field index={1} style={ui.s566} />
          </View>
          <View style={ui.stack}>
            <Copy style={ui.s198} value={"मूक केलेली विहारे"} heading />
            <View style={ui.s300}>
              <View style={ui.s568}>
                <View style={ui.compactText}>
                  <Copy style={ui.titleSmall} value={"शांतीवन बुद्ध विहार"} />
                  <Copy style={ui.body} value={"अजनी, नागपूर"} />
                </View>
                <Action style={ui.s222} index={0}>
                  <Copy style={ui.s59} value={"सुरू करा"} />
                </Action>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
