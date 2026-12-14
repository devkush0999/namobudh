import {
  all,
  btn,
  digits,
  extra,
  field,
  link,
  node,
  note,
  q,
  save,
  t,
  toast,
  v,
  type Route,
} from "./ui";
const photos = new Map<string, string>();
function artwork(id: Route) {
  const key =
    id === "BL02" ? "service" : id.startsWith("VE") ? "event" : "listing";
  if (!["VE04", "VE05", "VB04", "VB06", "BL02"].includes(id)) return;
  all<HTMLImageElement>("main img").forEach((img, i) => {
    const slot = key + i;
    if (photos.has(slot)) img.src = photos.get(slot)!;
    if (["VE05", "VB06"].includes(id)) return;
    const input = node("input", "");
    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp";
    input.hidden = true;
    const label = t("Change photo", "छायाचित्र बदला");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", label);
    img.tabIndex = 0;
    img.style.cursor = "pointer";
    img.after(input);
    img.onclick = () => input.click();
    img.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) input.click();
    };
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 8000000)
        return toast(
          t("Choose an image under 8 MB", "८ MB पेक्षा लहान चित्र निवडा"),
        );
      const url = URL.createObjectURL(file);
      const test = new Image();
      test.src = url;
      try {
        await test.decode();
      } catch {
        URL.revokeObjectURL(url);
        toast(t("Invalid image", "चुकीचे चित्र"));
        return;
      }
      if (photos.has(slot)) URL.revokeObjectURL(photos.get(slot)!);
      photos.set(slot, url);
      img.src = url;
    };
  });
}
function eventDetails(id: Route) {
  const events = [
    [
      t("Book circle", "पुस्तक वाचन मंडळ"),
      t("24 Jan 2027", "२४ जाने २०२७"),
      t("5 PM", "सायं. ५"),
      t("Public village library", "सार्वजनिक गाव वाचनालय"),
      18,
    ],
    [
      t("Youth sports competition", "युवा क्रीडा स्पर्धा"),
      t("26 Jan 2027", "२६ जाने २०२७"),
      t("8 AM", "स. ८"),
      t("School ground", "शाळा मैदान"),
      24,
    ],
    [
      t("Village clean-up", "गावातील स्वच्छता मोहीम"),
      t("30 Jan 2027", "३० जाने २०२७"),
      t("7:30 AM", "स. ७:३०"),
      t("Chavdi Square", "चावडी चौक"),
      15,
    ],
    [
      v["VE04.evTitle"],
      v["VE04.evDate"],
      v["VE04.evTime"],
      v["VE04.evVenue"],
      0,
    ],
  ] as const;
  const custom = v.VE05pending && v.moderateEvent === "0" && v["VE04.evTitle"];
  if (id === "VE01" && custom) {
    const a = extra("VE02", q("main"), custom + " · " + v["VE04.evVenue"]);
    a.dataset.event = "3";
  }
  all('a[href="#VE02"]').forEach((a, i) =>
    a.addEventListener("click", () => {
      if (id !== "VE03") v.event = a.dataset.event || String(i);
    }),
  );
  if (id !== "VE02" && id !== "VE03") return;
  const index = Number(v.event || 0);
  const [name, date, time, venue, total] = events[index] || events[0];
  const joined = "joined" + index;
  const count = digits(total + 1) + t(" joined", " सहभागी");
  if (id === "VE02") {
    const p = all("main p");
    if (index) {
      q("main h2").textContent = name;
      p[0].textContent = index === 3 ? v["VE04.evDesc"] : name + " · " + venue;
      p[1].textContent = date;
      p[2].textContent = time;
      p[3].textContent = venue;
      q("main img").hidden = true;
      p[5].textContent = v[joined]
        ? count
        : digits(total) + t(" joined", " सहभागी");
    } else if (v[joined])
      p[5].textContent = digits("19 / 30") + t(" joined", " सहभागी");
    const directions = q("main span.text-primary.shrink-0");
    if (directions) {
      const a = node("a", directions.textContent!, directions.className);
      a.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(venue + ", Songaon, Nagpur");
      directions.replaceWith(a);
    }
    if (v[joined]) link(3).textContent = t("View participation", "सहभाग पहा");
    link(3).onclick = () => {
      v[joined] = "1";
      save();
    };
  } else {
    q("main h3").textContent = name;
    const p = all("main p");
    p[0].textContent = name + " · " + count;
    p[1].textContent = date + " · " + time;
    p[2].textContent = venue;
    link(3).onclick = () => {
      delete v[joined];
      save();
    };
  }
}
function businesses(id: Route) {
  const providers = [
    [
      t("Sunita Tailors", "सुनीता टेलर्स"),
      t("Sunita More", "सुनीता मोरे"),
      t("Alterations and fitting", "कपडे दुरुस्ती व फिटिंग"),
    ],
    [
      t("Pravin Meshram", "प्रवीण मेश्राम"),
      t("Electrician", "वीजतंत्री"),
      t("Home wiring", "घरगुती वायरिंग"),
    ],
    [
      t("Ashok Dongre", "अशोक डोंगरे"),
      t("Career mentor", "करिअर मार्गदर्शक"),
      t("Career guidance", "करिअर मार्गदर्शन"),
    ],
    [
      v["VB04.shopName"] || v["VB04.dispName"],
      v["VB04.dispName"],
      v["VB04.customSkill"],
    ],
  ];
  if (id === "BL01") {
    if (
      v.VB06pending &&
      v.moderateListing === "0" &&
      v.paused !== "1" &&
      v["VB04.dispName"]
    )
      extra("BL03", link(4).parentElement!, providers[3].join(" · "));
    all('a[href="#BL03"]').forEach(
      (a, i) =>
        (a.onclick = () => {
          v.provider = String(i);
        }),
    );
  }
  if (!["BL03", "BL04", "BL06"].includes(id) || !Number(v.provider)) return;
  const [name, role, service] = providers[Number(v.provider)];
  if (id === "BL03") {
    q("h1").textContent = name;
    q("main h2").textContent = role;
    q("main p").textContent = service;
    all("main img").forEach((el) => (el.hidden = true));
    const sections = all("main section");
    if (sections.length > 1) sections[1].hidden = true;
    const rates = all("main span.font-title");
    if (rates[0]) rates[0].textContent = service;
  } else {
    q("header p").textContent = name;
    if (id === "BL04") {
      field("service-name").value = service;
      field("short-req").value = service;
    } else q("main .text-pretty").textContent = name + " · " + service;
  }
}
export function village(id: Route) {
  artwork(id);
  eventDetails(id);
  businesses(id);
  if (id === "VG03") {
    if (v.VE05pending && v["VE04.evTitle"])
      note(v["VE04.evTitle"], btn(0).closest("article") || q("main"));
    if (v.VB06pending && v["VB04.dispName"])
      note(v["VB04.dispName"], btn(3).closest("article") || q("main"));
  }
  if (id === "CM01")
    for (const i of [5, 7, 8])
      link(i).onclick = () => {
        v.circle = String(i);
      };
  if (id === "CM02" && ["7", "8"].includes(v.circle)) {
    q("h1").textContent =
      v.circle === "7"
        ? t("Skills mentoring", "कौशल्य मार्गदर्शन")
        : t("Village cleanup", "गाव स्वच्छता");
    q("main p").textContent =
      v.circle === "7"
        ? t(
            "Share practical skills with students.",
            "विद्यार्थ्यांना व्यावहारिक कौशल्ये शिकवा.",
          )
        : t(
            "Plan village clean-up days together.",
            "गाव स्वच्छता मोहिमेचे नियोजन करा.",
          );
  }
}
