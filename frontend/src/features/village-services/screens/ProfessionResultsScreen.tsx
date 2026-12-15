import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function ProfessionResultsScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="VB01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"शिंपी — सोनगाव"} heading />
            <Copy style={ui.body} value={"२ स्थानिक व्यावसायिक व दुकाने"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s595}>
            <Copy style={ui.s593} value={"सोनगाव · नागपूर"} />
            <Copy style={ui.s594} value={"आज उपलब्ध"} />
            <Copy style={ui.s594} value={"वैयक्तिक व दुकाने"} />
          </View>
          <View style={ui.card}>
            <View style={ui.s281}>
              <Action style={ui.s225} link={1} to="VB03">
                <Photo index={12} label={"सुनीता टेलर्स"} style={ui.s134} />
                <View style={ui.shrink}>
                  <Copy
                    style={ui.title}
                    value={"सुनीता मोरे · सुनीता टेलर्स"}
                    heading
                  />
                  <Copy style={ui.body} value={"शिंपी (दुकान) • सोनगाव"} />
                  <Copy style={ui.s243} value={"आज सायं. ७:०० पर्यंत उपलब्ध"} />
                </View>
              </Action>
              <Action style={ui.s450} index={0} label={"जतन करा"}>
                <Glyph name="bookmark" size={18} color={colors.primary} />
              </Action>
            </View>
            <View style={ui.s597}>
              <Copy style={ui.s158} value={"ब्लाउज व ड्रेस"} />
              <Copy style={ui.s596} value={"पिको-फॉल"} />
              <Copy style={ui.s596} value={"कपडे दुरुस्ती"} />
            </View>
            <Action style={ui.s598} link={2} to="VB03">
              <Copy style={ui.s109} value={"माहिती व संपर्क विनंती"} />
            </Action>
          </View>
          <View style={ui.card}>
            <View style={ui.s281}>
              <Action style={ui.s225} link={3} to="VB03">
                <View style={ui.s592}>
                  <Glyph name="content-cut" size={20} color={colors.primary} />
                </View>
                <View style={ui.shrink}>
                  <Copy style={ui.title} value={"रमेश भगत"} heading />
                  <Copy
                    style={ui.body}
                    value={"शिंपी (वैयक्तिक कारागीर) • सोनगाव"}
                  />
                  <Copy style={ui.s66} value={"सोम–शनि उपलब्ध"} />
                </View>
              </Action>
              <Action style={ui.s450} index={1} label={"जतन करा"}>
                <Glyph name="bookmark" size={18} color={colors.mutedText} />
              </Action>
            </View>
            <View style={ui.s597}>
              <Copy style={ui.s596} value={"पुरूष कपडे"} />
              <Copy style={ui.s596} value={"शाळा गणवेश"} />
            </View>
          </View>
          <View style={ui.s324}>
            <Copy
              style={ui.body}
              value={
                "सोनगाव परिसरात आणखी पर्याय हवे असल्यास जवळपासच्या गावांमध्ये पहा."
              }
            />
            <Action style={ui.s599} index={2}>
              <Glyph name="travel-explore" size={14} color={colors.primary} />
              <Copy
                style={ui.s60}
                value={"जवळपासच्या गावांमध्ये शोधा (कामठी, हिंगणा)"}
              />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
