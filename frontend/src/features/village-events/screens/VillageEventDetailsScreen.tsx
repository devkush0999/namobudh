import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function VillageEventDetailsScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.s98} link={3} to="VE03">
            <Glyph name="check-circle" size={14} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"सहभागी व्हा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VE01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"कार्यक्रम तपशील"} heading />
          </View>
          <View style={ui.iconRow}>
            <Action style={ui.s89} link={1} to="E05" label={"शेअर करा"}>
              <Glyph name="share" size={18} color={colors.text} />
            </Action>
            <Action style={ui.s89} link={2} to="E06" label={"दुरुस्ती कळवा"}>
              <Glyph name="flag" size={18} color={colors.text} />
            </Action>
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s220}>
            <Photo
              index={3}
              label={"पुस्तक वाचन मंडळ — सार्वजनिक गाव वाचनालय"}
              style={ui.s628}
            />
          </View>
          <View style={ui.stack}>
            <Copy style={ui.s601} value={"समुदाय आयोजक • सोनगाव वाचक समूह"} />
            <Copy style={ui.heroTitle} value={"पुस्तक वाचन मंडळ"} heading />
            <Copy
              style={ui.bodyLarge}
              value={
                "डॉ. बाबासाहेब आंबेडकर यांच्या विचारांवर आधारित सामूहिक पुस्तक वाचन व शांत चर्चा सत्र."
              }
            />
          </View>
          <View style={ui.s603}>
            <View style={ui.s322}>
              <Glyph name="calendar-today" size={18} color={colors.primary} />
              <View style={ui.shrink}>
                <Copy style={ui.titleSmall} value={"रविवार, २४ जानेवारी २०२७"} />
                <Copy style={ui.body} value={"सायंकाळी ५:०० ते ६:३० IST"} />
              </View>
            </View>
            <View style={ui.s629}>
              <View style={ui.s310}>
                <Glyph name="location-on" size={18} color={colors.primary} />
                <View style={ui.shrink}>
                  <Copy style={ui.titleSmall} value={"सार्वजनिक गाव वाचनालय"} />
                  <Copy
                    style={ui.body}
                    value={"सोनगाव, ता. कामठी, जि. नागपूर"}
                  />
                </View>
              </View>
              <Action style={ui.s181} index={0}>
                <Copy style={ui.s51} value={"दिशा पहा"} />
              </Action>
            </View>
            <View style={ui.s602}>
              <Glyph name="groups" size={18} color={colors.primary} />
              <View style={ui.shrink}>
                <Copy style={ui.titleSmall} value={"१८ / ३० सहभागी"} />
                <Copy
                  style={ui.body}
                  value={"सहभागींची वैयक्तिक नावे गोपनीय ठेवली जातात."}
                />
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
