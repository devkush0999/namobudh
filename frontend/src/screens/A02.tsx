import { View } from "react-native";
import { ui } from "../styles";
import { Screen, Copy, Action, Glyph, Field } from "../components";
export default function A02() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="P01">
            <Glyph name="verified-user" size={16} color="#FFFFFF" />
            <Copy style={ui.flexOnPrimary} value={"पडताळणी पूर्ण करा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="A01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color="#142D40" />
          </Action>
          <Copy style={ui.flexHeading} value={"OTP पडताळणी"} heading />
        </View>
        <View style={ui.spaciousPage}>
          <View style={ui.stack}>
            <Copy style={ui.heroTitle} value={"६ अंकी कोड प्रविष्ट करा"} heading />
            <Copy
              style={ui.bodyLarge}
              value={"+91 ••••••४८१२ या क्रमांकावर एकवेळचा कोड पाठवला आहे."}
            />
          </View>
          <View style={ui.stack}>
            <View style={ui.row}>
              <View style={{ flex: 1 }}>
                <Field index={0} style={ui.otpBox} />
              </View>
              <View style={{ flex: 1 }}>
                <Field index={1} style={ui.otpBox} />
              </View>
              <View style={{ flex: 1 }}>
                <Field index={2} style={ui.otpBox} />
              </View>
              <View style={{ flex: 1 }}>
                <Field index={3} style={ui.otpBox} />
              </View>
              <View style={{ flex: 1 }}>
                <Field index={4} style={ui.otpBox} />
              </View>
              <View style={{ flex: 1 }}>
                <Field index={5} style={ui.otpBox} />
              </View>
            </View>
          </View>
          <View style={ui.section}>
            <View style={ui.compactRowLabel}>
              <Copy
                style={ui.flexBody}
                value={"पुन्हा पाठवण्यासाठी प्रतीक्षा: २८ सेकंद"}
              />
              <Action style={ui.centered} index={0}>
                <Copy style={ui.caption} value={"कोड पुन्हा पाठवा"} />
              </Action>
            </View>
            <View style={ui.spacedStack}>
              <Glyph name="security" size={16} color="#496176" />
              <Copy
                style={ui.flexBody}
                value={
                  "कालबाह्य किंवा आधी वापरलेला कोड नाकारला जाईल. यशस्वी पडताळणीनंतर तुमची अपेक्षित क्रिया नवीन अधिकारासह एकदाच पूर्ण होईल."
                }
              />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
