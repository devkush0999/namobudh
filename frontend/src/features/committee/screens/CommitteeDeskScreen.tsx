import { colors } from "../../../theme";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function CommitteeDeskScreen() {
  return (
    <Screen>
      <View style={ui.page}>
        <View style={ui.s197}>
          <View style={ui.s122}>
            <SvgXml
              xml={`<svg width="22" height="22" viewBox="0 0 24 24" fill="none"  aria-hidden="true">           <circle cx="12" cy="12" r="8.5" stroke="${colors.accent}" stroke-width="1.5"></circle>           <circle cx="12" cy="12" r="2.2" stroke="${colors.accent}" stroke-width="1.4"></circle>           <path d="M12 3.5V9.8M12 14.2V20.5M3.5 12H9.8M14.2 12H20.5M6 6L10.45 10.45M13.55 13.55L18 18M18 6L13.55 10.45M10.45 13.55L6 18" stroke="${colors.accent}" stroke-width="1.2"></path>         </svg>`}
              width={22}
              height={22}
            />
            <Copy style={ui.flexHeading} value={"समिती कार्यकक्ष"} heading />
          </View>
          <Action style={ui.centered} link={0} to="P01">
            <Copy style={ui.s51} value={"बाहेर पडा"} />
          </Action>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.compactStack}>
            <Copy style={ui.caption} value={"नेमून दिलेले विहार (फक्त अधिकृत)"} />
            <View style={ui.s205}>
              <Copy style={ui.s503} value={"दीक्षाभूमी स्मारक समिती"} />
              <Copy style={ui.s504} value={"त्रिरत्न विहार (इंदोरा)"} />
            </View>
          </View>
          <View style={ui.s505}>
            <Glyph name="block" size={16} color={colors.dangerText} />
            <View style={ui.compactText}>
              <Copy style={ui.s428} value={"खाते स्थिती तपासणी"} />
              <Copy
                style={ui.s429}
                value={
                  "खाते गोठवलेले असल्यास आधी उघडलेल्या टॅबवरूनही कोणतीही सूचना प्रसिद्ध करता येत नाही."
                }
              />
            </View>
          </View>
          <View style={ui.section}>
            <View style={ui.s291}>
              <Copy style={ui.s132} value={"सभागृह पडताळणी विनंत्या"} heading />
              <Copy style={ui.s242} value={"१ प्रलंबित"} />
            </View>
            <Action style={ui.s47} link={1} to="M03">
              <View style={ui.compactText}>
                <Copy style={ui.s506} value={"खाजगी सभागृह विनंती"} />
                <Copy style={ui.title} value={"स्मृती सभा — २४ जानेवारी २०२७"} />
                <Copy
                  style={ui.body}
                  value={"त्रिरत्न बुद्ध विहार, इंदोरा • सायं. ५:०० (IST)"}
                />
              </View>
              <Glyph name="chevron-right" size={18} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.section}>
            <View style={ui.s291}>
              <Copy style={ui.s132} value={"सार्वजनिक सूचना मसुदे"} heading />
              <Action style={ui.centered} link={2} to="M04">
                <Copy style={ui.s51} value={"नवीन मसुदा"} />
              </Action>
            </View>
            <Action style={ui.s47} link={3} to="M04">
              <View style={ui.compactText}>
                <Copy
                  style={ui.s51}
                  value={"१७ जानेवारी २०२७ • सकाळी १०:०० (IST)"}
                />
                <Copy style={ui.title} value={"धम्मदेसना (मसुदा)"} />
                <Copy
                  style={ui.body}
                  value={"दीक्षाभूमी, नागपूर • प्रकाशनापूर्वी तपासणी बाकी"}
                />
              </View>
              <Glyph name="chevron-right" size={18} color={colors.mutedText} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
