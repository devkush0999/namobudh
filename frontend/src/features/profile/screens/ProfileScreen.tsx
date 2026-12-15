import { useApp } from "../../../model";
import { colors } from "../../../theme";
import { ProfileEditor } from "../../../Activity";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function ProfileScreen() {
  const { t, v } = useApp();
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s197}>
          <View style={ui.s122}>
            <SvgXml
              xml={`<svg width="22" height="22" viewBox="0 0 24 24" fill="none"  aria-hidden="true">           <circle cx="12" cy="12" r="8.5" stroke="${colors.accent}" stroke-width="1.5"></circle>           <circle cx="12" cy="12" r="2.2" stroke="${colors.accent}" stroke-width="1.4"></circle>           <path d="M12 3.5V9.8M12 14.2V20.5M3.5 12H9.8M14.2 12H20.5M6 6L10.45 10.45M13.55 13.55L18 18M18 6L13.55 10.45M10.45 13.55L6 18" stroke="${colors.accent}" stroke-width="1.2"></path>         </svg>`}
              width={22}
              height={22}
            />
            <Copy style={ui.flexHeading} value={"प्रोफाइल"} heading />
          </View>
          <Action style={ui.s89} link={0} to="D01" label={"मेनू"}>
            <Glyph name="menu" size={18} color={colors.text} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <ProfileEditor />
          <View style={ui.card}>
            <View style={ui.s145}>
              <View style={ui.s561}>
                <Glyph name="person" size={20} color={colors.primaryDark} />
              </View>
              <View style={ui.compactText}>
                <Copy style={ui.title} value={"अतिथी वापरकर्ता"} heading />
                <Copy
                  style={ui.body}
                  value={"OTP शिवाय सर्व विहार व कार्यक्रम मोफत पाहता येतात."}
                />
              </View>
            </View>
            <Action style={ui.primaryButton} link={1} to="A01">
              <Glyph name="login" size={16} color={colors.white} />
              <Copy
                style={ui.flexOnPrimary}
                value={
                  v.signed === "1"
                    ? t("My account", "माझे खाते")
                    : t(
                        "Sign in or create an account",
                        "साइन इन करा किंवा खाते तयार करा",
                      )
                }
              />
            </Action>
          </View>
          <View style={ui.stack}>
            <Copy style={ui.s198} value={"खाते आणि सेटिंग्ज"} heading />
            <View style={ui.s300}>
              <View>
                <Action style={ui.s562} link={2} to="P02">
                  <View style={ui.headerGroup}>
                    <Glyph
                      name="notifications"
                      size={18}
                      color={colors.primary}
                    />
                    <Copy style={ui.s121} value={"सूचना सेटिंग्ज"} />
                  </View>
                  <Glyph
                    name="chevron-right"
                    size={18}
                    color={colors.mutedText}
                  />
                </Action>
              </View>
              <View>
                <Action style={ui.s562} link={3} to="P03">
                  <View style={ui.headerGroup}>
                    <Glyph
                      name="verified-user"
                      size={18}
                      color={colors.primary}
                    />
                    <Copy style={ui.s121} value={"खाते आणि गोपनीयता"} />
                  </View>
                  <Glyph
                    name="chevron-right"
                    size={18}
                    color={colors.mutedText}
                  />
                </Action>
              </View>
              <View>
                <Action style={ui.s562} link={4} to="L01">
                  <View style={ui.headerGroup}>
                    <Glyph
                      name="location-on"
                      size={18}
                      color={colors.primary}
                    />
                    <Copy style={ui.s121} value={"जिल्हा व परिसर (नागपूर)"} />
                  </View>
                  <Glyph
                    name="chevron-right"
                    size={18}
                    color={colors.mutedText}
                  />
                </Action>
              </View>
              <View>
                <Action style={ui.s562} link={5} to="D02">
                  <View style={ui.headerGroup}>
                    <Glyph name="translate" size={18} color={colors.primary} />
                    <Copy style={ui.s121} value={"भाषा (मराठी)"} />
                  </View>
                  <Glyph
                    name="chevron-right"
                    size={18}
                    color={colors.mutedText}
                  />
                </Action>
              </View>
              <View>
                <Action style={ui.s562} link={6} to="D03">
                  <View style={ui.headerGroup}>
                    <Glyph
                      name="help-outline"
                      size={18}
                      color={colors.primary}
                    />
                    <Copy style={ui.s121} value={"मदत आणि आधार"} />
                  </View>
                  <Glyph
                    name="chevron-right"
                    size={18}
                    color={colors.mutedText}
                  />
                </Action>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
