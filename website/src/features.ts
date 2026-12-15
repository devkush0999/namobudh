import type { Lang, Post } from "./site";
export const features = [
  "chanting",
  "library",
  "education",
  "events",
  "services",
] as const;
export type Feature = (typeof features)[number];
export function destinations(lang: Lang) {
  const t = (a: string, b: string) => (lang === "mr" ? b : a);
  return {
    chanting: {
      screen: "JP01",
      title: t("Naam Jaap", "नामजप"),
      text: t(
        "Choose a chant, set your daily goal and keep count as you practise.",
        "वंदना निवडा, रोजचे ध्येय ठरवा आणि जपाची मोजणी करा.",
      ),
    },
    library: {
      screen: "B03",
      title: t("Babasaheb’s library", "बाबासाहेबांचे ग्रंथ"),
      text: t(
        "Save a reading guide and return to Dr Ambedkar’s writings with your group.",
        "वाचन मार्गदर्शक जतन करा आणि गटासह बाबासाहेबांचे साहित्य वाचा.",
      ),
    },
    education: {
      screen: "ED01",
      title: t("Dhamma lessons", "धम्म शिक्षण"),
      text: t(
        "Explore a short lesson and check what you remember with a quiz.",
        "छोटा धडा वाचा आणि प्रश्नमंजुषेतून उजळणी करा.",
      ),
    },
    events: {
      screen: "VE01",
      title: t("Village events", "गावातील कार्यक्रम"),
      text: t(
        "Explore the village calendar, save a gathering or prepare your own event.",
        "गावातील कार्यक्रम पाहा, जतन करा किंवा स्वतःचा कार्यक्रम तयार करा.",
      ),
    },
    services: {
      screen: "VB01",
      title: t("Local services", "स्थानिक सेवा"),
      text: t(
        "Browse professions and create a listing for the services you offer.",
        "व्यवसाय शोधा आणि तुमच्या सेवेची नोंद करा.",
      ),
    },
  };
}
export function destination(post: Post): Feature {
  return (
    post.data.feature ??
    (
      {
        teachings: "chanting",
        community: "events",
        babasaheb: "library",
      } as const
    )[post.data.topic]
  );
}
