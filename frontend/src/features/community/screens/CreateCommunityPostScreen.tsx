import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field, Slot } from "../../../components";
export default function CreateCommunityPostScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="CM03" label={"मागे जा"}>
            <Glyph name="arrow-back" size={16} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"प्रश्न किंवा मदत"} heading />
            <Copy style={ui.body} value={"वाचन मंडळ, सोनगाव"} />
          </View>
        </View>
        <View style={ui.content}>
          <View style={ui.stack}>
            <View style={ui.row}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s249} index={0}>
                  <Copy style={ui.s71} value={"प्रश्न विचारा"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s250} index={1}>
                  <Copy style={ui.s73} value={"मदत देऊ करा"} />
                </Action>
              </View>
            </View>
          </View>
          <View style={ui.section}>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"विषय"} />
              <Field index={0} style={ui.s179} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"मजकूर"} />
              <Field index={1} style={ui.s179} />
            </View>
          </View>
          <View style={ui.s252}>
            <View style={ui.s75}>
              <Glyph name="visibility" size={16} color={colors.primary} />
              <Copy style={ui.s121} value={"तपासणीनंतर तुमच्या गावात दिसेल"} />
            </View>
            <View style={ui.s251}>
              <Glyph name="shield" size={16} color={colors.accentText} />
              <Copy
                style={ui.s168}
                value={
                  "मजकुरात स्वतःचा किंवा इतरांचा फोन नंबर, पत्ता लिहू नका. समन्वयकांच्या तपासणीनंतरच ही पोस्ट प्रसिद्ध होईल."
                }
              />
            </View>
          </View>
          <Action style={ui.primaryButton} index={2}>
            <Glyph name="send" size={16} color={colors.white} />
            <Copy
              style={ui.flexOnPrimary}
              value={"समन्वयकाकडे तपासणीसाठी पाठवा"}
            />
          </Action>
          <Slot name="submitted-notice">
            <View style={ui.s255}>
              <Glyph name="check-circle" size={16} color={colors.success} />
              <Copy
                style={ui.s254}
                value={"तुमची विनंती समन्वयकांच्या तपासणीसाठी पाठवली आहे."}
              />
            </View>
          </Slot>
        </View>
      </View>
    </Screen>
  );
}
