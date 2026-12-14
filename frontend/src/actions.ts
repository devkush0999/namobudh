import { Linking, Share } from "react-native";
import * as Clipboard from "expo-clipboard";
import {
  fields,
  isRoute,
  latin,
  type AppModel,
  type Route,
  type Values,
} from "./model";

const required: Partial<Record<Route, [number, number[]]>> = {
  A01: [1, [0]],
  S02: [1, [0, 1]],
  D03: [1, [0]],
  E06: [1, [0]],
  F02: [1, [0, 1, 2, 3, 4]],
  M01: [1, [0, 1, 2, 3, 4]],
  M04: [1, [0, 1, 2, 3, 4, 5]],
  M07: [2, [0, 1, 3]],
  M08: [1, [0]],
  VB04: [1, [0, 2, 4]],
  VB05: [1, [0, 2, 3]],
  VB07: [1, [1]],
  VE04: [1, [0, 2, 3, 4, 5, 7]],
  BL04: [1, [1, 3]],
};
export function follow(m: AppModel, to: string, n: number) {
  const { id, v, go, set, notify, t, value, confirm } = m;
  if (/^https:\/\//.test(to)) {
    void Linking.openURL(to).catch(() =>
      notify(t("Cannot open link", "दुवा उघडता आला नाही")),
    );
    return;
  }
  if (!isRoute(to)) return;
  const check = required[id];
  const invalid = () =>
    notify(
      t(
        "Check the required details and consent",
        "आवश्यक माहिती आणि संमती तपासा",
      ),
    );
  const read = (i: number) => value(id, i).trim();
  if (check && n === check[0] && check[1].some((i) => !read(i)))
    return invalid();
  if (
    (id === "VB06" && n === 3 && read(0) !== "true") ||
    (id === "F04" && n === 1 && read(0) !== "true") ||
    (id === "VB07" && n === 1 && (read(2) !== "true" || read(3) !== "true")) ||
    (id === "M08" && n === 1 && read(1) !== "true")
  )
    return invalid();
  const changes: Values = {};
  if (to === "E05") changes.shared = id;
  if (id === "E05" && isRoute(v.shared)) return go(v.shared);
  if (id === "ED02" && to === "ED03")
    changes.study = n === 3 ? "1" : n === 4 ? "3" : "2";
  if (id === "ED04" && n === 1) changes.done2 = "1";
  if (id === "VB01" && to === "VB02" && n !== 4)
    return go("BL01", {
      "BL01.0":
        n === 2
          ? read(0)
          : t(
              [
                "",
                "",
                "",
                "",
                "Tailor",
                "Electrician",
                "Plumber",
                "Tutor",
                "Mechanic",
                "Farmer",
                "Shop",
                "Computer",
              ][n],
              [
                "",
                "",
                "",
                "",
                "शिंपी",
                "वीजतंत्री",
                "नलतंत्री",
                "शिक्षक",
                "मेकॅनिक",
                "शेतकरी",
                "दुकान",
                "संगणक",
              ][n],
            ),
      category: "",
      "BL01.tab": "0",
    });
  if (id === "VB01" && n === 13) return go("BL03", { provider: "1" });
  if (id === "VB02" && to === "VB03") changes.localPerson = String(n);
  if (id === "A01" && n === 1 && !/^[6-9]\d{9}$/.test(latin(read(0))))
    return invalid();
  if (id === "A02" && n === 1) {
    if (fields.A02.map((_, i) => latin(read(i))).join("") !== "482916")
      return notify(t("Demo code · 482916", "नमुना कोड · ४८२९१६"));
    changes.signed = "1";
  }
  if (id === "P01" && n === 1 && v.signed === "1") return go("P03");
  if (id === "P03" && n === 1) changes.signed = "0";
  if (id === "P03" && n === 2)
    return confirm(
      t("Clear all local demo data?", "स्थानिक माहिती पुसायची?"),
      m.reset,
    );
  if (id === "D02" && n === 1) changes.lang = read(1) === "true" ? "en" : "mr";
  if (id === "L02" && n === 1) changes.area = v["L02.radio"] || "0";
  if (id === "JP02" && n === 1) {
    const target = v.target === "custom" ? latin(read(0)) : v.target || "9";
    if (!/^[1-9]\d*$/.test(target) || Number(target) > 108)
      return notify(t("Choose 1 to 108", "१ ते १०८ निवडा"));
    return go("JP03", { goal: target, count: "0", seconds: "0", discard: "0" });
  }
  if (id === "JP04" && n === 2) return m.finish(m.seconds, m.count);
  if (id === "JP04" && n === 3)
    return go("JP01", { count: "0", seconds: "0", discard: "0" }, true);
  if (id === "VE04" && n === 1 && read(6) && !/^[1-9]\d*$/.test(latin(read(6))))
    return invalid();
  if (id === "VE05" && n === 3) changes.eventReview = "pending";
  if (id === "VB06" && n === 3) changes.businessReview = "pending";
  if (id === "VG02" && n) changes.village = String(n);
  if (to === "VE02" && id !== "VE03")
    changes.event = id === "VE01" ? String(n - 2) : "0";
  if (id === "VE02" && n === 3) changes["joined" + (v.event || "0")] = "1";
  if (id === "VE03" && n === 3) changes["joined" + (v.event || "0")] = "0";
  if (id === "BL01" && to === "BL03") changes.provider = String(n - 4);
  if (id === "VB07" && n === 1) {
    changes.contactSent = "1";
    changes["VB08.tab"] = "1";
  }
  if (id === "BL04" && n === 1) changes.enquiry = "1";
  if (id === "CM01" && to === "CM02") changes.circle = String(n);
  if (id === "CM02" && n === 1) changes.member = "1";
  if (id === "S01" && to === "T01") changes.vihara = String(n - 1);
  if (id === "T02" && n === 1) changes.follow = "1";
  if (id === "T03" && n === 1) changes.follow = "0";
  if (id === "E02" && n === 1) changes.reminder = v["E02.radio"] || "1";
  if (id === "E03" && n === 2) changes.reminder = "";
  if (id === "C02" && n === 1)
    for (let i = 0; i < 4; i++) changes["filter" + i] = "";
  if (id === "F08" && n === 1)
    changes.invite = read(0) === "true" ? "renewed" : "revoked";
  if (id === "M03" && n) changes.hall = n === 2 ? "approved" : "returned";
  if (id === "M05" && n === 2) changes.published = "1";
  if (id === "M07" && n === 2) changes.revised = "1";
  if (id === "M08" && n === 1)
    return confirm(t("Cancel this event?", "कार्यक्रम रद्द करायचा?"), () =>
      go("E08", { cancelled: "1" }),
    );
  if (
    id === "W04" &&
    n === 6 &&
    (![0, 1, 2, 3].every((i) => read(i) === "true") ||
      ![4, 5].some((i) => read(i) === "true"))
  )
    return invalid();
  if (id === "W04" && n >= 6) {
    changes.claim = String(n);
    notify(t("Decision recorded locally", "निर्णय स्थानिकरीत्या जतन केला"));
  }
  if (to === "S01" && id.startsWith("H") && id !== "H01D")
    changes["S01.search-results-input"] = read(0);
  go(to, changes);
}
function option(id: Route, i: number): [string, string] | undefined {
  switch (id) {
    case "JP01":
      return ["mode", String(i)];
    case "JP02":
      return i < 3
        ? ["size", String(i)]
        : i < 6
          ? ["target", ["3", "9", "custom"][i - 3]]
          : undefined;
    case "CM01":
    case "B03":
    case "VE01":
    case "W03":
    case "VB04":
    case "G02":
    case "F07":
    case "E06":
    case "BL06":
    case "W05":
      return [id + ".tab", String(i)];
    case "BL01":
      return [i < 3 ? "BL01.tab" : "category", String(i)];
    case "S01":
      if (i < 4) return ["S01.tab", String(i)];
      break;
    case "VE06":
    case "BL05":
    case "W06":
      if (i < 3) return [id + ".tab", String(i)];
      break;
    case "VB08":
      if (i < 2) return ["VB08.tab", String(i)];
      if (i < 5) return ["requestDecision", String(i)];
      break;
    case "VG03":
      return [
        i < 3 ? "eventReview" : "businessReview",
        ["approved", "returned", "paused"][i % 3],
      ];
    case "C02":
      return ["filter" + (i < 3 ? 0 : i < 6 ? 1 : i < 9 ? 2 : 3), String(i)];
    case "ED04":
      if (i < 3) return ["answer", String(i)];
      break;
    case "ED03":
      if (i === 1 || i === 2) return ["font", String(i)];
      break;
    case "CM04":
    case "BL02":
      if (i < 2) return [id + ".tab", String(i)];
      break;
  }
}
const flags: Record<string, string> = {
  "ED02.0": "offline",
  "ED03.0": "lesson",
  "ED03.3": "wide",
  "ED06.0": "guide",
  "B04.0": "book",
  "CM03.0": "mute",
  "CM03.1": "meeting",
  "CM05.0": "resolved",
  "CM05.1": "blocked",
  "VB09.0": "paused",
  "BL03.0": "professional",
  "VB02.0": "sunita",
  "VB02.1": "ramesh",
  "P02.0": "unmute",
  "W07.0": "deactivated",
  "VG02.0": "village1",
  "VG02.1": "village2",
  "N01.0": "read",
};
export function selected(m: AppModel, i: number) {
  const pair = option(m.id, i);
  if (pair) {
    const [k, x] = pair;
    const val = m.v[k] ?? ({ mode: "0", size: "1", target: "9" } as Values)[k];
    if (val === undefined)
      return [
        "answer",
        "eventReview",
        "businessReview",
        "requestDecision",
      ].includes(k)
        ? false
        : undefined;
    return x === val;
  }
  return undefined;
}
export function active(m: AppModel, i: number) {
  return m.v[flags[m.id + "." + i]] === "1";
}
export function press(m: AppModel, i: number) {
  const { id, v, set, t, go, notify, confirm, title, value } = m;
  const done = () => notify(t("Saved on this device", "या डिव्हाइसवर जतन केले"));
  const flag = flags[id + "." + i];
  if (flag) {
    set({ [flag]: v[flag] === "1" ? "0" : "1" });
    done();
    return;
  }
  const pair = option(id, i);
  if (pair) {
    const [key, x] = pair;
    if (id === "W05" && !value(id, 0).trim())
      return notify(t("Enter a reason", "कारण लिहा"));
    set({ [key]: ["BL01", "C02"].includes(id) && v[key] === x ? "" : x });
    if (["VG03", "F07", "W05", "BL06", "G02"].includes(id)) done();
    if (id === "ED04")
      notify(
        i === 1 ? t("Correct", "बरोबर") : t("Try again", "पुन्हा प्रयत्न करा"),
      );
    return;
  }
  function share(route: Route, copy = false) {
    const message = "Namo Budha · " + title(route) + " · #" + route;
    const task = copy
      ? Clipboard.setStringAsync(message).then(() =>
          notify(t("Copied", "कॉपी केले")),
        )
      : Share.share({ message });
    void task.catch(() => notify(message));
  }
  switch (id) {
    case "A02":
      return notify(t("Demo code · 482916", "नमुना कोड · ४८२९१६"));
    case "B04":
      return set({ originalNote: "1" });
    case "JP04":
      return set({ discard: i ? "0" : "1" });
    case "JP05":
      return confirm(t("Clear practice history?", "नोंद पुसायची?"), m.clear);
    case "ED04":
      return set({ answer: "" });
    case "CM04":
      if (!value(id, 0).trim() || !value(id, 1).trim())
        return notify(t("Complete both fields", "दोन्ही तपशील भरा"));
      set({ submitted: "1" });
      return done();
    case "S01":
      return go("S02");
    case "VB01":
    case "VB02":
      return go("VG02");
    case "VB03":
      return go("VB07");
    case "VB08":
      if (i === 5)
        return notify(t("Demo · Calls unavailable", "नमुना · कॉल उपलब्ध नाही"));
      return set({ contactSent: "0" });
    case "VE04":
      return done();
    case "VE02":
      void Linking.openURL(
        "https://www.google.com/maps/search/?api=1&query=Songaon+Nagpur",
      ).catch(done);
      return;
    case "VE06":
      if (i === 3) return share("VE02", true);
      return confirm(t("Cancel event?", "कार्यक्रम रद्द करायचा?"), () =>
        set({ eventCancelled: "1" }),
      );
    case "BL02":
      if (i === 3 || i === 5) set({ reverse: v.reverse === "1" ? "0" : "1" });
      else if (i !== 2) {
        const index = ((i === 6 ? 1 : 0) + Number(v.reverse || 0)) % 2;
        set({
          editService: String(index),
          serviceDraft:
            v["service" + index] ||
            m.tr(["कपडे दुरुस्ती व फिटिंग", "शालेय गणवेश व ब्लाउज शिवण"][index]),
        });
        return;
      } else if (v.serviceDraft?.trim())
        set({
          ["service" + (v.editService || "0")]: v.serviceDraft.trim(),
          serviceDraft: "",
          editService: "",
        });
      return done();
    case "BL03":
      return share(id);
    case "BL05":
      set({ lead: i === 3 ? "1" : "2", "BL05.tab": i === 3 ? "1" : "2" });
      return done();
    case "T01":
      return i === 0 ? share(id) : go(v.follow === "1" ? "T03" : "T02");
    case "E01":
      return i === 1
        ? go(v.reminder ? "E03" : "E02")
        : go("E05", { shared: id });
    case "E04":
      return notify(t("Demo · Device alerts disabled", "नमुना · सूचना बंद आहेत"));
    case "E05":
      return share(isRoute(v.shared) ? v.shared : "E01", i === 0);
    case "F06":
      return go("F08");
    case "M06":
      return share("E01", true);
    case "M09":
      set({ dismiss: i === 0 ? "1" : "0", escalate: i === 2 ? "1" : "0" });
      return done();
    case "W01":
      if (fields.W01.some((_, i) => !value(id, i).trim()))
        return notify(t("Complete all fields", "सर्व तपशील भरा"));
      return go("W02");
    case "W06":
      set({ pair: i === 3 ? "2" : "1", "W06.tab": i === 3 ? "2" : "1" });
      return done();
    case "H01":
      if (i === 0) return go("L01");
  }
  set({ [id + "." + i]: v[id + "." + i] === "1" ? "0" : "1" });
  done();
}
