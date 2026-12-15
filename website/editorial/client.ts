import { setupReport } from "./search-report";
setupReport();
export {};
const el = (id: string) => document.getElementById(id)!;
const field = (id: string) => el(id) as HTMLInputElement;
const button = (id: string) => el(id) as HTMLButtonElement;
const fields = ["question", "keywords", "slug", "feature", "notes", "source"];
const msg = (s: string) => (el("status").textContent = s);
const getInput = () =>
  Object.fromEntries(fields.map((k) => [k, field(k).value]));
const snapshot = () =>
  JSON.stringify({ input: getInput(), article: field("json").value });
let reviewed = "";
function reset() {
  reviewed = "";
  el("preview").replaceChildren();
  el("confirm").hidden = true;
  field("approved").checked = false;
  button("publish").disabled = true;
  el("manual").hidden = true;
  msg("");
}
type Article = {
  title: string;
  intro: string;
  description: string;
  sections: { heading: string; text: string }[];
};
type Plan = [string, string, string, string];
async function request<T>(action: string): Promise<T> {
  const res = await fetch("/admin/", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Namo": "editor" },
    body: JSON.stringify({
      action,
      ...JSON.parse(snapshot()),
      approved: field("approved").checked,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error);
  return data;
}
function on(id: string, fn: () => Promise<void>) {
  button(id).onclick = async () => {
    try {
      button(id).disabled = true;
      await fn();
    } catch (e) {
      msg((e as Error).message);
    } finally {
      button(id).disabled = id === "publish" && !field("approved").checked;
    }
  };
}
function add(parent: HTMLElement, tag: string, value: string) {
  const child = document.createElement(tag);
  child.textContent = value;
  parent.append(child);
  return child;
}
for (const k of [...fields, "json"]) field(k).oninput = reset;
function loadDraft(input: Record<string, string>, article = "") {
  reset();
  for (const k of fields) field(k).value = input[k] || "";
  field("json").value = article;
}
const prefix = "namo.editor.";
function saved() {
  const root = el("saved");
  root.replaceChildren();
  for (const key of Object.keys(localStorage).filter((s) =>
    s.startsWith(prefix),
  )) {
    add(root, "button", key.slice(prefix.length)).onclick = () => {
      const d = JSON.parse(localStorage.getItem(key)!);
      if (
        field("json").value &&
        !confirm("Replace the current editor contents?")
      )
        return;
      loadDraft(d.input, d.article);
      field("idea").value = "";
    };
  }
}
on("save", async () => {
  const slug = field("slug").value;
  if (!/^[a-z0-9-]{1,80}$/.test(slug))
    throw Error("Enter a valid slug before saving.");
  localStorage.setItem(prefix + slug, snapshot());
  saved();
  msg("Draft saved on this browser.");
});
on("prompt", async () => {
  const { text } = await request<{ text: string }>("prompt");
  field("instructions").value = text;
  el("manual").hidden = false;
});
on("copy", async () => {
  field("instructions").select();
  await navigator.clipboard.writeText(field("instructions").value);
  msg(
    "Prompt copied. Paste into Claude, then paste the JSON response into the draft field.",
  );
});
on("generate", async () => {
  if (
    !confirm(
      "Send this brief to the Claude API? This uses API credits and replaces the current draft.",
    )
  )
    return;
  const before = snapshot();
  msg("Drafting with Claude…");
  const { text } = await request<{ text: string }>("generate");
  if (before !== snapshot())
    throw Error(
      "The brief changed during generation. The edited draft was kept.",
    );
  reset();
  field("json").value = text;
  msg("Draft returned. Preview both versions.");
});
on("review", async () => {
  reset();
  const before = snapshot();
  const pair = await request<Record<string, Article>>("preview");
  if (before !== snapshot()) return;
  for (const lang of ["en", "mr"]) {
    const c = pair[lang],
      root = add(el("preview"), "div", "");
    root.lang = lang;
    add(root, "small", lang === "en" ? "English" : "मराठी");
    add(root, "h2", c.title);
    add(root, "p", c.description);
    add(root, "p", c.intro);
    for (const s of c.sections) {
      add(root, "h3", s.heading);
      add(root, "p", s.text);
    }
  }
  reviewed = before;
  el("confirm").hidden = false;
  el("preview").scrollIntoView();
});
field("approved").onchange = () =>
  (button("publish").disabled = !field("approved").checked);
on("publish", async () => {
  if (snapshot() !== reviewed || !field("approved").checked)
    throw Error("Refresh the preview before publishing.");
  const { link } = await request<{ link: string }>("publish");
  reset();
  msg("Added both languages to the local website. ");
  const a = add(el("status"), "a", "View article →") as HTMLAnchorElement;
  a.href = link;
});
async function init() {
  const { ideas, published, api } = await request<{
    ideas: Plan[];
    published: string[];
    api: boolean;
  }>("init");
  el("api").textContent = api
    ? "Claude API configured. Each draft uses API credits."
    : "Manual mode. Prepare a prompt and paste Claude’s response. API generation needs a server key and model.";
  button("generate").disabled = !api;
  el("count").textContent =
    published.length +
    " article pairs in source · Suggested topics, without measured search volumes";
  ideas.forEach(([, slug, question], i) => {
    const opt = new Option(question, String(i));
    opt.disabled = published.includes(slug);
    el("idea").append(opt);
  });
  field("idea").onchange = () => {
    if (
      (field("json").value || field("notes").value) &&
      !confirm(
        "Replace the current brief and draft? Save locally first to keep them.",
      )
    )
      return;
    const [feature, slug, question, keywords] =
      ideas[Number(field("idea").value)] || [];
    loadDraft(
      field("idea").value
        ? { feature, slug, question, keywords }
        : { feature: "chanting" },
    );
  };
  saved();
}
init().catch((e) => msg(e.message));

const keywords = [
  [
    "events",
    /event|gather|jayanti|calendar|invitation|कार्यक्रम|जयंती|मेळावा|निमंत्रण/iu,
  ],
  [
    "services",
    /business|shop|service|tailor|listing|profession|व्यवसाय|दुकान|सेवा|रोजगार/iu,
  ],
  ["chanting", /ja+a?p|chant|vandana|mantra|mala|counter|जप|वंदना|मंत्र|माळ/iu],
  [
    "library",
    /ambedkar|bhim|babasaheb|book|library|reading|आंबेडकर|अंबेडकर|भीम|बाबासाहेब|पुस्तक|ग्रंथ|वाचन/iu,
  ],
  ["education", /teach|quiz|learn|study|lesson|dhamma|धम्म|शिक्षण|अभ्यास|प्रश्न/iu],
] as const;
on("group", async () => {
  const root = el("buckets");
  root.replaceChildren();
  const terms = [
    ...new Set(
      field("terms")
        .value.normalize("NFC")
        .toLowerCase()
        .split(/[,;\n]/)
        .map((k) => k.trim().replace(/\s+/g, " "))
        .filter(Boolean),
    ),
  ];
  const groups = new Map<string, string[]>();
  for (const term of terms) {
    const key = keywords.find(([, re]) => re.test(term))?.[0] || "unsorted";
    groups.set(key, [...(groups.get(key) || []), term]);
  }
  for (const [key, list] of groups) {
    const group = add(root, "div", "");
    add(group, "h3", key + " · " + list.length);
    for (const term of list) {
      const box = document.createElement("input");
      box.type = "checkbox";
      box.value = term;
      const label = add(group, "label", "");
      label.append(box, term, "  ");
    }
    const control = add(group, "p", "");
    add(control, "button", "Use selected terms").onclick = () => {
      const selected = Array.from(
        group.querySelectorAll("input:checked"),
        (e) => (e as HTMLInputElement).value,
      );
      if (!selected.length || selected.length > 30) {
        msg("Choose between 1 and 30 related searches.");
        return;
      }
      if (
        field("json").value &&
        !confirm("Start a fresh brief and replace the current draft?")
      )
        return;
      loadDraft({
        keywords: selected.join(", "),
        feature: key === "unsorted" ? "chanting" : key,
      });
      field("idea").value = "";
      field("question").focus();
    };
  }
});
