import {
  all,
  app,
  btn,
  field,
  go,
  latin,
  link,
  note,
  q,
  save,
  state,
  t,
  toast,
  v,
  type Route,
} from "./ui";
type Input = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
export function forms(id: Route) {
  const inputs = all<Input>("[data-field]");
  const ephemeral =
    /^(A|W|M|F|G)|^(D03|CM04|VB07|BL04|BL05|BL06|E06|S02)$/.test(id);
  const store = ephemeral ? session : v;
  const key = (el: Input) => id + "." + (el.id || el.dataset.field);
  const check = (el: Input): el is HTMLInputElement =>
    el.matches("[type=checkbox],[type=radio]");
  for (const el of inputs) {
    if (
      id === "D02" ||
      id === "W01" ||
      id.startsWith("A") ||
      el.type === "search"
    )
      continue;
    const x = store[key(el)];
    if (check(el)) {
      if (x !== undefined) el.checked = x === "true";
      else if (
        el.type === "checkbox" &&
        ["VB06", "VB07", "F04", "M08", "W04"].includes(id)
      )
        el.checked = false;
    } else if (x !== undefined) {
      if (el instanceof HTMLSelectElement) el.selectedIndex = Number(x);
      else el.value = x;
    }
  }
  function capture() {
    if (id === "W01" || id.startsWith("A") || id === "D02") return;
    for (const el of inputs) {
      if (el.type === "search") continue;
      if (
        !["VE04", "VB04", "VB05"].includes(id) &&
        ((el instanceof HTMLInputElement &&
          el.defaultValue === el.value &&
          !check(el)) ||
          (el instanceof HTMLTextAreaElement && el.defaultValue === el.value))
      ) {
        delete store[key(el)];
        continue;
      }
      store[key(el)] = check(el)
        ? String(el.checked)
        : el instanceof HTMLSelectElement
          ? String(el.selectedIndex)
          : el.value.trim();
    }
    if (!ephemeral) save();
  }
  app.oninput = capture;
  app.onchange = capture;
  const submit: Partial<Record<Route, number>> = {
    M08: 1,
    VB06: 3,
    VB07: 1,
    F04: 1,
    VE04: 1,
    VB04: 1,
    VB05: 1,
    BL04: 1,
    S02: 1,
    CM04: 99,
    D03: 1,
    F02: 1,
    M01: 1,
    M04: 1,
    M07: 2,
    E06: 1,
    W04: 6,
  };
  const index = submit[id];
  if (index !== undefined) {
    const button = index === 99 ? btn(2) : link(index);
    button.addEventListener(
      "click",
      (e) => {
        const bad = inputs.find((el, i) => {
          if (check(el))
            return (
              el.type === "checkbox" &&
              !el.checked &&
              (id === "W04"
                ? i < 4 || !inputs.slice(4).some((c) => check(c) && c.checked)
                : id !== "VB05")
            );
          if (
            [
              "otherVillages",
              "shopName",
              "centre-note",
              "m-backup",
              "evCap",
              "confirmCancel",
            ].includes(el.id)
          )
            return false;
          return !el.value.trim() || !el.checkValidity();
        });
        if (
          bad ||
          (id === "VE04" &&
            field("evCap").value &&
            !/^[1-9]\d*$/.test(latin(field("evCap").value)))
        ) {
          e.preventDefault();
          e.stopImmediatePropagation();
          (bad || field("evCap")).focus();
          toast(
            t(
              "Complete the required fields and consent",
              "आवश्यक माहिती आणि संमती तपासा",
            ),
          );
          return;
        }
        capture();
      },
      true,
    );
  }
  all<HTMLFormElement>("form").forEach((f) => {
    f.removeAttribute("action");
    f.onsubmit = (e) => {
      e.preventDefault();
      if (id === "W01") go("W02");
      else if (id.startsWith("H")) link(id === "H01" ? 1 : 2).click();
    };
  });
  if (id === "A01") {
    link(1).onclick = (e) => {
      if (!/^[6-9]\d{9}$/.test(latin(field("phone-input").value))) {
        e.preventDefault();
        toast(t("Enter 10 digits", "१० अंक भरा"));
      }
    };
  }
  if (id === "A02") {
    inputs.forEach((el, i) => {
      el.onfocus = () => (el as HTMLInputElement).select();
      el.oninput = () => {
        el.value = latin(el.value).replace(/\D/g, "");
        if (el.value) inputs[i + 1]?.focus();
      };
    });
    const msg = t("Demo code · 482916", "नमुना कोड · ४८२९१६");
    note(msg);
    btn(0).disabled = false;
    btn(0).onclick = () => toast(msg);
    link(1).onclick = (e) => {
      if (inputs.map((x) => x.value).join("") !== "482916") {
        e.preventDefault();
        toast(msg);
        return;
      }
      v.signed = "1";
      save();
    };
  }
  if (["W01", "A01"].includes(id))
    note(
      t("Demo only · Use sample details", "फक्त नमुना माहिती वापरा"),
      q("form") || q("main"),
    );
  if (id === "P01" && v.signed) {
    link(1).textContent = t("My account", "माझे खाते");
    link(1).href = "#P03";
    const h = q("main h2");
    if (h) h.textContent = t("Demo member", "नमुना सदस्य");
  }
  if (id === "P03") {
    link(1).onclick = () => {
      delete v.signed;
      save();
    };
    link(2).onclick = (e) => {
      e.preventDefault();
      if (confirm(t("Erase local demo data?", "स्थानिक माहिती पुसायची?"))) {
        for (const k of Object.keys(v)) delete v[k];
        for (const k of Object.keys(session)) delete session[k];
        state.history = [];
        save();
        go("P01");
      }
    };
  }
  if (id === "L02")
    link(1).onclick = () => {
      v.district = String(
        all<HTMLInputElement>("input").findIndex((i) => i.checked),
      );
      save();
    };
  if (id === "D02") {
    inputs[1].value = "en";
    (inputs[state.language === "en" ? 1 : 0] as HTMLInputElement).checked =
      true;
    link(1).onclick = () => {
      state.language = (inputs[1] as HTMLInputElement).checked ? "en" : "mr";
      save();
    };
  }
  if (id === "E06")
    field("correction-text").oninput = () =>
      (q("#charCount").textContent = String(
        field("correction-text").value.length,
      ));
  if (id === "M07")
    for (const [i, k] of ["Time", "Hall", "Eligibility"].entries())
      inputs[i].oninput = () =>
        (q("#preview" + k).textContent = inputs[i].value);
  const previews: Partial<Record<Route, string[]>> = {
    M05: ["d-session", "d-hall", "d-org", "d-lang", "d-entry", "d-time"],
    F04: ["f-title", "f-venue", "f-locality", "f-date", "f-time"],
    F05: ["f-title", "f-date"],
    S03: ["centre-name", "centre-locality"],
    BL06: ["service-name", "preferred-day", "short-req"],
    VB08: ["reqMsg"],
  };
  const info = previews[id]
    ?.map(
      (k) =>
        Object.entries(session).find(([key]) => key.endsWith("." + k))?.[1],
    )
    .filter(Boolean)
    .join(" · ");
  if (info) note(info);
  if (id === "VE05" && v["VE04.evTitle"]) {
    q("h2").textContent = v["VE04.evTitle"];
    const details = all("main p");
    details[0].textContent = v["VE04.evDesc"];
    details[1].textContent = v["VE04.evDate"] + " · " + v["VE04.evTime"];
    details[2].textContent = v["VE04.evVenue"] + " · " + v["VE04.evVillage"];
    q("main .tabular-nums").textContent = v["VE04.evCap"];
  }
  if (id === "VB06" && v["VB04.dispName"]) {
    q("h2").textContent = [v["VB04.dispName"], v["VB04.shopName"]]
      .filter(Boolean)
      .join(" · ");
    q("main p").textContent = [
      "VB04.customSkill",
      "VB04.servDesc",
      "VB05.primVillage",
      "VB05.workDays",
      "VB05.workHours",
    ]
      .map((k) => v[k])
      .filter(Boolean)
      .join(" · ");
  }
  if (id === "VE04")
    btn(0).onclick = () => {
      capture();
      toast();
    };
  if (id === "VE05" || id === "VB06")
    link(3).onclick = () => {
      delete v[id === "VE05" ? "moderateEvent" : "moderateListing"];
      v[id + "pending"] = "1";
      save();
      toast(t("Pending local review", "स्थानिक तपासणी बाकी"));
    };
  if (id === "VE06" && v.VE05pending && !v.moderateEvent)
    note(
      t("Pending · ", "प्रलंबित · ") +
        (v["VE04.evTitle"] || t("Reading circle", "वाचन मंडळ")),
    );
  if (id === "VB09" && v.VB06pending && !v.moderateListing)
    note(
      t("Pending · ", "प्रलंबित · ") +
        (v["VB04.dispName"] || t("Sunita More", "सुनीता मोरे")),
    );
}
const session: Record<string, string> = {};
