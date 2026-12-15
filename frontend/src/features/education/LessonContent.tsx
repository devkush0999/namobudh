import { colors, fontFamily, fontSize, lineHeight } from "../../theme";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useApp } from "../../model";
export function Lesson() {
  const { v, t, go, set } = useApp();
  const precepts = v.study === "3";
  const title = precepts
    ? t("The Five Precepts", "पंचशील")
    : t("What is Dhamma?", "धम्म म्हणजे काय?");
  const paragraphs = precepts
    ? [
        t(
          "Protect life. Treat people and animals with care.",
          "जीवांचे रक्षण करा. माणसे आणि प्राण्यांशी दयाळूपणे वागा.",
        ),
        t(
          "Respect what belongs to others. Take only what is offered.",
          "इतरांच्या वस्तूंचा आदर करा. दिलेलीच वस्तू घ्या.",
        ),
        t(
          "Respect consent and boundaries in relationships.",
          "नात्यांमध्ये संमती आणि मर्यादांचा आदर करा.",
        ),
        t(
          "Speak truthfully. Check a story before sharing it.",
          "सत्य बोला. बातमी पुढे पाठवण्यापूर्वी तिची खात्री करा.",
        ),
        t(
          "Avoid intoxicants that cloud awareness.",
          "जागरूकता कमी करणाऱ्या मादक पदार्थांपासून दूर राहा.",
        ),
      ]
    : [
        t(
          "Dhamma is the Buddha’s teaching and a path of practice. Start by noticing how an action affects you and others.",
          "धम्म म्हणजे बुद्धांची शिकवण आणि आचरणाचा मार्ग. आपल्या कृतीचा स्वतःवर आणि इतरांवर काय परिणाम होतो हे पाहा.",
        ),
        t(
          "When an argument starts, pause. What are you feeling? What does the other person need?",
          "वाद सुरू झाला की थांबा. तुम्हाला काय वाटते? समोरच्या व्यक्तीची गरज काय आहे?",
        ),
        t(
          "Try one small act of kindness today. Reflect on what changed afterwards.",
          "आज एखादी छोटी मदत करा. त्यानंतर काय बदलले याचा विचार करा.",
        ),
      ];
  return (
    <View style={{ padding: 20, gap: 20 }}>
      <Pressable onPress={() => go("ED02")}>
        <Text style={s.text}>← {t("Lessons", "पाठ")}</Text>
      </Pressable>
      <Text
        style={[
          s.text,
          { fontSize: fontSize.px24, fontFamily: fontFamily.bold },
        ]}
      >
        {title}
      </Text>
      <Pressable onPress={() => set({ font: v.font === "2" ? "1" : "2" })}>
        <Text style={s.text}>A / A+</Text>
      </Pressable>
      {paragraphs.map((p, i) => (
        <Text
          key={i}
          style={[
            s.text,
            {
              backgroundColor: colors.white,
              padding: 18,
              borderRadius: 18,
              fontSize: v.font === "2" ? 21 : 16,
            },
          ]}
        >
          {i + 1}. {p}
        </Text>
      ))}
      <Pressable
        style={{
          backgroundColor: colors.primary,
          padding: 16,
          borderRadius: 30,
        }}
        onPress={() => go("ED02", { ["done" + v.study]: "1" })}
      >
        <Text style={[s.text, { color: colors.white, textAlign: "center" }]}>
          {t("Complete lesson", "पाठ पूर्ण करा")}
        </Text>
      </Pressable>
    </View>
  );
}
const s = StyleSheet.create({
  text: {
    fontFamily: fontFamily.medium,
    color: colors.primary,
    fontSize: fontSize.px16,
    lineHeight: lineHeight.px30,
  },
});
