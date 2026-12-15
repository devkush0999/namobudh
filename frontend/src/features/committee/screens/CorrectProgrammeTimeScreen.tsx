import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function CorrectProgrammeTimeScreen() {
  return (
    <Screen
      footer={
        <View style={ui.s511}>
          <View style={ui.s99}>
            <View style={{ flex: 1 }}>
              <Action style={ui.s419} link={1} to="M06">
                <Copy style={ui.s60} value={"मागे जा"} />
              </Action>
            </View>
            <View style={{ flex: 1 }}>
              <Action style={ui.s510} link={2} to="M06">
                <Copy style={ui.s109} value={"सुधारणा प्रसिद्ध करा"} />
              </Action>
            </View>
          </View>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="M06" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"वेळ सुधारणा"} heading />
            <Copy style={ui.body} value={"धम्मदेसना • १७ जानेवारी २०२७"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.card}>
            <Copy style={ui.s51} value={"बदल पूर्व व नंतर तुलना"} />
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <View style={ui.s526}>
                    <Copy style={ui.s66} value={"पूर्वीचा तपशील"} />
                    <Copy style={ui.s525} value={"सकाळी १०:०० IST"} />
                    <Copy style={ui.body} value={"मुख्य स्तूप सभागृह"} />
                    <Copy style={ui.s66} value={"सर्वांसाठी खुला"} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s527}>
                    <Copy style={ui.s41} value={"सुधारित तपशील"} />
                    <Copy
                      style={ui.s239}
                      value={"सकाळी ९:०० IST"}
                      name="previewTime"
                    />
                    <Copy
                      style={ui.s173}
                      value={"मुख्य स्तूप सभागृह"}
                      name="previewHall"
                    />
                    <Copy
                      style={ui.s41}
                      value={"सर्वांसाठी खुला"}
                      name="previewEligibility"
                    />
                  </View>
                </View>
              </View>
            </View>
          </View>
          <View style={ui.card}>
            <Copy style={ui.s51} value={"अद्ययावत तपशील"} />
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"सुधारित प्रारंभ वेळ (IST)"} />
              <Field index={0} style={ui.s528} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"सभागृह / कक्ष"} />
              <Field index={1} style={ui.s528} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"प्रवेश पात्रता"} />
              <Field index={2} style={ui.s528} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"सुधारणेचे कारण (आवश्यक)"} />
              <Field index={3} style={ui.s529} />
              <Copy
                style={ui.s66}
                value={"हे कारण जतन केलेल्या सर्व उपासकांना सूचना स्वरूपात दिसेल."}
              />
            </View>
          </View>
          <View style={ui.s530}>
            <View style={ui.s251}>
              <Glyph name="info" size={16} color={colors.primaryDark} />
              <Copy
                style={ui.s113}
                value={
                  "हा बदल केवळ १७ जानेवारी २०२७ च्या या निवडलेल्या सत्रापुरताच लागू होईल; मालिकेतील इतर तारीख किंवा सत्रे बदलणार नाहीत."
                }
              />
            </View>
            <View style={ui.s251}>
              <Glyph name="translate" size={16} color={colors.primaryDark} />
              <Copy
                style={ui.s113}
                value={
                  "जुने भाषांतरित मसुदे आपोआप निवृत्त होतील आणि सुधारित मूळ मराठी तपशीलच सर्वत्र दिसेल."
                }
              />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
