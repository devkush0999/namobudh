import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function ActivityAndDelegatesScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="M06" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"कार्यनोंद व प्रतिनिधी"} heading />
            <Copy style={ui.body} value={"दीक्षाभूमी समिती • नागपूर"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s546}>
            <View style={ui.s251}>
              <Glyph name="lock" size={16} color={colors.accentText} />
              <View style={ui.compactText}>
                <Copy
                  style={ui.s239}
                  value={"प्रतिनिधी बदलासाठी पुन्हा पडताळणी आवश्यक"}
                  heading
                />
                <Copy
                  style={ui.s173}
                  value={
                    "नवीन प्रतिनिधी जोडण्यासाठी किंवा अधिकार बदलण्यासाठी आपल्या खात्याची पुन्हा पडताळणी (OTP) करा."
                  }
                />
              </View>
            </View>
            <Action style={ui.s545} link={1} to="A01">
              <Copy style={ui.s109} value={"पुन्हा ओळख पटवा"} />
            </Action>
          </View>
          <View style={ui.card}>
            <Copy style={ui.s51} value={"अधिकृत प्रतिनिधी सूची"} />
            <View style={ui.s548}>
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"मिलिंद कांबळे"} />
                <Copy
                  style={ui.body}
                  value={"प्रमुख मालक • अंतिम सक्रिय मालक जतन"}
                />
                <Copy
                  style={ui.s66}
                  value={"किमान एक सक्रिय मालक काढता येत नाही."}
                />
              </View>
              <Copy style={ui.s547} value={"सक्रिय मालक"} />
            </View>
            <View style={ui.s548}>
              <View style={ui.compactText}>
                <Copy style={ui.titleSmall} value={"राहुल वाघमारे"} />
                <Copy
                  style={ui.body}
                  value={"प्रतिनिधी • वेळ सुधारणा व सूचना प्रकाशन"}
                />
                <Copy style={ui.s66} value={"वैधता: ३१ मार्च २०२७ पर्यंत"} />
              </View>
              <Copy style={ui.s550} value={"सक्रिय"} />
            </View>
            <View style={ui.s107}>
              <View style={ui.compactText}>
                <Copy style={ui.s198} value={"सुजाता गायकवाड"} />
                <Copy
                  style={ui.body}
                  value={"राखीव प्रतिनिधी • मुदत १० डिसें २०२६ रोजी संपली"}
                />
                <Copy
                  style={ui.s185}
                  value={"मुदत संपल्यामुळे सर्व प्रकाशन अधिकार रद्द झाले आहेत."}
                />
              </View>
              <Copy style={ui.s552} value={"मुदत संपली"} />
            </View>
          </View>
          <View style={ui.card}>
            <Copy style={ui.s51} value={"निर्णय व कार्यनोंद इतिहास"} />
            <View style={ui.s509}>
              <View style={ui.s553}>
                <View style={ui.s93}>
                  <Copy style={ui.s121} value={"वेळ सुधारणा प्रसिद्ध"} />
                  <Copy style={ui.s67} value={"१४ डिसें • ९:३८"} />
                </View>
                <Copy
                  style={ui.body}
                  value={
                    "धम्मदेसना (१७ जाने २०२७): सकाळी १०:०० ऐवजी ९:०० IST. कर्ता: मिलिंद कांबळे."
                  }
                />
              </View>
              <View style={ui.s554}>
                <View style={ui.s93}>
                  <Copy style={ui.s121} value={"राखीव प्रतिनिधी मुदत समाप्त"} />
                  <Copy style={ui.s67} value={"१० डिसें • ००:००"} />
                </View>
                <Copy
                  style={ui.body}
                  value={
                    "सुजाता गायकवाड यांचे प्रकाशन व संपादन अधिकार आपोआप बंद झाले."
                  }
                />
              </View>
              <View style={ui.s554}>
                <View style={ui.s93}>
                  <Copy style={ui.s121} value={"मूळ कार्यक्रम प्रसिद्ध"} />
                  <Copy style={ui.s67} value={"०८ डिसें • स. ११:१५"} />
                </View>
                <Copy
                  style={ui.body}
                  value={
                    "कायमस्वरूपी दुवा व संदर्भ क्र. NB-७४२१ तयार. कर्ता: राहुल वाघमारे."
                  }
                />
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
