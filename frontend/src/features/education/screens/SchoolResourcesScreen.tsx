import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field } from "../../../components";
export default function SchoolResourcesScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="ED01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"शालेय अभ्यास"} heading />
              <Copy style={ui.body} value={"इयत्ता, माध्यम आणि विषय निवडा"} />
            </View>
          </View>
          <View style={ui.s372}>
            <Glyph name="offline-pin" size={12} color={colors.successText} />
            <Copy style={ui.s371} value={"ऑफलाइन जतन"} />
          </View>
        </View>
        <View style={ui.content}>
          <View style={ui.s170}>
            <View style={ui.row}>
              <View style={{ flex: 1 }}>
                <View style={ui.s150}>
                  <Copy style={ui.s66} value={"इयत्ता"} />
                  <Field index={0} style={ui.s373} />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <View style={ui.s150}>
                  <Copy style={ui.s66} value={"माध्यम"} />
                  <Field index={1} style={ui.s373} />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <View style={ui.s150}>
                  <Copy style={ui.s66} value={"विषय"} />
                  <Field index={2} style={ui.s373} />
                </View>
              </View>
            </View>
          </View>
          <View style={ui.card}>
            <View style={ui.s93}>
              <Copy style={ui.s158} value={"मराठी माध्यम • गणित"} />
              <Copy style={ui.s67} value={"ऑफलाइन सराव"} />
            </View>
            <Copy style={ui.s45} value={"अपूर्णांकांची ओळख आणि बेरीज"} heading />
            <Copy
              style={ui.body}
              value={
                "उदाहरण: एका भाकरीचे ४ समान भाग केल्यास १ भाग म्हणजे १/४. असे २ भाग एकत्र केल्यास २/४ (म्हणजेच १/२) होतात."
              }
            />
            <View style={ui.s374}>
              <Copy style={ui.s121} value={"१/४ + २/४ = ३/४"} />
              <Copy style={ui.s79} value={"समछेद अपूर्णांक"} />
            </View>
          </View>
          <View style={ui.s375}>
            <View style={ui.s343}>
              <Glyph
                name="qr-code-scanner"
                size={16}
                color={colors.primaryDark}
              />
            </View>
            <View style={ui.compactText}>
              <Copy
                style={ui.titleSmall}
                value={"पाठ्यपुस्तकातील QR कोड कसा वापरावा"}
              />
              <Copy
                style={ui.body}
                value={
                  "बालभारती पुस्तकातील पाठाच्या वर असलेला QR कोड DIKSHA अ‍ॅपमधून स्कॅन केल्यास संबंधित पाठाचे अधिकृत व्हिडिओ व स्वाध्याय उघडतात."
                }
              />
            </View>
          </View>
          <View style={ui.compactStack}>
            <Action
              style={ui.primaryButton}
              link={1}
              to="https://diksha.gov.in"
            >
              <Glyph name="open-in-new" size={16} color={colors.white} />
              <Copy style={ui.flexOnPrimary} value={"DIKSHA अधिकृत पोर्टल पहा"} />
            </Action>
            <Copy style={ui.s171} value={"बाह्य अधिकृत संकेतस्थळ • diksha.gov.in"} />
          </View>
        </View>
      </View>
    </Screen>
  );
}
