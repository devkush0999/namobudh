import type { Lang } from "./site";
export const tools = [
  "naam-jaap",
  "reading-notes",
  "event-invitation",
] as const;
export type Tool = (typeof tools)[number];
export const toolInfo = (lang: Lang) => {
  const t = (en: string, mr: string) => (lang === "mr" ? mr : en);
  return {
    "naam-jaap": {
      title: t("Naam Jaap counter", "नामजप मोजणी"),
      feature: "chanting",
      image: "lotus",
      desc: t(
        "Choose 27, 54 or 108 chants. Tap once after each repetition and resume on this browser.",
        "२७, ५४ किंवा १०८ जप निवडा. प्रत्येक जपानंतर एकदा स्पर्श करा आणि याच ब्राउझरमध्ये पुन्हा सुरू करा.",
      ),
    },
    "reading-notes": {
      title: t("Babasaheb reading notes", "बाबासाहेबांचे साहित्य वाचन नोंदी"),
      feature: "library",
      image: "photo1",
      desc: t(
        "Turn a page of Dr Ambedkar’s writing into a discussion sheet for your study circle.",
        "डॉ. आंबेडकरांच्या लेखनातील एका पानावरून अभ्यास गटासाठी चर्चेची नोंद तयार करा.",
      ),
    },
    "event-invitation": {
      title: t("Village event invitation", "गावातील कार्यक्रमाचे निमंत्रण"),
      feature: "events",
      image: "photo2",
      desc: t(
        "Create a clear invitation in English or Marathi with the time, venue and directions. Share it on WhatsApp.",
        "वेळ, ठिकाण आणि मार्गासह इंग्रजी किंवा मराठीत निमंत्रण तयार करा आणि व्हॉट्सअ‍ॅपवर पाठवा.",
      ),
    },
  } as const;
};
