import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function InvitationManagerScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={2} to="E05">
            <Glyph name="share" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"निमंत्रण लिंक शेअर करा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.s197}>
          <Action style={ui.iconButton} link={0} to="F01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.s132} value={"निमंत्रण व्यवस्थापन"} />
          <Copy style={ui.s387} value={"मंजूर"} />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s415}>
            <SvgXml
              xml={`<svg width="44" height="32" viewBox="0 0 72 44" fill="none"  aria-hidden="true">           <path d="M36 6C31 15 31 26 36 34C41 26 41 15 36 6Z" stroke="${colors.accent}" stroke-width="1.6"></path>           <path d="M36 34C27 29 22 20 24 11C29 15 33 23 36 34Z" stroke="${colors.accent}" stroke-width="1.5"></path>           <path d="M36 34C45 29 50 20 48 11C43 15 39 23 36 34Z" stroke="${colors.accent}" stroke-width="1.5"></path>         </svg>`}
              width={44}
              height={32}
            />
            <View style={ui.compactText}>
              <Copy
                style={ui.title}
                value={"स्मृती सभा — कै. वामनराव गजभिये"}
                heading
              />
              <Copy
                style={ui.body}
                value={"रविवार, २४ जानेवारी २०२७ • सायं. ५:०० (IST)"}
              />
            </View>
          </View>
          <View style={ui.stack}>
            <View style={ui.compactRowLabel}>
              <Copy style={ui.s132} value={"पाहुण्यांची आकडेवारी"} heading />
              <Copy style={ui.s247} value={"फक्त आयोजक मालकासाठी"} />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <View style={ui.s417}>
                    <Copy style={ui.s416} value={"२४"} />
                    <Copy style={ui.caption} value={"पाहिले"} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s417}>
                    <Copy style={ui.s418} value={"१८"} />
                    <Copy style={ui.caption} value={"येणार"} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={ui.s417}>
                    <Copy style={ui.heading} value={"३०"} />
                    <Copy style={ui.caption} value={"मंजूर पाहुणे"} />
                  </View>
                </View>
              </View>
            </View>
          </View>
          <View style={ui.card}>
            <View style={ui.compactStack}>
              <Copy style={ui.titleSmall} value={"निमंत्रण लिंक सुरक्षा"} heading />
              <Copy
                style={ui.body}
                value={
                  "जुनी लिंक बंद करून नवीन लिंक तयार करू शकता किंवा निमंत्रण कायमचे रद्द करू शकता."
                }
              />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s419} index={0}>
                    <Copy style={ui.s60} value={"लिंक बदला"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s419} link={1} to="E08">
                    <Copy style={ui.s421} value={"निमंत्रण रद्द करा"} />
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
