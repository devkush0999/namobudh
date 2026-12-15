import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function NotificationsScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s197}>
          <View style={ui.headerGroup}>
            <Action style={ui.s89} link={0} to="H01D" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"सूचना"} heading />
          </View>
          <Action style={ui.centered} index={0}>
            <Copy style={ui.s51} value={"सर्व वाचले"} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.section}>
            <Copy style={ui.s555} value={"आज"} heading />
            <Action style={ui.s558} link={1} to="E01">
              <View style={ui.s556}>
                <Glyph name="schedule" size={18} color={colors.accentText} />
              </View>
              <View style={ui.s137}>
                <View style={ui.s93}>
                  <Copy style={ui.s557} value={"वेळ बदलली"} />
                  <Copy style={ui.s247} value={"सकाळी ८:१५"} />
                </View>
                <Copy
                  style={ui.title}
                  value={"धम्मदेसना आता सकाळी ९:०० वा. सुरू होईल"}
                />
                <Copy
                  style={ui.body}
                  value={
                    "दीक्षाभूमी स्मारक समितीने रविवार, १७ जानेवारीची वेळ १० ऐवजी ९ केली आहे."
                  }
                />
              </View>
            </Action>
            <Action style={ui.s558} link={2} to="C01">
              <View style={ui.s559}>
                <Glyph name="event-busy" size={18} color={colors.dangerText} />
              </View>
              <View style={ui.s137}>
                <View style={ui.s93}>
                  <Copy style={ui.s246} value={"कार्यक्रम रद्द"} />
                  <Copy style={ui.s247} value={"सकाळी ७:३०"} />
                </View>
                <Copy style={ui.title} value={"सायंकाळचे विपश्यना सत्र रद्द"} />
                <Copy
                  style={ui.body}
                  value={
                    "शांतीवन बुद्ध विहार, अजनी येथील आज सायंकाळचे सत्र दुरुस्तीमुळे पुढे ढकलले आहे."
                  }
                />
              </View>
            </Action>
          </View>
          <View style={ui.section}>
            <Copy style={ui.s555} value={"पूर्वीचे"} heading />
            <Action style={ui.s558} link={3} to="T01">
              <View style={ui.s560}>
                <Glyph name="mail" size={18} color={colors.primaryDark} />
              </View>
              <View style={ui.s137}>
                <View style={ui.s93}>
                  <Copy style={ui.s242} value={"निमंत्रण"} />
                  <Copy style={ui.s247} value={"२ दिवसांपूर्वी"} />
                </View>
                <Copy style={ui.title} value={"पौर्णिमा सामूहिक बुद्ध वंदना"} />
                <Copy
                  style={ui.body}
                  value={
                    "त्रिरत्न बुद्ध विहार, इंदोरा तर्फे कुटुंबासह २२ जानेवारीला उपस्थित राहण्याचे निमंत्रण."
                  }
                />
              </View>
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
