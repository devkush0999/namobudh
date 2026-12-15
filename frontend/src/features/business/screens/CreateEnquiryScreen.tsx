import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function CreateEnquiryScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="BL03" label={"मागे जा"}>
            <Glyph name="arrow-back" size={16} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"अंदाज विनंती"} heading />
            <Copy style={ui.body} value={"सुनीता टेलर्स • सोनगाव"} />
          </View>
        </View>
        <View style={ui.content}>
          <View style={ui.s175}>
            <Glyph name="info" size={16} color={colors.accentText} />
            <Copy
              style={ui.s174}
              value={
                "ही केवळ खर्चाचा अंदाज मागवणारी विनंती आहे. यातून थेट बुकिंग किंवा कोणतेही ऑनलाइन पेमेंट होत नाही."
              }
            />
          </View>
          <View style={ui.section}>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"निवडलेली सेवा"} />
              <Field index={0} style={ui.s176} />
            </View>
            <View style={ui.stack}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.titleSmall} value={"सोयीचा दिवस"} />
                    <Field index={1} style={ui.s177} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s150}>
                    <Copy style={ui.titleSmall} value={"फक्त गाव"} />
                    <Field index={2} style={ui.s178} />
                  </View>
                </View>
              </View>
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"थोडक्यात गरज"} />
              <Field index={3} style={ui.s179} />
            </View>
          </View>
          <View style={ui.s180}>
            <Glyph name="verified-user" size={16} color={colors.primary} />
            <Copy
              style={ui.flexBody}
              value={
                "फक्त तुमचे नाव, गाव (सोनगाव) आणि कामाची गरज सुनीता टेलर्स यांना दिसेल. घरचा पत्ता किंवा फोन नंबर दिला जाणार नाही."
              }
            />
          </View>
          <Action style={ui.primaryButton} link={1} to="BL06">
            <Glyph name="send" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"अंदाज विनंती पाठवा"} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
