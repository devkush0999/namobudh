import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Action,
  Glyph,
  Field,
  StaffMenu,
} from "../../../components";
export default function StaffSignInScreen() {
  return (
    <Screen>
      <View style={ui.s668}>
        <View style={ui.s662}>
          <View style={{ flex: 1 }}>
            <StaffMenu />
          </View>
        </View>
        <View style={ui.s662}>
          <View style={{ flex: 1 }}>
            <View style={ui.s667}>
              <View style={ui.s666}>
                <View style={ui.compactStack}>
                  <Copy style={ui.s663} value={"Staff Work Sign-in"} heading />
                  <Copy
                    style={ui.body}
                    value={
                      "Sign in with your assigned work email and second-factor authenticator code."
                    }
                  />
                </View>
                <View style={ui.s175}>
                  <Glyph name="gpp-maybe" size={16} color={colors.accentText} />
                  <Copy
                    style={ui.s174}
                    value={
                      "Restricted role & deep-link guard: Direct links to verification queues or trust actions cannot bypass work identity and second-factor verification."
                    }
                  />
                </View>
                <View style={ui.s665}>
                  <View style={ui.compactStack}>
                    <Copy style={ui.s318} value={"Work Identity Email"} />
                    <Field index={0} style={ui.s528} />
                    <Copy
                      style={ui.s66}
                      value={
                        "Personal mobile OTP accounts are not permitted here."
                      }
                    />
                  </View>
                  <View style={ui.compactStack}>
                    <Copy style={ui.s318} value={"Work Passphrase"} />
                    <Field index={1} style={ui.s528} />
                  </View>
                  <View style={ui.compactStack}>
                    <View style={ui.compactRowLabel}>
                      <Copy
                        style={ui.s320}
                        value={"Second Factor (Authenticator / Hardware Key)"}
                      />
                      <Copy style={ui.s244} value={"Required"} />
                    </View>
                    <Field index={2} style={ui.s528} />
                  </View>
                  <Action style={ui.s664} index={0}>
                    <Glyph name="login" size={14} color={colors.white} />
                    <Copy
                      style={ui.flexOnPrimary}
                      value={"Verify & Enter Staff Console"}
                    />
                  </Action>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
