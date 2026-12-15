import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph, Shade } from "../../../components";
export default function ProgrammeDetailsScreen() {
  return (
    <Screen
      footer={
        <View style={ui.s303}>
          <Action style={ui.s301} index={1}>
            <Glyph name="notifications-active" size={16} color={colors.white} />
            <Copy
              style={ui.flexOnPrimary}
              value={"स्मरणपत्र लावा"}
              name="reminderText"
            />
          </Action>
          <Action style={ui.s302} index={2}>
            <Glyph name="share" size={16} color={colors.primary} />
            <Copy style={ui.s207} value={"शेअर"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.s197}>
          <Action style={ui.s89} link={0} to="H01D" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.s132} value={"कार्यक्रम तपशील"} />
          <Action style={ui.s89} index={0} label={"कार्यक्रम शेअर करा"}>
            <Glyph name="share" size={18} color={colors.text} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s220}>
            <Photo
              index={10}
              label={"दीक्षाभूमी स्तूप सुवर्ण संध्याकाळी"}
              style={ui.s293}
            />
            <Shade />
            <View style={ui.s295}>
              <View style={ui.s233}>
                <Glyph name="schedule" size={14} color={colors.accentText} />
                <Copy style={ui.s294} value={"वेळ बदलली"} />
              </View>
            </View>
          </View>
          <View style={ui.section}>
            <Copy
              style={ui.heroTitle}
              value={"धम्मदेसना आणि सामूहिक वंदना"}
              heading
            />
            <View style={ui.s296}>
              <Glyph name="update" size={18} color={colors.accentText} />
              <View style={ui.compactText}>
                <Copy style={ui.s239} value={"सुधारित वेळ: सकाळी ९:०० ते १०:३०"} />
                <Copy
                  style={ui.s173}
                  value={
                    "रविवार, १७ जानेवारी २०२७ • पूर्वीची वेळ सकाळी १०:०० वा. होती."
                  }
                />
              </View>
            </View>
          </View>
          <View style={ui.stack}>
            <Copy style={ui.caption} value={"आयोजक विहार"} heading />
            <Action style={ui.s298} link={1} to="T01">
              <View style={ui.headerGroup}>
                <Photo
                  index={16}
                  label={"दीक्षाभूमी स्मारक समिती"}
                  style={ui.s297}
                />
                <View style={ui.compactText}>
                  <View style={ui.s36}>
                    <Copy style={ui.s132} value={"दीक्षाभूमी स्मारक समिती"} />
                    <Glyph name="verified" size={14} color={colors.success} />
                  </View>
                  <Copy
                    style={ui.body}
                    value={"लक्ष्मीनगर, नागपूर • प्रमाणित आयोजक"}
                  />
                </View>
              </View>
              <Glyph name="chevron-right" size={18} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.s300}>
            <View style={ui.s299}>
              <Glyph name="meeting-room" size={18} color={colors.primary} />
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"प्रवेश आणि भाषा"} />
                <Copy
                  style={ui.bodyLarge}
                  value={"सर्वांसाठी खुला प्रवेश • मराठी भाषा (कुटुंबासाठी उपयुक्त)"}
                />
              </View>
            </View>
            <View style={ui.s299}>
              <Glyph name="directions" size={18} color={colors.primary} />
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"सभागृहाचा पत्ता व मार्ग"} />
                <Copy
                  style={ui.bodyLarge}
                  value={
                    "मुख्य स्तूप सभागृह, तळमजला, पूर्व प्रवेशद्वाराजवळ (पायऱ्यांविना प्रवेश उपलब्ध)"
                  }
                />
              </View>
            </View>
            <View style={ui.s299}>
              <Glyph name="fact-check" size={18} color={colors.success} />
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"शेवटची खात्री"} />
                <Copy
                  style={ui.body}
                  value={"समितीकडून पुष्टी: १४ डिसेंबर २०२६, सकाळी ८:१५ वा."}
                />
              </View>
            </View>
          </View>
          <View style={ui.stack}>
            <Copy style={ui.title} value={"कार्यक्रमाविषयी"} heading />
            <Copy
              style={ui.bodyLarge}
              value={
                "नवीन वर्षाच्या निमित्ताने कुटुंबातील सर्वांसाठी त्रिशरण, पंचशील आणि दैनंदिन जीवनातील धम्म आचरणावर भदंतजींचे शांत मार्गदर्शन. कार्यक्रमानंतर सामूहिक मैत्री भावना होईल."
              }
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
