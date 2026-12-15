import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Action,
  Glyph,
  Field,
  Choice,
} from "../../../components";
export default function CancelProgrammeScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.s531}>
          <View style={ui.header}>
            <View style={ui.s89}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </View>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"प्रसिद्ध सूचना"} />
              <Copy style={ui.body} value={"दीक्षाभूमी समिती • नागपूर"} />
            </View>
          </View>
          <View style={ui.content}>
            <View style={ui.s256}>
              <Copy style={ui.s45} value={"धम्मदेसना — दीक्षाभूमी"} />
              <Copy
                style={ui.body}
                value={"रविवार, १७ जानेवारी २०२७ • सकाळी ९:०० IST"}
              />
            </View>
          </View>
        </View>
        <View style={ui.s540}>
          <View style={ui.s539}>
            <View style={ui.s532} />
            <View style={ui.s281}>
              <View style={ui.compactText}>
                <Copy style={ui.s533} value={"कार्यक्रम रद्द करा"} heading />
                <Copy
                  style={ui.body}
                  value={"धम्मदेसना • १७ जानेवारी २०२७, सकाळी ९:०० IST"}
                />
              </View>
              <Action style={ui.s345} link={0} to="M06" label={"बंद करा"}>
                <Glyph name="close" size={18} color={colors.text} />
              </Action>
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"सार्वजनिक कारण (आवश्यक)"} />
              <Field index={0} style={ui.s529} />
              <Copy
                style={ui.s66}
                value={
                  "अंतर्गत समिती टिप्पण्या कधीही सार्वजनिकरित्या दाखवल्या जाणार नाहीत."
                }
              />
            </View>
            <Choice style={ui.s535} index={1}>
              <Field index={1} style={ui.s534} />
              <Copy
                style={ui.s407}
                value={
                  "रद्द करण्याची ही सूचना कायमस्वरूपी दुव्यावर व जतन केलेल्या सर्व उपासकांना दिसेल याची मला खात्री आहे."
                }
              />
            </Choice>
            <View style={ui.s537}>
              <Glyph name="info" size={16} color={colors.dangerText} />
              <Copy
                style={ui.s536}
                value={
                  "रद्द केल्यानंतर 'मागे' बटणाने ती प्रक्रिया उलटता येणार नाही. नेटवर्क खंडित होऊन पुन्हा प्रयत्न केल्यास केवळ एकच रद्दीकरण नोंदवले जाईल."
                }
              />
            </View>
            <View style={ui.stack}>
              <Action style={ui.s538} link={1} to="E08">
                <Copy style={ui.s313} value={"कार्यक्रम कायमचा रद्द करा"} />
              </Action>
              <Action style={ui.s538} link={2} to="M06">
                <Copy style={ui.s207} value={"रद्द करू नका, परत जा"} />
              </Action>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
