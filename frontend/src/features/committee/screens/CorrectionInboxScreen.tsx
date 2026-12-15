import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field, Slot } from "../../../components";
export default function CorrectionInboxScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="M06" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"दुरुस्ती पेटी"} heading />
            <Copy style={ui.body} value={"२ प्रलंबित उपासक अहवाल"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s114}>
            <Glyph name="verified-user" size={16} color={colors.primaryDark} />
            <Copy
              style={ui.s113}
              value={
                "उपासकांच्या तक्रारीमुळे थेट प्रसिद्ध कार्यक्रम कधीही बदलत नाही. समितीच्या तपासणी व मंजुरीनंतरच सुधारणा लागू होते."
              }
            />
          </View>
          <View style={ui.card}>
            <View style={ui.s93}>
              <Copy style={ui.s422} value={"वेळ तफावत"} />
              <Copy style={ui.s67} value={"१४ डिसें • स. ८:५०"} />
            </View>
            <View style={ui.compactStack}>
              <Copy
                style={ui.title}
                value={"धम्मदेसना — १७ जानेवारी २०२७"}
                heading
              />
              <Copy
                style={ui.body}
                value={
                  "“विहार फलकावर सकाळी ९:०० अशी सुधारित वेळ लावली आहे, कृपया अॅपमध्ये १०:०० ऐवजी ९:०० करावी.”"
                }
              />
              <Copy style={ui.s66} value={"नोंदवणारे: स्थानिक उपासक (पडताळलेले)"} />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s423} link={1} to="M07">
                    <Copy style={ui.s109} value={"वेळ सुधारा"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s108} index={0}>
                    <Copy style={ui.s60} value={"कारणासह फेटाळा"} />
                  </Action>
                </View>
              </View>
            </View>
            <Slot name="dismissBox1">
              <View style={ui.s541}>
                <Field index={0} style={ui.s529} />
                <Copy style={ui.s243} value={"अहवाल कारणासह बंद केला जाईल."} />
              </View>
            </Slot>
            <View style={ui.s543}>
              <Copy
                style={ui.s67}
                value={"शंका असल्यास कर्मचारी तपासणीकडे पाठवा"}
              />
              <Action style={ui.centered} index={1}>
                <Copy style={ui.s542} value={"पुढे पाठवा"} />
              </Action>
            </View>
          </View>
          <View style={ui.card}>
            <View style={ui.s93}>
              <Copy style={ui.s544} value={"अधिकाराबाबत तक्रार"} />
              <Copy style={ui.s67} value={"१३ डिसें • सायं. ६:१५"} />
            </View>
            <View style={ui.compactStack}>
              <Copy
                style={ui.title}
                value={"अनाधिकृत सभागृह दाव्याचा संशय"}
                heading
              />
              <Copy
                style={ui.body}
                value={
                  "“याच वेळेसाठी दुसऱ्या मंडळाने समांतर प्रवेशाची जाहिरात केली आहे; कृपया अधिकृत व्यवस्थापनाची खात्री करा.”"
                }
              />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s108} index={2}>
                    <Copy style={ui.s60} value={"तपासणीस पाठवा"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s108} link={2} to="M07">
                    <Copy style={ui.s60} value={"तपशील तपासा"} />
                  </Action>
                </View>
              </View>
            </View>
            <Slot name="escalateNote2">
              <Copy
                style={ui.s78}
                value={"हा अहवाल मुख्य नियामक तपासणी कक्षाकडे पाठवला आहे."}
                name="escalateNote2"
              />
            </Slot>
          </View>
        </View>
      </View>
    </Screen>
  );
}
