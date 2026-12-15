import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function ProfessionalProfileScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.s98} index={0}>
            <Glyph name="send" size={14} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"संपर्क विनंती पाठवा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VB02" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"व्यावसायिक माहिती"} heading />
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
          <View style={ui.stack}>
            <View style={ui.s220}>
              <Photo
                index={12}
                label={"सुनीता टेलर्स शिलाई कक्ष"}
                style={ui.s278}
              />
            </View>
            <View style={ui.stack}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Photo index={0} label={"ब्लाउज शिलाई नमुना"} style={ui.s600} />
                </View>
                <View style={{ flex: 1 }}>
                  <Photo index={7} label={"कुर्ता शिलाई नमुना"} style={ui.s600} />
                </View>
              </View>
            </View>
          </View>
          <View style={ui.compactStack}>
            <Copy style={ui.s601} value={"शिंपी • सुनीता टेलर्स"} />
            <Copy style={ui.heroTitle} value={"सुनीता मोरे"} heading />
            <Copy
              style={ui.bodyLarge}
              value={
                "गेल्या ८ वर्षांपासून सोनगाव व परिसरात महिलांचे ब्लाउज, ड्रेस शिलाई आणि सर्व प्रकारच्या कपडे दुरुस्तीचे काम करते."
              }
            />
          </View>
          <View style={ui.s603}>
            <View style={ui.s322}>
              <Glyph name="checkroom" size={18} color={colors.primary} />
              <View style={ui.shrink}>
                <Copy style={ui.titleSmall} value={"सेवा व कपडे दुरुस्ती"} />
                <Copy
                  style={ui.body}
                  value={"ब्लाउज व ड्रेस शिलाई, पिको-फॉल, कपडे दुरुस्ती (Alterations)"}
                />
              </View>
            </View>
            <View style={ui.s602}>
              <Glyph name="schedule" size={18} color={colors.primary} />
              <View style={ui.shrink}>
                <Copy style={ui.titleSmall} value={"कामाची वेळ"} />
                <Copy
                  style={ui.body}
                  value={"सोमवार ते शनिवार • स. १०:०० ते सायं. ७:०० IST"}
                />
              </View>
            </View>
            <View style={ui.s602}>
              <Glyph name="location-on" size={18} color={colors.primary} />
              <View style={ui.shrink}>
                <Copy style={ui.titleSmall} value={"सेवा देणारी गावे"} />
                <Copy
                  style={ui.body}
                  value={"सोनगाव (मुख्य), कामठी, येरखेडा • जि. नागपूर"}
                />
              </View>
            </View>
          </View>
          <View style={ui.s114}>
            <Glyph name="lock" size={16} color={colors.primaryDark} />
            <Copy
              style={ui.s113}
              value={
                "वैयक्तिक मोबाईल क्रमांक गोपनीय ठेवला आहे. खालील बटणावरून संपर्क विनंती पाठवा."
              }
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
