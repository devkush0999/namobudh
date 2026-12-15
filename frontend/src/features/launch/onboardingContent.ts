import { photos } from "../../art";
import { colors } from "../../theme";

export const onboardingSlides = [
  {
    id: "practice",
    icon: "self-improvement",
    image: photos[4],
    tint: colors.accentSurface,
    title: ["Make time for Naam Jaap", "नामजपासाठी वेळ काढा"],
    body: [
      "Choose a vandana or a quiet practice. Use the counter to keep track as you go.",
      "वंदना किंवा शांत साधना निवडा. जप करताना मोजणीची नोंद ठेवा.",
    ],
  },
  {
    id: "education",
    icon: "menu-book",
    image: photos[1],
    tint: colors.infoSurface,
    title: ["Learn with Babasaheb", "बाबासाहेबांसोबत शिका"],
    body: [
      "Explore short Dhamma lessons, Babasaheb’s writings and reading guides in your language.",
      "धम्माचे छोटे धडे, बाबासाहेबांचे लेखन आणि वाचन मार्गदर्शक आपल्या भाषेत पाहा.",
    ],
  },
  {
    id: "community",
    icon: "groups",
    image: photos[2],
    tint: colors.successSurface,
    title: ["Connect with your village", "आपल्या गावाशी जोडा"],
    body: [
      "Find local gatherings and reading circles. Join an activity or prepare an event for your village.",
      "स्थानिक कार्यक्रम आणि वाचन गट शोधा. उपक्रमात सहभागी व्हा किंवा गावासाठी कार्यक्रम तयार करा.",
    ],
  },
  {
    id: "services",
    icon: "storefront",
    image: photos[12],
    tint: colors.accentSurface,
    title: ["Find local services", "स्थानिक सेवा शोधा"],
    body: [
      "Discover people who work nearby, or create a listing for the services you offer.",
      "जवळपास सेवा देणारे लोक शोधा किंवा तुम्ही देत असलेल्या सेवेची नोंद करा.",
    ],
  },
] as const;
