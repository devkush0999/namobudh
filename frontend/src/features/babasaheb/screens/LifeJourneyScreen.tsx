import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function LifeJourneyScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="B01" label={"मागे जा"}>
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"जीवनप्रवास"} heading />
            <Copy style={ui.body} value={"डॉ. बाबासाहेब आंबेडकर (१८९१–१९५६)"} />
          </View>
        </View>
        <View style={ui.contentLarge}>
          <View style={ui.timeline}>
            <View style={ui.s52}>
              <View style={ui.timelineMarker} />
              <Copy style={ui.s51} value={"१४ एप्रिल १८९१"} />
              <Copy style={ui.title} value={"जन्म — महू"} heading />
              <Copy
                style={ui.body}
                value={"भीमराव रामजी आंबेडकर यांचा जन्म मध्य भारतातील महू येथे झाला."}
              />
            </View>
            <View style={ui.s52}>
              <View style={ui.timelineMarker} />
              <Copy style={ui.s51} value={"१९४७"} />
              <Copy
                style={ui.title}
                value={"संविधान मसुदा समितीचे अध्यक्षपद"}
                heading
              />
              <Copy
                style={ui.body}
                value={
                  "स्वतंत्र भारताच्या संविधान सभेच्या मसुदा समितीचे अध्यक्ष म्हणून त्यांनी भारतीय संविधानाची निर्मिती केली."
                }
              />
            </View>
            <View>
              <View
                style={[ui.timelineMarker, { backgroundColor: colors.accent }]}
              />
              <View style={ui.s64}>
                <Photo
                  index={10}
                  label={"दीक्षाभूमी स्तूप, नागपूर"}
                  style={ui.s54}
                />
                <View style={ui.s63}>
                  <Copy style={ui.s56} value={"१४ ऑक्टोबर १९५६ • नागपूर"} />
                  <Copy style={ui.s57} value={"ऐतिहासिक धम्मदीक्षा"} heading />
                  <Copy
                    style={ui.s58}
                    value={
                      "नागपूर येथील दीक्षाभूमीवर डॉ. बाबासाहेब आंबेडकर यांनी लाखो अनुयायांसह बौद्ध धम्माची दीक्षा घेतली."
                    }
                  />
                  <View style={ui.s62}>
                    <Action style={ui.s61} link={1} to="T01">
                      <Copy
                        style={ui.s60}
                        value={"दीक्षाभूमी विहार माहिती पहा"}
                      />
                      <Glyph
                        name="arrow-forward"
                        size={14}
                        color={colors.primary}
                      />
                    </Action>
                  </View>
                </View>
              </View>
            </View>
            <View style={ui.s52}>
              <View style={ui.timelineMarker} />
              <Copy style={ui.s51} value={"६ डिसेंबर १९५६"} />
              <Copy style={ui.title} value={"महापरिनिर्वाण"} heading />
              <Copy
                style={ui.body}
                value={"नवी दिल्ली येथे डॉ. बाबासाहेब आंबेडकर यांचे महापरिनिर्वाण झाले."}
              />
            </View>
          </View>
          <View style={ui.s68}>
            <Glyph name="account-balance" size={16} color={colors.primary} />
            <Copy
              style={ui.s67}
              value={
                "ऐतिहासिक स्रोत: भारताचे परराष्ट्र मंत्रालय (Ministry of External Affairs, India)"
              }
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
