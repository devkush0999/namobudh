import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
import { useApp } from "../../../model";
import { Lesson } from "../LessonContent";
export default function LessonReaderScreen() {
  const { v } = useApp();
  if (v.study === "1" || v.study === "3")
    return (
      <Screen tabs>
        <Lesson />
      </Screen>
    );
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="ED02" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.s45} value={"त्रिशरण म्हणजे काय?"} heading />
              <Copy style={ui.s66} value={"धम्माची ओळख • पाठ २"} />
            </View>
          </View>
          <Action style={ui.iconButton} index={0} label={"पाठ जतन करा"}>
            <Glyph name="bookmark-border" size={16} color={colors.primary} />
          </Action>
        </View>
        <View style={ui.content}>
          <View style={ui.s153}>
            <View style={ui.s223}>
              <Copy style={ui.s67} value={"अक्षर:"} />
              <Action style={ui.s354} index={1}>
                <Copy style={ui.s353} value={"अ"} />
              </Action>
              <Action style={ui.s356} index={2}>
                <Copy style={ui.s355} value={"अ+"} />
              </Action>
            </View>
            <View style={ui.s223}>
              <Copy style={ui.s67} value={"ओळीतील अंतर:"} />
              <Action style={ui.s222} index={3}>
                <Copy style={ui.s78} value={"मोकळे"} />
              </Action>
            </View>
          </View>
          <View style={ui.s234}>
            <View style={ui.s233}>
              <Glyph name="edit-note" size={12} color={colors.accentText} />
              <Copy style={ui.s232} value={"संपादकीय सारांश"} />
            </View>
            <Copy style={ui.s67} value={"स्रोत: SuttaCentral Khuddakapāṭha 1"} />
          </View>
          <View style={ui.s360}>
            <View style={ui.compactStack}>
              <Copy style={ui.s357} value={"१. बुद्ध (जागृतीचा मार्ग)"} heading />
              <Copy
                style={ui.s358}
                value={
                  "‘बुद्धं सरणं गच्छामि’ म्हणजे मी प्रज्ञा, करुणा आणि सत्याचा शोध घेणाऱ्या बुद्धांच्या मार्गाचा आश्रय घेतो. हा मार्ग अंधश्रद्धेचा नसून विवेकाचा आहे."
                }
                reading
              />
            </View>
            <View style={ui.s359}>
              <Copy style={ui.s357} value={"२. धम्म (नीती आणि शांती)"} heading />
              <Copy
                style={ui.s358}
                value={
                  "‘धम्मं सरणं गच्छामि’ म्हणजे मी समता, मैत्री आणि सदाचाराच्या शिकवणीला स्वीकारतो. दैनंदिन जीवनात योग्य विचार आणि योग्य कृती करणे हाच धम्म आहे."
                }
                reading
              />
            </View>
            <View style={ui.s359}>
              <Copy style={ui.s357} value={"३. संघ (सद्विचारी समुदाय)"} heading />
              <Copy
                style={ui.s358}
                value={
                  "‘संघं सरणं गच्छामि’ म्हणजे मी चांगल्या आचरणाचा अभ्यास करणाऱ्या आणि एकमेकांना साहाय्य करणाऱ्या समाजाशी जोडलेला राहतो."
                }
                reading
              />
            </View>
          </View>
          <Action style={ui.s124} link={1} to="https://suttacentral.net/kp1">
            <View style={ui.s122}>
              <Glyph name="open-in-new" size={16} color={colors.primary} />
              <Copy style={ui.s60} value={"मूळ पाली संदर्भ पहा (SuttaCentral)"} />
            </View>
            <Copy style={ui.s361} value={"बाह्य दुवा"} />
          </Action>
          <Action style={ui.primaryButton} link={2} to="ED04">
            <Glyph name="quiz" size={16} color={colors.white} />
            <Copy style={ui.flexOnPrimary} value={"एक सराव प्रश्न सोडवा"} />
          </Action>
        </View>
      </View>
    </Screen>
  );
}
