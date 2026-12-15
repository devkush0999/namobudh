import { createContext, useContext } from "react";
import titles from "./titles.json";
import words from "./translations.json";
import inputs from "./fields.json";
export { titles };
export type Route = keyof typeof titles;
export type Values = Record<string, string>;
export type Session = {
  date: number;
  mode: number;
  seconds: number;
  count: number;
  goal: number;
};
export interface FieldSpec {
  key: string;
  type: string;
  label: string;
  options: string[];
  placeholder?: string;
  limit?: number;
  group?: string;
  readOnly?: boolean;
  initial: string;
}
export const fields: Record<Route, FieldSpec[]> = inputs;
export const isRoute = (s: string): s is Route =>
  Object.prototype.hasOwnProperty.call(titles, s);
export const latin = (x: string) =>
  x.replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 2406));
export const clock = (s: number) =>
  [Math.floor(s / 60), s % 60].map((x) => String(x).padStart(2, "0")).join(":");
export function language(en: boolean) {
  const t = (english: string, mr: string) => (en ? english : mr);
  const digits = (v: number | string) =>
    en
      ? latin(String(v))
      : String(v).replace(/\d/g, (n) => String.fromCharCode(Number(n) + 2406));
  function tr(s: string) {
    const key = s.trim().replace(/\s+/g, " ");
    const translation = Object.hasOwn(words, key)
      ? words[key as keyof typeof words]
      : null;
    const v = /[ऀ-ॣ]/.test(key) === en && translation ? translation : key;
    return en ? latin(v) : v.replaceAll("अॅ", "ॲ");
  }
  const title = (id: Route) =>
    t(
      titles[id].match(/\(([^()]*)\)$/)?.[1] || titles[id],
      titles[id].replace(/\s*\([^()]*\)$/, ""),
    );
  return { t, tr, digits, title, en };
}
export function model(id: Route, v: Values) {
  const lang = language(v.lang === "en");
  const { tr, t } = lang;
  function value(route: Route, index: number) {
    if (route === "VE03") return v["eventAlert" + (v.event || 0)] || "false";
    const spec = fields[route][index];
    if (!spec) return "";
    if (spec.type === "radio")
      return String(
        Number(
          v[route + ".radio"] ??
            (route === "D02"
              ? Number(lang.en)
              : fields[route].findIndex(
                  (f) => f.type === "radio" && f.initial === "true",
                )),
        ) === index,
      );
    return v[route + "." + spec.key] ?? tr(spec.initial);
  }
  function display(route: Route, index: number) {
    const x = value(route, index);
    return tr(fields[route][index]?.options[Number(x)] ?? "") || x;
  }
  const practice = [
    t("Namo Tassa", "नमो तस्स"),
    t("Three Refuges", "त्रिशरण"),
    t("Silent timer", "शांत ध्यान"),
  ];
  const chants = [
    t(
      "Namo tassa bhagavato arahato sammāsambuddhassa",
      "नमो तस्स भगवतो अरहतो सम्मासंबुद्धस्स",
    ),
    t(
      "Buddhaṃ saraṇaṃ gacchāmi · Dhammaṃ saraṇaṃ gacchāmi · Saṅghaṃ saraṇaṃ gacchāmi",
      "बुद्धं सरणं गच्छामि · धम्मं सरणं गच्छामि · संघं सरणं गच्छामि",
    ),
    t("Follow the breath gently", "श्वासावर शांतपणे लक्ष द्या"),
  ];
  const mode = Number(v.mode || 0),
    count = Number(v.count || 0),
    goal = Number(v.goal || 9),
    seconds = Number(v.seconds || 0);
  return {
    ...lang,
    id,
    v,
    value,
    display,
    practice,
    chants,
    mode,
    count,
    goal,
    seconds,
  };
}
import type { Records } from "./records";
export interface AppModel extends ReturnType<typeof model>, Records {
  set: (changes: Values) => void;
  go: (to: Route, changes?: Values, replace?: boolean) => void;
  back: () => void;
  signOut: () => void;
  sessions: Session[];
  finish: (seconds: number, count: number) => void;
  clear: () => void;
  reset: () => void;
  notify: (s: string) => void;
  confirm: (s: string, action: () => void) => void;
  directory: () => void;
}
export const Context = createContext<AppModel | null>(null);
export function useApp() {
  const m = useContext(Context);
  if (!m) throw Error("Missing app provider");
  return m;
}
export const persisted = (v: Values) =>
  Object.fromEntries(
    Object.entries(v).filter(
      ([key]) =>
        !/^(A0|W0|F0|M0|G0|S0|BL0|VB07|CM04|D03|E06|image|query|dialog|shared)/.test(
          key,
        ),
    ),
  );
