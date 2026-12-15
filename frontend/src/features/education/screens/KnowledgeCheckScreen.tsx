import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph, Slot } from "../../../components";
export default function KnowledgeCheckScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.header}>
          <Action style={ui.iconButton} link={0} to="ED03" label={"मागे जा"}>
            <Glyph name="arrow-back" size={16} color={colors.text} />
          </Action>
          <View style={ui.shrink}>
            <Copy style={ui.heading} value={"सराव प्रश्न"} heading />
            <Copy
              style={ui.body}
              value={"केवळ स्वयं-तपासणीसाठी • कोणतेही गुण नाहीत"}
            />
          </View>
        </View>
        <View style={ui.content}>
          <View style={ui.section}>
            <View style={ui.s256}>
              <Copy style={ui.s78} value={"त्रिशरण पाठ"} />
              <Copy
                style={ui.s45}
                value={"त्रिशरणामध्ये कोणत्या तीन रत्नांचा समावेश होतो?"}
                heading
              />
            </View>
            <View style={ui.stack}>
              <Action style={ui.s364} index={0}>
                <Copy style={ui.s363} value={"अ. अहिंसा, उपवास आणि दान"} />
                <Glyph
                  name="radio-button-unchecked"
                  size={16}
                  color={colors.mutedText}
                />
              </Action>
              <Action style={ui.s367} index={1}>
                <Copy style={ui.s366} value={"ब. बुद्ध, धम्म आणि संघ"} />
                <Glyph name="check-circle" size={16} color={colors.success} />
              </Action>
              <Action style={ui.s364} index={2}>
                <Copy style={ui.s363} value={"क. मंदिर, कर्मकांड आणि पूजा"} />
                <Glyph
                  name="radio-button-unchecked"
                  size={16}
                  color={colors.mutedText}
                />
              </Action>
            </View>
          </View>
          <Slot name="explanation-box">
            <View style={ui.s368}>
              <Glyph name="lightbulb" size={16} color={colors.success} />
              <View style={ui.compactText}>
                <Copy
                  style={ui.titleSmall}
                  value={"योग्य उत्तर: बुद्ध, धम्म आणि संघ"}
                />
                <Copy
                  style={ui.body}
                  value={
                    "त्रिशरण म्हणजे जागृतीचा मार्ग (बुद्ध), नीती व सत्याची शिकवण (धम्म) आणि सद्विचारी समुदाय (संघ) यांचा आदरपूर्वक स्वीकार."
                  }
                  name="explanation-text"
                />
              </View>
            </View>
          </Slot>
          <View style={ui.stack}>
            <View style={ui.row}>
              <View style={{ flex: 1 }}>
                <Action style={ui.s369} index={3}>
                  <Glyph name="refresh" size={14} color={colors.primary} />
                  <Copy style={ui.s207} value={"पुन्हा प्रयत्न"} />
                </Action>
              </View>
              <View style={{ flex: 1 }}>
                <Action style={ui.s370} link={1} to="ED02">
                  <Glyph name="check" size={14} color={colors.white} />
                  <Copy style={ui.flexOnPrimary} value={"पूर्ण करा"} />
                </Action>
              </View>
            </View>
          </View>
          <View style={ui.s227}>
            <View style={ui.headerGroup}>
              <View style={ui.s342}>
                <Glyph name="groups" size={16} color={colors.accentText} />
              </View>
              <View style={ui.shrink}>
                <Copy
                  style={ui.titleSmall}
                  value={"गावातील वाचन मंडळात सहभागी व्हा"}
                />
                <Copy style={ui.body} value={"सोनगाव वाचनालय • २४ जाने २०२७"} />
              </View>
            </View>
            <Action style={ui.s181} link={2} to="VE02">
              <Copy style={ui.s51} value={"पहा"} />
            </Action>
          </View>
        </View>
      </View>
    </Screen>
  );
}
