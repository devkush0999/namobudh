import { View } from "react-native";
import { ui } from "../styles";
import {
  Screen,
  Copy,
  Photo,
  Action,
  Glyph,
  Field,
  Choice,
} from "../components";
export default function VB09() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VG01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color="#142D40" />
            </Action>
            <Copy style={ui.flexHeading} value={"माझी व्यवसाय नोंद"} heading />
          </View>
          <Action style={ui.s181} link={1} to="VB03">
            <Copy style={ui.s51} value={"सार्वजनिक रूप"} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.card}>
            <View style={ui.s93}>
              <Copy style={ui.s188} value={"थेट प्रसिद्ध"} />
              <Copy style={ui.s67} value={"सोनगाव · नागपूर"} />
            </View>
            <View style={ui.s145}>
              <Photo index={12} label={"सुनीता टेलर्स"} style={ui.s134} />
              <View style={ui.shrink}>
                <Copy
                  style={ui.title}
                  value={"सुनीता मोरे · सुनीता टेलर्स"}
                  heading
                />
                <Copy
                  style={ui.body}
                  value={"शिंपी • स. १०:०० ते सायं. ७:०० IST"}
                />
              </View>
            </View>
            <Choice style={ui.s626} index={0}>
              <View style={ui.shrink}>
                <Copy style={ui.titleSmall} value={"आज उपलब्धता दाखवा"} />
                <Copy
                  style={ui.body}
                  value={"ग्राहकांना आज कामासाठी उपलब्ध दिसेल"}
                />
              </View>
              <Field index={0} style={ui.s619} />
            </Choice>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s108} link={2} to="VB04">
                    <Copy style={ui.s60} value={"माहिती बदला"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s423} link={3} to="VB08">
                    <Copy style={ui.s109} value={"विनंत्या (२)"} />
                  </Action>
                </View>
              </View>
            </View>
          </View>
          <View style={ui.s97}>
            <Copy style={ui.s95} value={"जतन केलेल्या बदलांची तपासणी प्रलंबित"} />
            <Copy
              style={ui.s173}
              value={
                "तुम्ही बदललेली कामाची वेळ सध्या तपासणीसाठी प्रलंबित आहे; तोपर्यंत जुनी वेळ सार्वजनिक दिसेल."
              }
            />
          </View>
          <View style={ui.s52}>
            <Copy style={ui.s51} value={"मागील तपासणी अभिप्राय"} />
            <Copy
              style={ui.body}
              value={
                "“सुनीता टेलर्सचे शिलाई कक्ष व नमुना छायाचित्रे स्पष्ट आहेत. सोनगाव व कामठी परिसरासाठी नोंदणी मंजूर.”"
              }
            />
          </View>
          <Action style={ui.s627} index={0}>
            <Copy style={ui.s421} value={"नोंदणी तात्पुरती थांबवा किंवा काढा"} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
