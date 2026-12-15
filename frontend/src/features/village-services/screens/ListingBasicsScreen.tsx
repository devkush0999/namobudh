import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph, Field } from "../../../components";
export default function ListingBasicsScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.s98} link={1} to="VB05">
            <Copy style={ui.flexOnPrimary} value={"पुढे"} />
            <Glyph name="arrow-forward" size={14} color={colors.white} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.splitHeader}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VB01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"माझी नोंदणी"} heading />
              <Copy style={ui.body} value={"टप्पा १ / २ • व्यवसाय व कौशल्य"} />
            </View>
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.card}>
            <Copy style={ui.s51} value={"नोंदणी प्रकार"} />
            <View style={ui.stack}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s604} index={0}>
                    <Copy style={ui.s73} value={"वैयक्तिक व्यावसायिक"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s249} index={1}>
                    <Copy style={ui.s71} value={"दुकान / व्यवसाय"} />
                  </Action>
                </View>
              </View>
            </View>
            <Copy
              style={ui.s66}
              value={
                "दुकान नसले तरी नोकरी करणारे किंवा स्वतंत्र काम करणारे कोणीही नोंदणी करू शकतात."
              }
            />
          </View>
          <View style={ui.card}>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"सार्वजनिक नाव"} />
              <Field index={0} style={ui.s528} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"व्यवसाय निवडा (शोधण्यायोग्य)"} />
              <Field index={1} style={ui.s528} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"विशेष कौशल्य"} />
              <Field index={2} style={ui.s529} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"दुकानाचे नाव (ऐच्छिक)"} />
              <Field index={3} style={ui.s528} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"सेवेचा तपशील"} />
              <Field index={4} style={ui.s529} />
            </View>
            <View style={ui.compactStack}>
              <Copy style={ui.s318} value={"कामाची छायाचित्रे (३ निवडली)"} />
              <View style={ui.stack}>
                <View style={ui.row}>
                  <View style={{ flex: 1 }}>
                    <Photo index={12} label={"शिलाई कक्ष"} style={ui.s605} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Photo index={15} label={"नमुना १"} style={ui.s605} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Photo index={5} label={"नमुना २"} style={ui.s605} />
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
