import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Photo, Action, Glyph } from "../../../components";
export default function FollowedViharasScreen() {
  return (
    <Screen>
      <View style={ui.s212}>
        <View style={ui.s200}>
          <View style={ui.s197}>
            <View style={ui.s89}>
              <Glyph name="arrow-back" size={18} color={colors.text} />
            </View>
            <Copy style={ui.s305} value={"विहार माहिती"} />
            <View style={ui.s89}>
              <Glyph name="share" size={18} color={colors.text} />
            </View>
          </View>
          <View style={ui.s306}>
            <View style={ui.s220}>
              <Photo index={8} label={""} style={ui.s54} />
            </View>
            <Copy style={ui.heroTitle} value={"त्रिरत्न बुद्ध विहार"} heading />
          </View>
        </View>
        <View style={ui.s201} />
        <View style={ui.s290}>
          <View style={ui.s202} />
          <View style={ui.s281}>
            <View style={ui.compactText}>
              <Copy
                style={ui.heading}
                value={"अनुसरण थांबवायचे का?"}
                heading
                name="sheet-title"
              />
              <Copy style={ui.body} value={"त्रिरत्न बुद्ध विहार, इंदोरा"} />
            </View>
            <Action style={ui.s280} link={0} to="T01" label={"बंद करा"}>
              <Glyph name="close" size={16} color={colors.mutedText} />
            </Action>
          </View>
          <View style={ui.s101}>
            <View style={ui.s251}>
              <Glyph name="unsubscribe" size={16} color={colors.danger} />
              <Copy
                style={ui.s407}
                value={"या विहाराचा साप्ताहिक सारांश आणि बदल सूचना थांबवल्या जातील."}
              />
            </View>
            <View style={ui.s582}>
              <Glyph
                name="notifications-active"
                size={16}
                color={colors.success}
              />
              <Copy
                style={ui.flexBody}
                value={
                  "तुम्ही वैयक्तिक कार्यक्रमांसाठी लावलेली स्वतंत्र स्मरणपत्रे कायम राहतील."
                }
              />
            </View>
          </View>
          <View style={ui.stack}>
            <Action style={ui.s314} link={1} to="T01">
              <Copy style={ui.s313} value={"अनुसरण थांबवा"} />
            </Action>
            <Action style={ui.s289} link={2} to="T02">
              <Copy style={ui.s207} value={"अनुसरण सुरू ठेवा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
