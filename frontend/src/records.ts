import {
  fields,
  latin,
  model,
  type AppModel,
  type Values,
  type Route,
} from "./model";
export type Kind = "event" | "business" | "post";
export type Status =
  "draft" | "pending" | "approved" | "returned" | "paused" | "cancelled";
export type Message = {
  id: string;
  text: string;
  reply?: string;
  state: "pending" | "accepted" | "declined" | "closed";
};
export type Entry = {
  id: string;
  kind: Kind;
  village: string;
  status: Status;
  title: string;
  body: string;
  data: Values;
  created: number;
  updated: number;
  author: string;
  joined: boolean;
  saved: boolean;
  liked: boolean;
  comments: string[];
  requests: Message[];
  reason: string;
};
export type Notice = {
  id: string;
  entry: string;
  text: string;
  mr: string;
  read: boolean;
  date: number;
};
export type Ledger = { entries: Entry[]; notices: Notice[] };
export const empty: Ledger = { entries: [], notices: [] };
export type LedgerChange =
  | { type: "put"; entry: Entry; notice?: [string, string] }
  | { type: "remove"; id: string }
  | { type: "read"; id?: string }
  | { type: "replace"; data: Ledger };
export interface Records {
  ledger: Ledger;
  dispatch: (change: LedgerChange) => void;
}
export function reduceLedger(state: Ledger, change: LedgerChange): Ledger {
  switch (change.type) {
    case "replace":
      return change.data;
    case "read":
      return {
        ...state,
        notices: state.notices.map((n) =>
          !change.id || n.id === change.id ? { ...n, read: true } : n,
        ),
      };
    case "remove":
      return {
        entries: state.entries.filter((e) => e.id !== change.id),
        notices: state.notices.filter((n) => n.entry !== change.id),
      };
    case "put": {
      const { entry, notice } = change;
      const entries = [
        entry,
        ...state.entries.filter((e) => e.id !== entry.id),
      ];
      const notices = notice
        ? [
            {
              id: entry.id + "-" + entry.updated,
              entry: entry.id,
              date: entry.updated,
              text: notice[0],
              mr: notice[1],
              read: false,
            },
            ...state.notices,
          ].slice(0, 100)
        : state.notices;
      return { entries, notices };
    }
  }
}
export const form: Record<Kind, Route> = {
  event: "VE04",
  business: "VB04",
  post: "CM04",
};
const routes: Record<Kind, Route[]> = {
  event: ["VE04"],
  business: ["VB04", "VB05"],
  post: ["CM04"],
};
const images: Record<Kind, string[]> = {
  event: ["photoevent3"],
  business: ["photobusiness12", "photobusiness15", "photobusiness5"],
  post: [],
};
export const unique = () =>
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
export function draft(
  m: ReturnType<typeof model>,
  kind: Kind,
  previous?: Entry,
): Entry {
  const data: Values = {};
  for (const route of routes[kind]) {
    fields[route].forEach((f, i) => {
      if (!["checkbox", "radio"].includes(f.type))
        data[route + "." + f.key] = m.value(route, i).trim();
    });
    data[route + ".tab"] = m.v[route + ".tab"] || "0";
  }
  for (const k of images[kind]) data[k] = m.v[k] || "";
  const title =
    data["VE04.evTitle"] ?? data["VB04.dispName"] ?? data["CM04.help-topic"];
  const body =
    data["VE04.evDesc"] ?? data["VB04.servDesc"] ?? data["CM04.help-body"];
  return {
    id: unique(),
    created: Date.now(),
    village: m.v.village || "1",
    author: m.v.profileName || "",
    joined: false,
    liked: false,
    saved: false,
    requests: [],
    comments: [],
    ...previous,
    kind,
    data,
    title,
    body,
    status: "pending",
    updated: Date.now(),
    reason: "",
  };
}
export function migrate(v: Values): Ledger {
  const entries: Entry[] = [];
  for (const kind of ["event", "business"] as const) {
    const status = v[kind + "Review"];
    if (["approved", "pending", "returned", "paused"].includes(status)) {
      const e = draft(model(form[kind], v), kind);
      e.status = status as Status;
      e.joined = kind === "event" && v.joined3 === "1";
      entries.push(e);
    }
  }
  return { ...empty, entries };
}
export function start(m: AppModel, kind: Kind, e?: Entry) {
  const clean: Values = {};
  for (const route of routes[kind]) {
    fields[route].forEach((f) => {
      clean[route + "." + f.key] = ["select", "checkbox", "radio"].includes(
        f.type,
      )
        ? f.initial
        : "";
    });
    clean[route + ".tab"] = "0";
  }
  if (kind === "event") {
    clean["VE04.evVillage"] =
      m.v.village === "2"
        ? m.t("Songaon · Hingna", "सोनगाव · हिंगणा")
        : m.t("Songaon · Nagpur", "सोनगाव · नागपूर");
  }
  if (kind === "business") {
    clean["VB04.dispName"] = m.v.profileName || "";
    clean["VB05.primVillage"] =
      m.v.village === "2"
        ? m.t("Songaon · Hingna", "सोनगाव · हिंगणा")
        : m.t("Songaon · Nagpur", "सोनगाव · नागपूर");
  }
  for (const key of images[kind]) clean[key] = "";
  m.go(form[kind], {
    ...clean,
    ...e?.data,
    ["edit" + kind]: e?.id || "",
    "VB06.0": "false",
    submitted: "",
  });
}
export function submit(m: AppModel, kind: Kind, saveDraft = false) {
  const edit = m.v["edit" + kind];
  const old = m.ledger.entries.find((e) => e.id === edit && e.kind === kind);
  if (edit && !old)
    return m.notify(m.t("This item was deleted", "ही नोंद हटवली आहे"));
  const e = draft(m, kind, old);
  if (!e.title || (!saveDraft && !e.body))
    return m.notify(
      m.t("Enter a title and description", "शीर्षक आणि तपशील भरा"),
    );
  if (kind === "event" && !saveDraft && eventDate(e) === null)
    return m.notify(
      m.t("Use a valid date, e.g. 2027-01-24", "वैध तारीख भरा, उदा. २०२७-०१-२४"),
    );
  if (saveDraft) e.status = "draft";
  m.dispatch({
    type: "put",
    entry: e,
    notice: saveDraft
      ? undefined
      : ["Submitted for review", "तपासणीसाठी पाठवले"],
  });
  m.go(kind === "event" ? "VE06" : kind === "business" ? "VB09" : "CM01", {
    ["edit" + kind]: e.id,
    "VB06.0": "false",
  });
  m.notify(
    saveDraft
      ? m.t("Draft saved", "मसुदा जतन केला")
      : m.t("Pending review", "तपासणी बाकी"),
  );
}
export function eventDate(e: Entry) {
  const s = latin(e.data["VE04.evDate"] || "").toLowerCase();
  const match = s.match(/^(\d{1,4})[.\s/-]+([^\s./-]+)[.\s/-]+(\d{1,4})$/);
  if (!match) return null;
  const [, a, b, c] = match;
  const mr = [
    "जानेवारी",
    "फेब्रुवारी",
    "मार्च",
    "एप्रिल",
    "मे",
    "जून",
    "जुलै",
    "ऑगस्ट",
    "सप्टेंबर",
    "ऑक्टोबर",
    "नोव्हेंबर",
    "डिसेंबर",
  ];
  const month =
    Number(b) ||
    mr.indexOf(b) + 1 ||
    "jan feb mar apr may jun jul aug sep oct nov dec"
      .split(" ")
      .indexOf(b.slice(0, 3)) + 1;
  const year = Number(a.length === 4 ? a : c),
    day = Number(a.length === 4 ? c : a);
  const date = new Date(year, month - 1, day);
  return year >= 1900 &&
    year <= 9999 &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}
