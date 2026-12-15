import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph, Field } from "../../../components";
export default function ReportCorrectionScreen() {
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
        <View style={ui.s211}>
          <View style={ui.s202} />
          <View style={ui.s281}>
            <View style={ui.compactText}>
              <Copy
                style={ui.heading}
                value={"दुरुस्ती कळवा"}
                heading
                name="sheet-title"
              />
              <Copy style={ui.body} value={"धम्मदेसना • दीक्षाभूमी"} />
            </View>
            <Action style={ui.s280} link={0} to="E01" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.compactStack}>
            <Copy style={ui.s318} value={"प्रकार निवडा (आवश्यक)"} />
            <View style={ui.s205}>
              <Action style={ui.s72} index={0}>
                <Copy style={ui.s71} value={"वेळ किंवा तारीख"} />
              </Action>
              <Action style={ui.s126} index={1}>
                <Copy style={ui.s204} value={"स्थळ / सभागृह"} />
              </Action>
              <Action style={ui.s126} index={2}>
                <Copy style={ui.s204} value={"कार्यक्रम रद्द"} />
              </Action>
              <Action style={ui.s126} index={3}>
                <Copy style={ui.s204} value={"इतर माहिती"} />
              </Action>
            </View>
          </View>
          <View style={ui.compactStack}>
            <View style={ui.compactRowLabel}>
              <Copy style={ui.s320} value={"तपशील लिहा (१ ते १८० अक्षरे)"} />
              <Copy style={ui.s247} value={"३८ / १८०"} name="charCount" />
            </View>
            <Field index={0} style={ui.s321} />
          </View>
          <Copy
            style={ui.body}
            value={
              "नेटवर्क अडचण आल्यास तुमचा मजकूर सुरक्षित राहील; पुन्हा पाठवल्यास एकच नोंद होईल."
            }
          />
          <View style={ui.stack}>
            <Action style={ui.primaryButton} link={1} to="E07">
              <Glyph name="send" size={16} color={colors.white} />
              <Copy style={ui.flexOnPrimary} value={"दुरुस्ती पाठवा"} />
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
