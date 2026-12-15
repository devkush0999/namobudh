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
export default function RequestContactScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.s531}>
          <View style={ui.header}>
            <View style={ui.s89}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </View>
            <Copy style={ui.flexHeading} value={"व्यावसायिक माहिती"} />
          </View>
          <View style={ui.s306}>
            <Photo index={12} label={""} style={ui.s616} />
            <Copy style={ui.s45} value={"सुनीता मोरे • सुनीता टेलर्स"} />
          </View>
        </View>
        <View style={ui.s540}>
          <View style={ui.s621}>
            <View style={ui.s532} />
            <View style={ui.s281}>
              <View style={ui.shrink}>
                <Copy style={ui.heading} value={"संपर्क विनंती"} heading />
                <Copy
                  style={ui.body}
                  value={"सुनीता मोरे • सुनीता टेलर्स (सोनगाव)"}
                />
              </View>
              <Action style={ui.s345} link={0} to="VB03" label={"बंद करा"}>
                <Glyph name="close" size={18} color={colors.text} />
              </Action>
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"कामाचे कारण"} />
              <Field index={0} style={ui.s529} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"लहान संदेश"} />
              <Field index={1} style={ui.s529} />
            </View>
            <View style={ui.compactStack}>
              <Copy
                style={ui.s318}
                value={"स्वीकृतीनंतर कोणता संपर्क सामायिक करावा?"}
              />
              <Choice style={ui.s618} index={2}>
                <Field index={2} style={ui.s617} />
                <Copy
                  style={ui.s113}
                  value={"केवळ विनंती स्वीकारल्यावर माझा नोंदणीकृत संपर्क दाखवा"}
                />
              </Choice>
            </View>
            <Choice style={ui.s620} index={3}>
              <Field index={3} style={ui.s619} />
              <Copy
                style={ui.s407}
                value={
                  "सुनीता मोरे यांना ही संपर्क विनंती पाठवण्यास माझी संमती आहे. (क्रमांक सार्वजनिक केला जात नाही.)"
                }
              />
            </Choice>
            <Action style={ui.s610} link={1} to="VB08">
              <Copy style={ui.flexOnPrimary} value={"विनंती पाठवा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
