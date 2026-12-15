import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import {
  Screen,
  Copy,
  Action,
  Glyph,
  Field,
  Choice,
} from "../../../components";
export default function ScholarshipGuideScreen() {
  return (
    <Screen tabs>
      <View style={ui.page}>
        <View style={ui.s119}>
          <View style={ui.headerGroup}>
            <Action style={ui.iconButton} link={0} to="ED01" label={"मागे जा"}>
              <Glyph name="arrow-back" size={16} color={colors.text} />
            </Action>
            <View style={ui.shrink}>
              <Copy style={ui.heading} value={"शिष्यवृत्ती मार्गदर्शक"} heading />
              <Copy style={ui.body} value={"महाराष्ट्र महाडीबीटी (MahaDBT)"} />
            </View>
          </View>
          <Action style={ui.iconButton} index={0} label={"मार्गदर्शक जतन करा"}>
            <Glyph name="bookmark-border" size={16} color={colors.primary} />
          </Action>
        </View>
        <View style={ui.content}>
          <View style={ui.s378}>
            <View style={ui.s93}>
              <Copy style={ui.s376} value={"अधिकृत पोर्टलवरच खात्री करा"} />
              <Copy style={ui.s377} value={"तपासणी: १४ डिसें २०२६"} />
            </View>
            <Copy
              style={ui.s173}
              value={
                "पात्रता, शिष्यवृत्ती रक्कम आणि अंतिम मुदत यासंबंधीची अचूक माहिती केवळ अधिकृत महाडीबीटी पोर्टलवरच तपासा. येथे कोणतीही कागदपत्रे अपलोड करू नका."
              }
            />
          </View>
          <View style={ui.stack}>
            <View style={ui.s133}>
              <Copy style={ui.s132} value={"खाजगी तयारी यादी"} heading />
              <Copy style={ui.s67} value={"फक्त तुमच्या डिव्हाइसवर"} />
            </View>
            <View style={ui.s103}>
              <Choice style={ui.s381} index={0}>
                <Field index={0} style={ui.s379} />
                <Copy
                  style={ui.s380}
                  value={"अधिकृत पोर्टलवर योजनेची पात्रता वाचली"}
                />
              </Choice>
              <Choice style={ui.s381} index={1}>
                <Field index={1} style={ui.s379} />
                <Copy style={ui.s380} value={"आधार आणि बँक खाते जोडणी तपासली"} />
              </Choice>
              <Choice style={ui.s381} index={2}>
                <Field index={2} style={ui.s379} />
                <Copy
                  style={ui.s380}
                  value={"महाविद्यालय बोनाफाईड व कागदपत्रे जवळ ठेवली"}
                />
              </Choice>
              <Choice style={ui.s381} index={3}>
                <Field index={3} style={ui.s379} />
                <Copy
                  style={ui.s380}
                  value={"अंतिम अर्जाची तारीख पोर्टलवर तपासली"}
                />
              </Choice>
            </View>
          </View>
          <View style={ui.compactStack}>
            <Action
              style={ui.primaryButton}
              link={1}
              to="https://mahadbt.maharashtra.gov.in"
            >
              <Glyph name="open-in-new" size={16} color={colors.white} />
              <Copy
                style={ui.flexOnPrimary}
                value={"अधिकृत MahaDBT पोर्टल उघडा"}
              />
            </Action>
            <Copy
              style={ui.s171}
              value={"बाह्य महाराष्ट्र शासन संकेतस्थळ • mahadbt.maharashtra.gov.in"}
            />
          </View>
        </View>
      </View>
    </Screen>
  );
}
