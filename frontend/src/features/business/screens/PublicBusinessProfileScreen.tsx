import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function PublicBusinessProfileScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="BL01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"सुनीता टेलर्स"} heading />
          </View>
          <View style={ui.iconRow}>
            <Action style={ui.smallIconButton} index={0} label={"जतन करा"}>
              <Glyph name="bookmark-border" size={14} color={colors.primary} />
            </Action>
            <Action style={ui.smallIconButton} index={1} label={"शेअर करा"}>
              <Glyph name="share" size={14} color={colors.primary} />
            </Action>
          </View>
        </View>
        <View style={ui.content}>
          <View style={ui.s160}>
            <Photo
              index={12}
              label={"सुनीता टेलर्स दुकान, सोनगाव"}
              style={ui.s156}
            />
            <View style={ui.s159}>
              <View style={ui.s93}>
                <Copy style={ui.s104} value={"सुनीता मोरे"} heading />
                <Copy style={ui.s158} value={"८ वर्षे अनुभव (स्वयं-घोषित)"} />
              </View>
              <Copy
                style={ui.body}
                value={"विशेषता: महिला व शालेय गणवेश शिवणकाम, कपडे दुरुस्ती"}
              />
              <Copy
                style={ui.s66}
                value={"अद्यतनित: १८ जानेवारी २०२७ • सेवा गावे: सोनगाव, हिंगणा"}
              />
            </View>
          </View>
          <View style={ui.stack}>
            <Copy style={ui.title} value={"कामाचे नमुने"} heading />
            <View style={ui.stack}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Photo index={15} label={"शिवणकाम नमुना १"} style={ui.s161} />
                </View>
                <View style={{ flex: 1 }}>
                  <Photo index={7} label={"शिवणकाम नमुना २"} style={ui.s161} />
                </View>
              </View>
            </View>
          </View>
          <View style={ui.s170}>
            <View style={ui.compactRowLabel}>
              <Copy style={ui.s121} value={"कपडे दुरुस्ती व फिटिंग"} />
              <Copy style={ui.s163} value={"₹१५० – ₹३५०"} />
            </View>
            <View style={ui.s166}>
              <Copy style={ui.s121} value={"पुढील उपलब्ध वेळ"} />
              <Copy style={ui.s165} value={"१९ जाने २०२७ • स. १०:३०"} />
            </View>
            <View style={ui.s169}>
              <Glyph name="lock" size={14} color={colors.mutedText} />
              <Copy style={ui.s168} value={"गोपनीयतेसाठी फोन नंबर लपवलेला आहे."} />
            </View>
          </View>
          <View style={ui.stack}>
            <Action style={ui.primaryButton} link={1} to="BL04">
              <Glyph name="request-quote" size={16} color={colors.white} />
              <Copy style={ui.flexOnPrimary} value={"अंदाज मागवा"} />
            </Action>
            <Action style={ui.s172} link={2} to="E06">
              <Copy style={ui.s171} value={"माहितीतील चूक किंवा तक्रार कळवा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
