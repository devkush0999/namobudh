import translations from "./translations.json";
import titles from "./titles.json";
export type Route = keyof typeof titles;
export type State = {
  language: "mr" | "en";
  values: Record<string, string>;
  history: {
    date: number;
    practice: number;
    count: number;
    goal: number;
    seconds: number;
  }[];
};
declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (value: string) => void };
    initial?: State;
  }
}
const key = "namo.v1";
function read(): State {
  try {
    const cached =
      window.initial ?? JSON.parse(localStorage.getItem(key) || "null");
    if (cached?.values && Array.isArray(cached.history)) return cached;
  } catch {}
  return { language: "mr", values: {}, history: [] };
}
export const state = read(),
  v = state.values;
export function save() {
  if (window.ReactNativeWebView)
    window.ReactNativeWebView.postMessage(JSON.stringify({ state }));
  else
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      toast(t("Storage unavailable", "संचय उपलब्ध नाही"));
    }
}
export const app = document.querySelector<HTMLElement>("#app")!,
  panel = document.querySelector<HTMLDialogElement>("#panel")!;
export const all = <E extends HTMLElement = HTMLElement>(s: string) =>
  Array.from(app.querySelectorAll<E>(s));
export const q = <E extends HTMLElement = HTMLElement>(s: string) =>
  app.querySelector<E>(s)!;
export const field = (id: string) => q<HTMLInputElement>("#" + id);
export const link = (i: number) =>
  q<HTMLAnchorElement>('[data-link="' + i + '"]');
export const btn = (i: number) =>
  q<HTMLButtonElement>('[data-action="' + i + '"]');
export const t = (en: string, mr: string) =>
  state.language === "en" ? en : mr;
export const latin = (s: string) =>
  s.replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 2406));
export const digits = (s: string | number) =>
  t(
    latin(String(s)),
    String(s).replace(/\d/g, (c) => String.fromCharCode(2406 + Number(c))),
  );
export const title = (id: Route) => {
  const x = titles[id];
  return t(x.match(/\(([^()]*)\)$/)?.[1] || x, x.replace(/\s*\([^()]*\)$/, ""));
};
export function localize() {
  const dict: Record<string, string> = translations;
  const translate = (s: string) => {
    const src = s.trim().replace(/\s+/g, " ");
    if (!src) return s;
    const marathi = /[ऀ-ॣ]/.test(src);
    const value =
      marathi === (state.language === "en") && Object.hasOwn(dict, src)
        ? dict[src]
        : src;
    return s.replace(s.trim(), () =>
      state.language === "en" ? latin(value) : value.replaceAll("अॅ", "ॲ"),
    );
  };
  const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (!n.parentElement?.closest("style,svg,.material-symbols-outlined"))
      n.nodeValue = translate(n.nodeValue || "");
  }
  for (const el of all(
    "[placeholder],[alt],[title],[aria-label],input[value]",
  )) {
    for (const a of ["placeholder", "alt", "title", "aria-label", "value"]) {
      const x = el.getAttribute(a);
      if (
        x &&
        (a !== "value" ||
          el.matches("input[type=text],input[type=search],input:not([type])"))
      )
        el.setAttribute(a, translate(x));
    }
  }
}
export function node<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text: string,
  cls = "",
) {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  return el;
}
export function extra(
  id: Route,
  parent = q("main") || q("header"),
  name = title(id),
) {
  const a = node("a", name, "extra");
  a.href = "#" + id;
  parent.append(a);
  return a;
}
export function note(text: string, parent = q("main") || q("section") || app) {
  const info = node("div", text, "note");
  parent.prepend(info);
  return info;
}
export function choose(buttons: HTMLElement[], index: number) {
  buttons.forEach((b, i) => {
    b.classList.toggle("chosen", i === index);
    b.classList.toggle("unselected", i !== index);
    b.setAttribute(
      b.matches("[role=radio]") ? "aria-checked" : "aria-pressed",
      String(i === index),
    );
  });
}
let timer: number;
export function toast(text = t("Saved on this device", "या डिव्हाइसवर जतन केले")) {
  const box = document.querySelector<HTMLElement>("#toast")!;
  box.textContent = text;
  box.hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => (box.hidden = true), 2300);
}
export const go = (id: Route) => {
  location.hash = id;
};
export function show(heading: string) {
  const close = node("button", t("Close", "बंद करा") + " ×");
  close.onclick = () => panel.close();
  panel.replaceChildren(close, node("h2", heading, "font-title-lg"));
  panel.showModal();
}
export function directory() {
  show(t("Screen preview", "स्क्रीन पूर्वदृश्य"));
  const search = node("input", "");
  search.placeholder = t("Find a screen", "स्क्रीन शोधा");
  panel.append(search);
  for (const id of Object.keys(titles) as Route[]) {
    const a = extra(id, panel, id + " · " + title(id));
    a.onclick = () => panel.close();
  }
  search.oninput = () =>
    panel
      .querySelectorAll("a")
      .forEach(
        (a) =>
          (a.hidden = !a.textContent
            ?.toLowerCase()
            .includes(search.value.toLowerCase())),
      );
  search.focus();
}
export function share(id: Route, copy = false) {
  const url =
    location.protocol.startsWith("http") && !window.ReactNativeWebView
      ? location.href.split("#")[0] + "#" + id
      : "Namo Budha · " + title(id) + " (#" + id + ")";
  if (!copy && window.ReactNativeWebView)
    return window.ReactNativeWebView.postMessage(
      JSON.stringify({ share: url }),
    );
  if (!copy && navigator.share)
    return void navigator.share({ text: url }).catch(() => {});
  const fallback = () => {
    show(t("Share preview", "पूर्वदृश्य शेअर करा"));
    const input = node("input", "");
    input.value = url;
    input.readOnly = true;
    panel.append(input);
    input.select();
  };
  if (navigator.clipboard)
    navigator.clipboard
      .writeText(url)
      .then(() => toast(t("Copied", "कॉपी केले")), fallback);
  else fallback();
}
export function toggle(
  key: string,
  b: HTMLElement,
  yes: string,
  no = b.innerText,
) {
  const update = () => {
    b.textContent = v[key] === "1" ? yes : no;
    b.setAttribute("aria-pressed", String(v[key] === "1"));
  };
  b.onclick = () => {
    v[key] = v[key] === "1" ? "0" : "1";
    save();
    update();
  };
  update();
}
export function switchControl(b: HTMLElement, key: string) {
  const update = () =>
    b.setAttribute(
      "aria-checked",
      v[key] ?? b.getAttribute("aria-checked") ?? "false",
    );
  update();
  b.onclick = () => {
    v[key] = String(b.getAttribute("aria-checked") !== "true");
    update();
    save();
  };
}
export function changeLanguage() {
  state.language = state.language === "mr" ? "en" : "mr";
  save();
  window.dispatchEvent(new Event("hashchange"));
}
export { titles };
