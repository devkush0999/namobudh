import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Photo,
  Action,
  Glyph,
  Field,
  Choice,
} from "../../../components";
export default function ListingPreviewScreen() {
  return (
    <Screen
      footer={
        <View style={ui.s511}>
          <View style={ui.s99}>
            <View style={{ flex: 1 }}>
              <Action style={ui.s419} link={2} to="VB04">
                <Copy style={ui.s60} value={"माहिती बदला"} />
              </Action>
            </View>
            <View style={{ flex: 1 }}>
              <Action style={ui.s510} link={3} to="VB09">
                <Copy style={ui.s109} value={"तपासणीसाठी पाठवा"} />
              </Action>
            </View>
          </View>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VB05" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"सार्वजनिक पूर्वदृश्य"} heading />
          </View>
          <Action style={ui.s181} link={1} to="VB04">
            <Copy style={ui.s51} value={"बदला"} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s160}>
            <Photo index={12} label={"सुनीता टेलर्स"} style={ui.s156} />
            <View style={ui.s237}>
              <View style={ui.s93}>
                <Copy style={ui.s158} value={"शिंपी • सुनीता टेलर्स"} />
                <Copy style={ui.s67} value={"सार्वजनिक नमुना"} />
              </View>
              <Copy style={ui.s45} value={"सुनीता मोरे"} heading />
              <Copy
                style={ui.body}
                value={
                  "ब्लाउज, ड्रेस शिलाई व कपडे दुरुस्ती • सोनगाव, कामठी, येरखेडा • सोम–शनि (स. १०:००–७:०० IST)"
                }
              />
              <View style={ui.s612}>
                <View style={ui.row}>
                  <View style={{ flex: 1 }}>
                    <Photo index={15} label={"नमुना १"} style={ui.s611} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Photo index={5} label={"नमुना २"} style={ui.s611} />
                  </View>
                </View>
              </View>
              <View style={ui.s62}>
                <View style={ui.s613}>
                  <Glyph name="send" size={14} color={colors.primaryDark} />
                  <Copy
                    style={ui.s91}
                    value={"संपर्क विनंती पाठवा (प्रोफाइल बटण नमुना)"}
                  />
                </View>
              </View>
            </View>
          </View>
          <View style={ui.s614}>
            <Glyph name="visibility-off" size={16} color={colors.primaryDark} />
            <Copy
              style={ui.s113}
              value={"वैयक्तिक मोबाईल क्रमांक आणि घराचा पत्ता लपवलेला आहे."}
            />
          </View>
          <Choice style={ui.s615} index={0}>
            <Field index={0} style={ui.s534} />
            <Copy
              style={ui.s407}
              value={
                "वर दाखवलेला तपशील सार्वजनिकरित्या प्रसिद्ध करण्यासाठी तपासणीस पाठवण्यास माझी स्पष्ट संमती आहे."
              }
            />
          </Choice>
        </View>
      </View>
    </Screen>
  );
}
