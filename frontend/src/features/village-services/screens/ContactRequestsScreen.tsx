import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Slot } from "../../../components";
export default function ContactRequestsScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="VB09" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"संपर्क विनंत्या"} heading />
            <Copy style={ui.body} value={"पूर्ण क्रमांक कधीही दाखवला जात नाही"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.stack}>
            <View style={ui.row}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s249} index={0}>
                  <Copy style={ui.s71} value={"आलेल्या (२)"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s496} index={1}>
                  <Copy style={ui.s73} value={"पाठवलेल्या (१)"} />
                </Action>
              </View>
            </View>
          </View>
          <Slot
            name="card0"
            search={
              "नवीन विनंती आज • स. ९:१५ अनिता गजभिये • सोनगाव “नऊवारी साडीला पिको-फॉल आणि ब्लाउज शिलाईसाठी या आठवड्यात वेळ मिळेल का?” स्वीकारा नाकारा ब्लॉक"
            }
          >
            <View style={ui.card}>
              <View style={ui.s93}>
                <Copy style={ui.s158} value={"नवीन विनंती"} />
                <Copy style={ui.s67} value={"आज • स. ९:१५"} />
              </View>
              <View>
                <Copy style={ui.title} value={"अनिता गजभिये • सोनगाव"} heading />
                <Copy
                  style={ui.body}
                  value={
                    "“नऊवारी साडीला पिको-फॉल आणि ब्लाउज शिलाईसाठी या आठवड्यात वेळ मिळेल का?”"
                  }
                />
              </View>
              <View style={ui.compactStack}>
                <View style={ui.s182}>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s622} index={2}>
                      <Copy style={ui.s116} value={"स्वीकारा"} />
                    </Action>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s623} index={3}>
                      <Copy style={ui.s86} value={"नाकारा"} />
                    </Action>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Action style={ui.s623} index={4}>
                      <Copy style={ui.s624} value={"ब्लॉक"} />
                    </Action>
                  </View>
                </View>
              </View>
            </View>
          </Slot>
          <Slot
            name="card1"
            search={
              "स्वीकारलेली +91 ••••• •••४२ रेखा कांबळे • कामठी ड्रेस दुरुस्ती • केवळ संमत माध्यमातून कॉल उपलब्ध call गोपनीय कॉल (संमत माध्यम)"
            }
          >
            <View style={ui.card}>
              <View style={ui.s93}>
                <Copy style={ui.s188} value={"स्वीकारलेली"} />
                <Copy style={ui.s67} value={"+91 ••••• •••४२"} />
              </View>
              <View>
                <Copy style={ui.title} value={"रेखा कांबळे • कामठी"} />
                <Copy
                  style={ui.body}
                  value={"ड्रेस दुरुस्ती • केवळ संमत माध्यमातून कॉल उपलब्ध"}
                />
              </View>
              <Action style={ui.s599} index={5}>
                <Glyph name="call" size={14} color={colors.primary} />
                <Copy style={ui.s60} value={"गोपनीय कॉल (संमत माध्यम)"} />
              </Action>
            </View>
          </Slot>
          <Slot
            name="card2"
            search={"पाठवलेली • प्रलंबित प्रकाश ढोले (वीजतंत्री) मागे घ्या"}
          >
            <View style={ui.s625}>
              <View style={ui.shrink}>
                <Copy style={ui.s66} value={"पाठवलेली • प्रलंबित"} />
                <Copy style={ui.titleSmall} value={"प्रकाश ढोले (वीजतंत्री)"} />
              </View>
              <Action style={ui.s424} index={6}>
                <Copy style={ui.s86} value={"मागे घ्या"} />
              </Action>
            </View>
          </Slot>
        </View>
      </View>
    </Screen>
  );
}
