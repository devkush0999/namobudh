import { tools, toolInfo } from "./tools";
import { getCollection, type CollectionEntry } from "astro:content";
export type Post = CollectionEntry<"posts">;
export const languages = ["en", "mr"] as const;
export type Lang = (typeof languages)[number];
export const sections = [
  "",
  "teachings",
  "babasaheb",
  "community",
  "blog",
  "tools",
  "about",
  "privacy",
  ...tools,
  "app",
  "get-involved",
] as const;
export type Section = (typeof sections)[number];
export function translate(lang: Lang) {
  const t = (a: string, b: string) => (lang === "mr" ? b : a);
  const labels = {
    "": t("Home", "मुख्यपृष्ठ"),
    teachings: t("Teachings", "धम्म"),
    babasaheb: t("Babasaheb", "बाबासाहेब"),
    community: t("Community", "समुदाय"),
    blog: t("Blog", "ब्लॉग"),
    tools: t("Tools", "साधने"),
    about: t("About", "आमच्याविषयी"),
    privacy: t("Privacy", "गोपनीयता"),
    "naam-jaap": toolInfo(lang)["naam-jaap"].title,
    "reading-notes": toolInfo(lang)["reading-notes"].title,
    "event-invitation": toolInfo(lang)["event-invitation"].title,
    app: t("Mobile app", "मोबाइल अ‍ॅप"),
    "get-involved": t("Get involved", "सहभागी व्हा"),
  };
  const link = (path = "") =>
    (lang === "mr" ? "/mr/" : "/") + (path ? path + "/" : "");
  const date = (d: Date) =>
    d.toLocaleDateString(lang === "en" ? "en-IN" : "mr-IN", {
      dateStyle: "medium",
      timeZone: "Asia/Kolkata",
    });
  return { t, labels, link, date };
}
export const slug = (p: Post) => "blog/" + p.id.split("/")[1];
export async function published() {
  const posts = (
    await getCollection(
      "posts",
      ({ data }) => !data.draft && data.date.getTime() <= Date.now(),
    )
  ).sort((a, b) => +b.data.date - +a.data.date);
  const ids = new Set(posts.map((p) => p.id));
  for (const p of posts) {
    if (
      !/^(mr|en)\/[a-z0-9-]+$/.test(p.id) ||
      !languages.every((l) => ids.has(l + "/" + p.id.split("/")[1]))
    )
      throw Error("Expected matching English and Marathi slugs for " + p.id);
  }
  return posts;
}
export function paths(posts: Post[], lang: Lang) {
  return [
    ...sections,
    ...posts.filter((p) => p.id.startsWith(lang + "/")).map(slug),
  ];
}
