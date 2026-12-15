import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field, Slot } from "../../../components";
export default function ProviderEnquiriesScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="VB09" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <Copy style={ui.flexHeading} value={"आलेल्या चौकशी"} heading />
          </View>
          <Action style={ui.s181} link={1} to="VB08">
            <Copy style={ui.s78} value={"संपर्क पेटी"} />
          </Action>
        </View>
        <View style={ui.s187}>
          <View style={ui.compactStack}>
            <View style={ui.s182}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s146} index={0}>
                  <Copy style={ui.s116} value={"नवीन (१)"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s147} index={1}>
                  <Copy style={ui.s125} value={"उत्तर दिले (२)"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s147} index={2}>
                  <Copy style={ui.s125} value={"बंद (१)"} />
                </Action>
              </View>
            </View>
          </View>
          <Slot
            name="lead0"
            search={
              "मीना कांबळे • सोनगाव २० जानेवारी २०२७ साठी • कपडे दुरुस्ती नवीन दोन शालेय गणवेशांची उंची व कंबर फिटिंग करून हवी आहे. अंदाज व उपलब्धता पाठवा अंदाज पाठवा नका"
            }
          >
            <View style={ui.card}>
              <View style={ui.s93}>
                <View style={ui.shrink}>
                  <Copy style={ui.title} value={"मीना कांबळे • सोनगाव"} heading />
                  <Copy
                    style={ui.s78}
                    value={"२० जानेवारी २०२७ साठी • कपडे दुरुस्ती"}
                  />
                </View>
                <Copy style={ui.s158} value={"नवीन"} />
              </View>
              <Copy
                style={ui.body}
                value={"दोन शालेय गणवेशांची उंची व कंबर फिटिंग करून हवी आहे."}
              />
              <View style={ui.s184}>
                <Copy style={ui.titleSmall} value={"अंदाज व उपलब्धता पाठवा"} />
                <View style={ui.stack}>
                  <View style={ui.row}>
                    <View style={{ flex: 1 }}>
                      <Field index={0} style={ui.s183} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Field index={1} style={ui.s183} />
                    </View>
                  </View>
                </View>
                <Field index={2} style={ui.s183} />
                <Action style={ui.s151} index={3}>
                  <Copy style={ui.s71} value={"अंदाज पाठवा"} />
                </Action>
              </View>
              <View style={ui.s166}>
                <Action style={ui.centered} index={4}>
                  <Copy style={ui.s66} value={"नकार द्या"} />
                </Action>
                <Action style={ui.centered} index={5}>
                  <Copy style={ui.s185} value={"ब्लॉक करा"} />
                </Action>
              </View>
            </View>
          </Slot>
          <Action style={ui.s186} link={2} to="VB08">
            <View style={ui.s122}>
              <Glyph name="handshake" size={16} color={colors.primary} />
              <Copy
                style={ui.flexBody}
                value={"फोन नंबर शेअर करण्यासाठी दोन्ही बाजूंची संमती आवश्यक आहे."}
              />
            </View>
            <Copy style={ui.s123} value={"तपासा"} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
