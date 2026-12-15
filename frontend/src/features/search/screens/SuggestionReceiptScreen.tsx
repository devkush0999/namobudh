import { colors } from "../../../theme";
import { View } from "react-native";
import { ui } from "../../../styles";
import { Screen, Copy, Action, Glyph } from "../../../components";
export default function SuggestionReceiptScreen() {
  return (
    <Screen
      footer={
        <View style={ui.footer}>
          <Action style={ui.primaryButton} link={1} to="S01">
            <Copy style={ui.flexOnPrimary} value={"शोध निकालाकडे परत जा"} />
          </Action>
        </View>
      }
    >
      <View style={ui.page}>
        <View style={ui.s197}>
          <Action
            style={ui.s89}
            link={0}
            to="S01"
            label={"शोध निकालाकडे परत जा"}
          >
            <Glyph name="arrow-back" size={18} color={colors.text} />
          </Action>
          <Copy style={ui.s132} value={"सूचना पावती"} />
          <View style={ui.s408} />
        </View>
        <View style={ui.spaciousPage}>
          <View style={ui.s410}>
            <View style={ui.s574}>
              <Glyph
                name="pending-actions"
                size={20}
                color={colors.accentText}
              />
            </View>
            <Copy
              style={ui.heroTitle}
              value={"विहार सूचना प्राप्त झाली"}
              heading
            />
            <Copy
              style={ui.bodyLarge}
              value={
                "तुम्ही सुचवलेले ठिकाण पडताळणीसाठी पाठवले आहे. तपासणी पूर्ण झाल्यावरच ते यादीत दिसेल."
              }
            />
          </View>
          <View style={ui.card}>
            <View style={ui.compactRowLabel}>
              <Copy style={ui.s247} value={"विहाराचे नाव"} />
              <Copy style={ui.s121} value={"सुगत बुद्ध विहार"} />
            </View>
            <View style={ui.s323}>
              <Copy style={ui.s247} value={"परिसर"} />
              <Copy style={ui.s407} value={"कळमना, नागपूर"} />
            </View>
            <View style={ui.s323}>
              <Copy style={ui.s247} value={"संदर्भ क्रमांक"} />
              <Copy style={ui.s121} value={"क्र. ७३१४"} />
            </View>
            <View style={ui.s323}>
              <Copy style={ui.s247} value={"स्थिती"} />
              <View style={ui.s233}>
                <Glyph
                  name="hourglass-top"
                  size={14}
                  color={colors.accentText}
                />
                <Copy style={ui.s294} value={"तपासणी प्रलंबित"} />
              </View>
            </View>
          </View>
          <Copy
            style={ui.body}
            value={
              "हा विहार अद्याप प्रमाणित नाही. नेटवर्क अडचण आल्यासही हा संदर्भ क्रमांक कायम राहतो."
            }
          />
        </View>
      </View>
    </Screen>
  );
}
