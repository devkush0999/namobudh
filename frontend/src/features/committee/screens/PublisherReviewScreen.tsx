import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function PublisherReviewScreen() {
  return (
    <Screen
      footer={
        <View style={ui.s511}>
          <View style={ui.s99}>
            <View style={{ flex: 1 }}>
              <Action style={ui.s419} link={1} to="M04">
                <Copy style={ui.s60} value={"मसुद्यात परत जा"} />
              </Action>
            </View>
            <View style={{ flex: 1 }}>
              <Action style={ui.s510} link={2} to="M06">
                <Copy style={ui.s109} value={"अधिकृतपणे प्रसिद्ध करा"} />
              </Action>
            </View>
          </View>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="M04" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.flexHeading} value={"प्रकाशक तपासणी"} heading />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.card}>
            <Copy style={ui.s51} value={"प्रकाशनपूर्व तपासणी सूची"} />
            <View style={ui.s509}>
              <View style={ui.s515}>
                <Copy style={ui.flexBody} value={"सध्याचा अधिकार"} />
                <Copy style={ui.s514} value={"दीक्षाभूमी समिती (सक्रिय)"} />
              </View>
              <View style={ui.s516}>
                <Copy style={ui.flexBody} value={"आवृत्ती / सुधारणा"} />
                <Copy style={ui.s121} value={"सुधारणा क्र. १"} />
              </View>
              <View style={ui.s516}>
                <Copy style={ui.flexBody} value={"प्रवेश शब्दरचना"} />
                <Copy style={ui.s121} value={"सर्वांसाठी खुला प्रवेश"} />
              </View>
              <View style={ui.s516}>
                <Copy style={ui.flexBody} value={"मंजूर ठिकाण"} />
                <Copy style={ui.s121} value={"दीक्षाभूमी, नागपूर"} />
              </View>
              <View style={ui.s516}>
                <Copy style={ui.flexBody} value={"तारीख व प्रारंभ (IST)"} />
                <Copy style={ui.s121} value={"१७ जाने २०२७ • स. १०:००"} />
              </View>
            </View>
          </View>
          <View style={ui.s175}>
            <Glyph name="warning" size={16} color={colors.accentText} />
            <Copy
              style={ui.s174}
              value={
                "चेतावणी: कार्यक्रमाची भाषा रिक्त असल्यास किंवा प्रारंभ वेळेची खात्री नसल्यास प्रकाशन करता येणार नाही."
              }
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
