import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph, Shade } from "../../../components";
export default function CancelledProgrammeScreen() {
  return (
    <Screen
      footer={
        <View style={ui.s303}>
          <Action style={ui.s301} link={3} to="E05">
            <Glyph name="share" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"रद्द माहिती शेअर करा"} />
          </Action>
          <Action style={ui.s335} link={4} to="H01D">
            <Copy style={ui.s207} value={"इतर कार्यक्रम"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.s197}>
          <Action style={ui.s89} link={0} to="H01D" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.s132} value={"कार्यक्रम स्थिती"} />
          <Action style={ui.s89} link={1} to="E05" label={"रद्द माहिती शेअर करा"}>
            <Glyph name="share" size={18} color={colors.text} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s220}>
            <Photo index={10} label={"दीक्षाभूमी स्तूप"} style={ui.s325} />
            <Shade />
            <View style={ui.s327}>
              <View style={ui.s326}>
                <Glyph name="event-busy" size={14} color={colors.white} />
                <Copy style={ui.s109} value={"कार्यक्रम रद्द"} />
              </View>
            </View>
          </View>
          <View style={ui.section}>
            <Copy style={ui.s328} value={"धम्मदेसना आणि सामूहिक वंदना"} heading />
            <View style={ui.s333}>
              <View style={ui.s75}>
                <Glyph name="cancel" size={18} color={colors.dangerText} />
                <Copy style={ui.s330} value={"हा कार्यक्रम रद्द करण्यात आला आहे"} />
              </View>
              <Copy
                style={ui.s331}
                value={
                  "रद्द झाल्याची दिनांक: १४ डिसेंबर २०२६ • मूळ दिनांक: १७ जानेवारी २०२७"
                }
              />
              <Copy
                style={ui.s332}
                value={
                  "कारण: मुख्य स्तूप सभागृहात तातडीचे देखभाल व दुरुस्ती काम सुरू असल्याने हा कार्यक्रम रद्द केला आहे."
                }
              />
            </View>
          </View>
          <View style={ui.s334}>
            <Glyph
              name="notifications-off"
              size={18}
              color={colors.mutedText}
            />
            <View style={ui.compactText}>
              <Copy
                style={ui.titleSmall}
                value={"नोंदणी व स्मरणपत्र बंद"}
                heading
              />
              <Copy
                style={ui.body}
                value={
                  "कार्यक्रम रद्द झाल्यामुळे स्मरणपत्रे व प्रवेश नोंदणी बंद केली आहे. पुढील नवीन तारखेसाठी दीक्षाभूमी विहार पृष्ठाचे अनुसरण करा."
                }
              />
            </View>
          </View>
          <Action style={ui.s298} link={2} to="T01">
            <View style={ui.headerGroup}>
              <Photo
                index={16}
                label={"दीक्षाभूमी स्मारक समिती"}
                style={ui.s297}
              />
              <View style={ui.compactText}>
                <Copy style={ui.title} value={"दीक्षाभूमी स्मारक समिती"} />
                <Copy style={ui.body} value={"नवीन कार्यक्रमांची माहिती पहा"} />
              </View>
            </View>
            <Glyph name="chevron-right" size={18} color={colors.mutedText} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
