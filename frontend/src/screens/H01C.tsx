import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { ui } from "../styles";
import {
  Screen,
  Copy,
  Photo,
  Action,
  Glyph,
  Field,
  Shade,
} from "../components";
export default function H01C() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s197}>
          <View style={ui.s122}>
            <SvgXml
              xml={
                '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"  aria-hidden="true">\n          <circle cx="12" cy="12" r="8.5" stroke="#E9A834" stroke-width="1.5"></circle>\n          <circle cx="12" cy="12" r="2.2" stroke="#E9A834" stroke-width="1.4"></circle>\n          <path d="M12 1.5V3.5M12 20.5V22.5M1.5 12H3.5M20.5 12H22.5M4.58 4.58L6 6M18 18L19.42 19.42M19.42 4.58L18 6M6 18L4.58 19.42" stroke="#E9A834" stroke-width="1.4" stroke-linecap="round"></path>\n          <path d="M12 3.5V9.8M12 14.2V20.5M3.5 12H9.8M14.2 12H20.5M6 6L10.45 10.45M13.55 13.55L18 18M18 6L13.55 10.45M10.45 13.55L6 18" stroke="#E9A834" stroke-width="1.2"></path>\n        </svg>'
              }
              width={24}
              height={24}
            />
            <Copy style={ui.s263} value={"Namo Budha"} />
          </View>
          <View style={ui.s122}>
            <Action style={ui.s441} link={0} to="L01" label={"शहर निवडा"}>
              <Glyph name="location-on" size={14} color="#123854" />
              <Copy style={ui.s440} value={"नागपूर"} />
              <Glyph name="expand-more" size={14} color="#496176" />
            </Action>
            <Action style={ui.s89} link={1} to="N01" label={"सूचना"}>
              <Glyph name="notifications" size={18} color="#142D40" />
              <View style={ui.s442} />
            </Action>
          </View>
        </View>
        <View style={ui.s187}>
          <View style={ui.s70}>
            <Glyph name="search" size={18} color="#496176" />
            <Field index={0} style={ui.s69} />
            <Action style={ui.s181} link={2} to="S01">
              <Copy style={ui.s59} value={"शोधा"} />
            </Action>
          </View>
          <View style={ui.s170}>
            <View style={ui.s93}>
              <Action style={ui.s122} link={3} to="VG01">
                <View style={ui.s457}>
                  <Glyph name="cottage" size={16} color="#432C00" />
                </View>
                <View style={ui.shrink}>
                  <Copy style={ui.s66} value={"माझं गाव"} />
                  <Copy style={ui.titleSmall} value={"सोनगाव · नागपूर"} />
                </View>
              </Action>
              <Action style={ui.s181} link={4} to="VG02">
                <Copy style={ui.s78} value={"बदला"} />
              </Action>
            </View>
            <View style={ui.stack}>
              <View style={ui.row}>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s459} link={5} to="VE01">
                    <Glyph name="event" size={14} color="#0B334F" />
                    <Copy style={ui.s458} value={"कार्यक्रम"} />
                  </Action>
                </View>
                <View style={{ flex: 1 }}>
                  <Action style={ui.s460} link={6} to="VB01">
                    <Glyph name="storefront" size={14} color="#142D40" />
                    <Copy style={ui.s440} value={"व्यवसाय व सेवा"} />
                  </Action>
                </View>
              </View>
            </View>
          </View>
          <View>
            <Action style={ui.s220} link={7} to="E01">
              <Photo
                index={10}
                label={"सुवर्ण संध्याकाळी पांढऱ्या घुमटाची दीक्षाभूमी स्तूप"}
                style={ui.s54}
              />
              <Shade />
              <View style={ui.s461}>
                <View style={ui.s409}>
                  <Glyph name="schedule" size={12} color="#432C00" />
                  <Copy style={ui.s232} value={"वेळ बदलली: १० ऐवजी ९ वा."} />
                </View>
              </View>
              <View style={ui.s463}>
                <View style={ui.s36}>
                  <Glyph name="verified" size={12} color="#E9A834" />
                  <Copy style={ui.s117} value={"दीक्षाभूमी • मुख्य स्तूप परिसर"} />
                </View>
                <Copy style={ui.s462} value={"धम्मदेसना"} heading />
                <Copy
                  style={ui.s452}
                  value={"पुढील रविवार, १७ जानेवारी २०२७ • सकाळी ९:०० वा."}
                />
              </View>
            </Action>
          </View>
          <View>
            <Action style={ui.s456} link={8} to="B01">
              <View style={ui.s464}>
                <Photo index={1} label={"डॉ. बाबासाहेब आंबेडकर"} style={ui.s347} />
              </View>
              <View style={ui.s137}>
                <Copy style={ui.s465} value={"डॉ. बाबासाहेब आंबेडकर"} heading />
                <Copy style={ui.s338} value={"जीवन, लेखन आणि धम्म"} />
              </View>
              <View style={ui.s466}>
                <Glyph name="arrow-forward" size={16} color="#E9A834" />
              </View>
            </Action>
          </View>
          <View style={ui.stack}>
            <View style={ui.s467}>
              <Copy style={ui.s104} value={"आगामी कार्यक्रम"} heading />
              <Action style={ui.centered} link={9} to="C01">
                <Copy style={ui.s51} value={"सर्व पहा"} />
              </Action>
            </View>
            <View style={ui.s138}>
              <Action style={ui.s225} link={10} to="E01">
                <View style={ui.s468}>
                  <Photo index={4} label={"धम्मदेसना सभागृह"} style={ui.s347} />
                </View>
                <View style={ui.s137}>
                  <Copy style={ui.s78} value={"१७ जाने • सकाळी ९:००"} />
                  <Copy
                    style={ui.titleSmall}
                    value={"धम्मदेसना आणि सामूहिक वंदना"}
                  />
                  <Copy style={ui.body} value={"दीक्षाभूमी, नागपूर"} />
                </View>
              </Action>
              <Glyph name="bookmark" size={18} color="#123854" />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
}
