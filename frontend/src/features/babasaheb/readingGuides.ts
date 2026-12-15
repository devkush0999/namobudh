import type { AppModel } from "../../model";
export const guides = [
  {
    name: "The Buddha and His Dhamma",
    url: "https://www.mea.gov.in/Images/CPV/Volume11.pdf#page=325",
  },
  {
    name: "Annihilation of Caste",
    url: "https://meacms.mea.gov.in/Images/attach/amb/Volume_01.pdf#page=99",
  },
  {
    name: "Constituent Assembly Speeches",
    url: "https://www.mea.gov.in/Images/attach/amb/Volume_13.pdf#page=1234",
  },
];
export function guideText(m: AppModel, s: string) {
  const { v, t, tr } = m;
  const i = Number(v.guideIndex || 0);
  if (!i) return tr(s);
  const caste = i === 1;
  if (s.startsWith("The Buddha")) return tr(guides[i].name);
  if (s.startsWith("खंड ११"))
    return caste
      ? t("Vol. 1 · p. 67", "खंड १ · पृष्ठ ६७")
      : t("Vol. 13 · p. 1206", "खंड १३ · पृष्ठ १२०६");
  if (s.startsWith("जन्मापेक्षा"))
    return caste
      ? t("Who gets to choose their work?", "व्यवसाय निवडण्याचा अधिकार कोणाला?")
      : t("What keeps democracy alive?", "लोकशाही कशी टिकते?");
  if (s.startsWith("या भागात"))
    return caste
      ? t(
          "Consider a student whose family has practised one trade for generations. What changes when the student can freely choose a different path?",
          "पिढ्यानपिढ्या एकच व्यवसाय करणाऱ्या घरातील विद्यार्थ्याला वेगळा मार्ग निवडण्याचे स्वातंत्र्य मिळाले तर काय बदलेल?",
        )
      : t(
          "Think about a local meeting. A vote counts each voice equally. Who gets to speak before the vote?",
          "ग्रामसभेचा विचार करा. मतदानात प्रत्येक मत समान असते. मतदानाआधी बोलण्याची संधी कोणाला मिळते?",
        );
  if (s.startsWith("समान संधी"))
    return caste
      ? t(
          "As you read, look for the distinction between sharing work and separating people by birth.",
          "कामाची विभागणी आणि जन्मावरून माणसांची विभागणी यातील फरक वाचताना शोधा.",
        )
      : t(
          "Read the speech with liberty, equality and fraternity in mind. Where do these values support one another?",
          "स्वातंत्र्य, समता आणि बंधुता यांचा विचार करून भाषण वाचा. ही मूल्ये एकमेकांना कशी पूरक आहेत?",
        );
  if (s.startsWith("आपल्या दैनंदिन"))
    return caste
      ? t(
          "How could a school widen career choices?",
          "शाळा व्यवसायाचे पर्याय कसे वाढवू शकते?",
        )
      : t(
          "How could a village meeting include more voices?",
          "ग्रामसभेत अधिक लोकांना कसे सहभागी करता येईल?",
        );
  if (s.startsWith("स्रोत:"))
    return t("Source · Ministry of External Affairs", "स्रोत · परराष्ट्र मंत्रालय");
  return tr(s);
}
