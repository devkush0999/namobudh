import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function GuestInvitationScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.s197}>
          <Action style={ui.iconButton} link={0} to="H01D" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.s132} value={"तुमचे निमंत्रण"} />
          <Copy style={ui.s387} value={"मंजूर"} />
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.s405}>
            <SvgXml
              xml={`<svg width="72" height="44" viewBox="0 0 72 44" fill="none"  aria-hidden="true">           <path d="M36 6C31 15 31 26 36 34C41 26 41 15 36 6Z" stroke="${colors.accent}" stroke-width="1.4" stroke-linejoin="round"></path>           <path d="M36 34C27 29 22 20 24 11C29 15 33 23 36 34Z" stroke="${colors.accent}" stroke-width="1.3" stroke-linejoin="round"></path>           <path d="M36 34C45 29 50 20 48 11C43 15 39 23 36 34Z" stroke="${colors.accent}" stroke-width="1.3" stroke-linejoin="round"></path>           <path d="M36 34C23 34 14 27 12 18C19 20 27 26 36 34Z" stroke="${colors.accent}" stroke-width="1.2" stroke-linejoin="round"></path>           <path d="M36 34C49 34 58 27 60 18C53 20 45 26 36 34Z" stroke="${colors.accent}" stroke-width="1.2" stroke-linejoin="round"></path>           <path d="M18 39H54" stroke="${colors.primary}" stroke-width="1.2" stroke-linecap="round"></path>         </svg>`}
              width={72}
              height={44}
            />
            <Copy style={ui.s399} value={"निमंत्रित: संदीप कांबळे"} />
            <Copy style={ui.s400} value={"स्मृती सभा"} heading />
            <Copy style={ui.s401} value={"कै. वामनराव गजभिये यांच्या स्मरणार्थ"} />
            <View style={ui.s404}>
              <Copy
                style={ui.s402}
                value={"रविवार, २४ जानेवारी २०२७ • सायंकाळी ५:०० (IST)"}
              />
              <Copy style={ui.s403} value={"त्रिरत्न बुद्ध विहार, इंदोरा, नागपूर"} />
            </View>
          </View>
          <View style={ui.card}>
            <View style={ui.compactStack}>
              <Copy style={ui.title} value={"तुमची उपस्थिती नोंदवा"} heading />
              <Copy
                style={ui.body}
                value={"येथे केवळ तुमचे स्वतःचे होय/नाही उत्तर बदलता येते."}
              />
            </View>
            <View style={ui.section}>
              <View style={ui.s99}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s436} index={0}>
                    <Glyph name="check-circle" size={14} color={colors.white} />
                    <Copy style={ui.s109} value={"हो, मी येईन"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s437} index={1}>
                    <Copy style={ui.s60} value={"नाही, शक्य नाही"} />
                  </Action>
                </View>
              </View>
            </View>
            <Copy
              style={ui.body}
              value={"इतर पाहुण्यांची नावे किंवा एकूण आकडेवारी येथे दाखवली जात नाही."}
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