export function modify(
  m: AppModel,
  e: Entry,
  changes: Partial<Entry>,
  notice?: [string, string],
) {
  m.dispatch({
    type: "put",
    entry: { ...e, ...changes, updated: Date.now() },
    notice,
  });
}
export function matches(m: AppModel, e: Entry) {
  const { id, v } = m;
  if (id === "V01") return e.saved && e.status === "approved";
  if (id === "VG03") return e.status !== "draft" && e.status !== "cancelled";
  if (id === "VE06" || id === "VB09")
    return e.kind === (id === "VE06" ? "event" : "business");
  if (e.village !== (v.village || "1")) return false;
  if (id === "CM01") return e.kind === "post";
  if (e.status !== "approved") return false;
  if (id === "H01D" || id === "VG01") return true;
  if (id === "VE01" && e.kind === "event") {
    const tab = Number(v["VE01.tab"] || 0);
    if (tab === 3) return e.joined;
    if (!tab) return true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(today);
    end.setDate(end.getDate() + (tab === 1 ? 1 : 7));
    const date = eventDate(e);
    return !!date && date >= today && date < end;
  }
  if ((id === "BL01" || id === "VB01") && e.kind === "business") {
    const query = m.value(id, 0).trim().toLowerCase();
    const job = Number(e.data["VB04.profPick"]);
    const tab = id === "BL01" ? Number(v["BL01.tab"] || 0) : 0;
    if (tab && Number(e.data["VB04.tab"]) !== tab - 1) return false;
    if (
      id === "BL01" &&
      v.category &&
      [0, 1, 3][Number(v.category) - 3] !== job
    )
      return false;
    return [
      ...Object.values(e.data).filter((x) => !x.startsWith("data:")),
      fields.VB04[1].options[job],
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
  }
  return false;
}
