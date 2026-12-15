import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function CustomerEnquiryScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="BL01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={16} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"चौकशी तपशील"} heading />
            <Copy style={ui.body} value={"सुनीता टेलर्स • सोनगाव"} />
          </View>
        </View>
        <View style={ui.content}>
          <View style={ui.s189}>
            <View style={ui.s93}>
              <Copy style={ui.s188} value={"अंदाज प्राप्त झाला"} />
              <Copy style={ui.s67} value={"वैधता: २५ जाने २०२७"} />
            </View>
            <Copy style={ui.heroTitle} value={"₹२०० – ₹३००"} />
            <Copy
              style={ui.s96}
              value={
                "सुनीता मोरे यांचे उत्तर: २० जानेवारी दुपारी ३:०० नंतर उपलब्ध आहे. दोन गणवेशांचे फिटिंग १ दिवसात पूर्ण होईल."
              }
            />
            <Copy
              style={ui.s66}
              value={"ही स्वयंचलित बुकिंग नाही; कामापूर्वी स्वतः खात्री करा."}
            />
          </View>
          <Action style={ui.primaryButton} link={1} to="VB07">
            <Glyph name="handshake" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"संपर्क विनंती करा"} />
          </Action>
          <View style={ui.s194}>
            <Copy
              style={ui.titleSmall}
              value={"चौकशीची स्थिती बंद करा"}
              heading
            />
            <View style={ui.stack}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s191} index={0}>
                    <Copy style={ui.s190} value={"मदत झाली"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s192} index={1}>
                    <Copy style={ui.s73} value={"सुटले नाही"} />
                  </Action>
                </View>
              </View>
            </View>
            <View style={ui.compactStack}>
              <Copy
                style={ui.s66}
                value={"खाजगी अभिप्राय (सार्वजनिक दिसणार नाही)"}
              />
              <Field index={0} style={ui.s193} />
            </View>
          </View>
          <Action style={ui.s196} link={2} to="E06">
            <Copy style={ui.s195} value={"तक्रार किंवा अडचण कळवा"} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
