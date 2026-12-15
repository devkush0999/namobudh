import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function JoinedCircleScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="CM01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"वाचन मंडळ"} heading />
              <Copy style={ui.body} value={"सदस्य • सोनगाव (१९ सदस्य)"} />
            </View>
          </View>
          <Action style={ui.iconButton} index={0} label={"सूचना बंद करा"}>
            <Glyph name="notifications-active" size={16} color={colors.text} />
          </Action>
        </View>
        <View style={ui.content}>
          <View>
            <Action style={ui.s240} link={1} to="B04">
              <View style={ui.headerGroup}>
                <Glyph name="push-pin" size={18} color={colors.accentText} />
                <View style={ui.shrink}>
                  <Copy style={ui.s41} value={"पिन केलेले वाचन"} />
                  <Copy
                    style={ui.s239}
                    value={"डॉ. बाबासाहेब आंबेडकर वाचन मार्गदर्शक"}
                  />
                </View>
              </View>
              <Glyph name="chevron-right" size={16} color={colors.accentText} />
            </Action>
          </View>
          <View style={ui.s227}>
            <View style={ui.compactText}>
              <Copy style={ui.s78} value={"२४ जाने २०२७ • सायं. ५:००"} />
              <Copy style={ui.titleSmall} value={"पुस्तक वाचन बैठक"} heading />
              <Copy style={ui.body} value={"सार्वजनिक गाव वाचनालय, सोनगाव"} />
            </View>
            <Action style={ui.s241} index={1}>
              <Copy style={ui.s71} value={"मी येतोय"} />
            </Action>
          </View>
          <View style={ui.stack}>
            <View style={ui.compactRowLabel}>
              <Copy style={ui.s132} value={"चर्चा व प्रश्न"} heading />
              <Action style={ui.s223} link={2} to="CM04">
                <Glyph name="add-comment" size={14} color={colors.primary} />
                <Copy style={ui.s242} value={"प्रश्न विचारा"} />
              </Action>
            </View>
            <Action style={ui.s231} link={3} to="CM05">
              <View style={ui.s93}>
                <Copy style={ui.s244} value={"मान्यताप्राप्त प्रश्न"} />
                <Copy style={ui.s67} value={"२ उपयुक्त उत्तरे"} />
              </View>
              <Copy
                style={ui.titleSmall}
                value={"अभ्यासाची जुनी पुस्तके कोठे मिळतील?"}
              />
              <Copy
                style={ui.body}
                value={"संपर्क तपशील केवळ संमतीनेच दिले जातात."}
              />
            </Action>
            <View style={ui.s231}>
              <View style={ui.s93}>
                <Copy style={ui.s79} value={"वाचन चर्चा"} />
                <Copy style={ui.s67} value={"४ उपयुक्त उत्तरे"} />
              </View>
              <Copy
                style={ui.titleSmall}
                value={"‘बुद्ध आणि त्यांचा धम्म’ वाचन वेळापत्रक"}
              />
              <Copy
                style={ui.body}
                value={"दर रविवारी एक प्रकरण एकत्र वाचण्याचे नियोजन."}
              />
            </View>
          </View>
          <View style={ui.s248}>
            <Action style={ui.s223} link={4} to="CM01">
              <Glyph name="logout" size={14} color={colors.danger} />
              <Copy style={ui.s246} value={"गट सोडा"} />
            </Action>
            <Action style={ui.s223} link={5} to="E06">
              <Glyph name="flag" size={14} color={colors.mutedText} />
              <Copy style={ui.s247} value={"तक्रार करा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
