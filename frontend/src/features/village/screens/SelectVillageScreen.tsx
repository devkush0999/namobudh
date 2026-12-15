import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Field, Slot } from "../../../components";
export default function SelectVillageScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="VG01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"गाव निवडा"} heading />
            <Copy style={ui.body} value={"GPS शिवाय जिल्हा व तालुका निवडा"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.section}>
            <View style={ui.s70}>
              <Glyph name="search" size={18} color={colors.mutedText} />
              <Field index={0} style={ui.s69} />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <Field index={1} style={ui.s658} />
                </View>
                <View style={{ flex: 1 }}>
                  <Field index={2} style={ui.s658} />
                </View>
              </View>
            </View>
          </View>
          <View style={ui.section}>
            <Copy style={ui.s51} value={"शोध निकाल (तालुक्यानुसार वेगळे)"} />
            <Slot
              name="card0"
              search={
                "सोनगाव (नमुना गाव) तालुका: कामठी • जिल्हा: नागपूर मुख्य गाव मुख्य गाव निवडा अनुसरण करत आहे"
              }
            >
              <View style={ui.s660}>
                <View style={ui.s107}>
                  <View style={ui.shrink}>
                    <Copy
                      style={ui.title}
                      value={"सोनगाव (नमुना गाव)"}
                      heading
                    />
                    <Copy
                      style={ui.s659}
                      value={"तालुका: कामठी • जिल्हा: नागपूर"}
                    />
                  </View>
                  <Copy style={ui.s188} value={"मुख्य गाव"} />
                </View>
                <View style={ui.section}>
                  <View style={ui.s99}>
                    <View style={{ flex: 1 }}>
                      <Action style={ui.s423} link={1} to="VG01">
                        <Copy style={ui.s109} value={"मुख्य गाव निवडा"} />
                      </Action>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Action style={ui.s108} index={0}>
                        <Copy style={ui.s60} value={"अनुसरण करत आहे"} />
                      </Action>
                    </View>
                  </View>
                </View>
              </View>
            </Slot>
            <Slot
              name="card1"
              search={
                "सोनगाव तालुका: हिंगणा • जिल्हा: नागपूर मुख्य गाव निवडा अतिरिक्त गाव जोडा"
              }
            >
              <View style={ui.card}>
                <View style={ui.s107}>
                  <View style={ui.shrink}>
                    <Copy style={ui.title} value={"सोनगाव"} heading />
                    <Copy
                      style={ui.body}
                      value={"तालुका: हिंगणा • जिल्हा: नागपूर"}
                    />
                  </View>
                </View>
                <View style={ui.section}>
                  <View style={ui.s99}>
                    <View style={{ flex: 1 }}>
                      <Action style={ui.s108} link={2} to="VG01">
                        <Copy style={ui.s60} value={"मुख्य गाव निवडा"} />
                      </Action>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Action style={ui.s108} index={1}>
                        <Copy style={ui.s60} value={"अतिरिक्त गाव जोडा"} />
                      </Action>
                    </View>
                  </View>
                </View>
              </View>
            </Slot>
          </View>
          <View style={ui.s614}>
            <Glyph name="location-off" size={16} color={colors.primaryDark} />
            <Copy
              style={ui.s113}
              value={"गाव निवडण्यासाठी GPS किंवा लोकेशन परवानगीची आवश्यकता नाही."}
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
