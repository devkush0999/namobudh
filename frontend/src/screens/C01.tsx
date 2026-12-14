import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../styles";
import { Screen, Copy, Action, Glyph, Calendar } from "../components";
export default function C01() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s197}>
          <View style={ui.s122}>
            <SvgXml
              xml={
                '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"  aria-hidden="true">\n          <circle cx="12" cy="12" r="8.5" stroke="#E9A834" stroke-width="1.5"></circle>\n          <circle cx="12" cy="12" r="2.2" stroke="#E9A834" stroke-width="1.4"></circle>\n          <path d="M12 3.5V9.8M12 14.2V20.5M3.5 12H9.8M14.2 12H20.5M6 6L10.45 10.45M13.55 13.55L18 18M18 6L13.55 10.45M10.45 13.55L6 18" stroke="#E9A834" stroke-width="1.2"></path>\n        </svg>'
              }
              width={22}
              height={22}
            />
            <Copy style={ui.flexHeading} value={"दिनदर्शिका"} heading />
          </View>
          <Action style={ui.s89} link={0} to="N01" label={"सूचना"}>
            <Glyph name="notifications" size={18} color="#142D40" />
          </Action>
        </View>
        <Calendar />
      </View>
    </Screen>
  );
}
