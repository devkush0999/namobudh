import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function CalendarFiltersScreen() {
  return (
    <Screen>
      <View style={ui.s212}>
        <View style={ui.s200}>
          <View style={ui.s197}>
            <Copy style={ui.flexHeading} value={"दिनदर्शिका"} />
            <Copy style={ui.s199} value={"जानेवारी २०२७"} />
          </View>
        </View>
        <View style={ui.s201} />
        <View style={ui.s211}>
          <View style={ui.s202} />
          <View style={ui.compactRowLabel}>
            <Copy
              style={ui.flexHeading}
              value={"दिनदर्शिका गाळणी"}
              heading
              name="sheet-title"
            />
            <Action style={ui.s203} link={0} to="C01" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.compactStack}>
            <Copy style={ui.titleSmall} value={"विहार"} />
            <View style={ui.s205}>
              <Action style={ui.s72} index={0}>
                <Copy style={ui.s71} value={"सर्व विहार"} />
              </Action>
              <Action style={ui.s126} index={1}>
                <Copy style={ui.s204} value={"दीक्षाभूमी"} />
              </Action>
              <Action style={ui.s126} index={2}>
                <Copy style={ui.s204} value={"त्रिरत्न विहार"} />
              </Action>
            </View>
          </View>
          <View style={ui.compactStack}>
            <Copy style={ui.titleSmall} value={"कार्यक्रम प्रकार"} />
            <View style={ui.s205}>
              <Action style={ui.s72} index={3}>
                <Copy style={ui.s71} value={"धम्मदेसना"} />
              </Action>
              <Action style={ui.s126} index={4}>
                <Copy style={ui.s204} value={"विपश्यना"} />
              </Action>
              <Action style={ui.s126} index={5}>
                <Copy style={ui.s204} value={"सामूहिक वंदना"} />
              </Action>
            </View>
          </View>
          <View style={ui.compactStack}>
            <Copy style={ui.titleSmall} value={"भाषा"} />
            <View style={ui.s205}>
              <Action style={ui.s72} index={6}>
                <Copy style={ui.s71} value={"मराठी"} />
              </Action>
              <Action style={ui.s126} index={7}>
                <Copy style={ui.s204} value={"पाली व मराठी"} />
              </Action>
              <Action style={ui.s126} index={8}>
                <Copy style={ui.s204} value={"हिंदी"} />
              </Action>
            </View>
          </View>
          <View style={ui.compactStack}>
            <Copy style={ui.titleSmall} value={"प्रवेश नियम"} />
            <View style={ui.s205}>
              <Action style={ui.s72} index={9}>
                <Copy style={ui.s71} value={"सर्वांसाठी खुला"} />
              </Action>
              <Action style={ui.s126} index={10}>
                <Copy style={ui.s204} value={"फक्त नोंदणीकृत सदस्य"} />
              </Action>
            </View>
          </View>
          <View style={ui.s210}>
            <View style={ui.s99}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s208} link={1} to="C01">
                  <Copy style={ui.s207} value={"रीसेट करा"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s209} link={2} to="C01">
                  <Copy style={ui.flexOnPrimary} value={"लागू करा"} />
                </Action>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
