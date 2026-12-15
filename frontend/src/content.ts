import { guideText } from "./features/babasaheb/readingGuides";
import { clock, fields, type AppModel } from "./model";
export function visible(m: AppModel, name: string, search = "") {
  const { id, v, value, tr } = m;
  const tab = Number(v[id + ".tab"] || 0),
    i = Number(name.match(/\d+$/)?.[0] || 0);
  const field = fields[id].findIndex((f) => f.type === "search");
  if (search && field >= 0 && name !== "local0") {
    const term = value(id, field).trim().toLowerCase();
    const names: Record<string, string[]> = {
      BL01: [
        "Sunita Tailors tailor shop blouse",
        "Pravin Meshram electrician wiring",
        "Ashok Dongre career mentor",
      ],
      VB01: [
        "",
        "tailor",
        "electrician",
        "plumber",
        "tutor",
        "mechanic",
        "farmer",
        "shop",
        "computer",
        "Sunita More Sunita Tailors Tailor",
        "Prakash Dhole Electrician",
      ],
      S01: [
        "Triratna Buddha Vihara Indora",
        "Deekshabhoomi Stupa Laxmi Nagar",
        "Shantivan Buddha Vihara Ajni",
        "Dragon Palace Buddha Vihara Kamptee",
      ],
    };
    const haystack =
      (names[id]?.[i] || "") +
      " " +
      search +
      " " +
      " " +
      " " +
      search.split(" ").map(tr).join(" ") +
      " " +
      tr(search);
    if (term && !haystack.toLowerCase().includes(term)) return false;
  }
  if (name.startsWith("book"))
    return !tab || v[(tab === 1 ? "savedGuide" : "reading") + i] === "1";
  if (name.startsWith("circle")) return !tab || !i;
  if (name.startsWith("vihara")) return !tab || i === [0, 0, 1, 3][tab];
  if (name.startsWith("provider"))
    return (
      (!v.category || Number(v.category) === i + 3) &&
      (!tab || (tab === 1 ? i > 0 : i === 0))
    );
  if (name.startsWith("lead")) return Number(v.lead || 0) === tab;
  if (name.startsWith("row") && id === "W03")
    return (
      (!tab || (tab === 2) === (i % 2 === 1)) &&
      (!Number(value(id, 2)) || search.includes(m.display(id, 2)))
    );
  if (name === "pair0") return tab === Number(v.pair || 0);
  if (name.startsWith("card")) {
    if (id === "VE01")
      return (
        !(v.eventCancelled && !i) &&
        (!tab ||
          (tab === 2 && i === 0) ||
          (tab === 3 && v["joined" + i] === "1"))
      );
    if (id === "VE06") return i === tab && !(i === 0 && v.eventCancelled);
    if (id === "VG02")
      return (
        !Number(value(id, 1)) &&
        (!Number(value(id, 2)) || Number(value(id, 2)) === i + 1)
      );
    if (id === "VB08") return tab ? i === 2 && v.contactSent !== "0" : i < 2;
  }
  switch (name) {
    case "custom-goal-box":
      return v.target === "custom";
    case "discard-confirm":
      return v.discard === "1";
    case "explanation-box":
      return !!v.answer;
    case "submitted-notice":
      return !!v.submitted;
    case "dismissBox1":
      return v.dismiss === "1";
    case "escalateNote2":
      return v.escalate === "1";
    case "originalNote":
      return !!v.originalNote;
    case "dupFeedback":
      return v.pair === "1";
    case "safetyFeedback":
      return v["W05.tab"] !== undefined;
    case "copyFeedback":
      return false;
  }
  return true;
}
export function copy(m: AppModel, s: string, name?: string) {
  const {
    id,
    v,
    t,
    tr,
    display,
    practice,
    mode,
    digits,
    goal,
    count,
    seconds,
  } = m;
  if (id === "B04") return guideText(m, s);
  if (id === "B03" && s.startsWith("जतन केलेले"))
    return (
      t("Saved", "जतन केलेले") +
      " (" +
      digits([0, 1, 2].filter((i) => v["savedGuide" + i] === "1").length) +
      ")"
    );
  if (id === "B03" && s.startsWith("पृष्ठ ३०६"))
    return t("Start at page 306", "पृष्ठ ३०६ पासून वाचा");
  if (id === "P02" && s === "सध्या सुरू आहे")
    return t("Manage on your phone", "फोनवर व्यवस्थापित करा");
  if (id === "P02" && s.startsWith("दर शनिवारी"))
    return t(
      "Saturdays at 6 PM local time",
      "दर शनिवारी सायं. ६ वाजता स्थानिक वेळ",
    );
  if (id === "E03" && s.startsWith("सध्याच्या डिव्हाइसवर"))
    return t("Reminder preference saved", "स्मरणपत्राची पसंती जतन केली");
  if (s === "सोनगाव · नागपूर" && v.village === "2")
    return t("Songaon · Hingna", "सोनगाव · हिंगणा");
  if (id === "BL02") {
    const first = v.reverse === "1" ? 1 : 0;
    if (s.startsWith("कपडे दुरुस्ती") || s.startsWith("शालेय गणवेश")) {
      const index = s.startsWith("कपडे") ? first : 1 - first;
      return (
        v["service" + index] ||
        tr(["कपडे दुरुस्ती व फिटिंग", "शालेय गणवेश व ब्लाउज शिवण"][index])
      );
    }
    if (s.startsWith("₹") && name !== "rate-preview" && first === 1)
      return tr(
        s.startsWith("₹४००") ? "₹१५० – ₹३५० • १-२ दिवस" : "₹४०० पासून • ३ दिवस",
      );
  }
  if (id === "ED01" || id === "ED02") {
    if (s.startsWith("१ / ३"))
      return (
        digits(1 + Number(v.done2 || 0) + Number(v.done3 || 0)) +
        t(" of 3 complete", " / ३ पूर्ण")
      );
    if (s === "पुढील पाठ" && v.done3) return t("Complete", "पूर्ण");
    if (name === "offline-label" && v.offline === "1")
      return t("Saved offline", "ऑफलाइन जतन केले");
  }
  if (id === "ED05") {
    const subject = Number(m.value("ED05", 2));
    if (s.startsWith("मराठी माध्यम"))
      return display(id, 1) + " · " + display(id, 2);
    if (subject) {
      const science = subject === 1;
      if (s.startsWith("अपूर्णांकांची"))
        return science
          ? t("The water cycle", "जलचक्र")
          : t("Writing practice", "लेखन सराव");
      if (s.startsWith("उदाहरण"))
        return science
          ? t(
              "Draw how sunlight warms water and how clouds form.",
              "सूर्यप्रकाशाने पाणी कसे तापते आणि ढग कसे तयार होतात याचे चित्र काढा.",
            )
          : t(
              "Write five sentences describing your village.",
              "आपल्या गावाचे वर्णन पाच वाक्यांत लिहा.",
            );
      if (s.startsWith("१/४"))
        return science
          ? t("Water → Vapour → Clouds → Rain", "पाणी → वाफ → ढग → पाऊस")
          : t("My village", "माझे गाव");
      if (s === "समछेद अपूर्णांक") return display(id, 2);
    }
  }
  if (id === "VB03" && v.localPerson === "3") {
    if (s === "सुनीता मोरे") return t("Ramesh Bhagat", "रमेश भगत");
    if (s.startsWith("शिंपी •")) return t("Independent tailor", "वैयक्तिक शिंपी");
    if (s.startsWith("ब्लाउज") || s.startsWith("गेल्या"))
      return t("Menswear and school uniforms", "पुरुषांचे कपडे आणि शाळेचे गणवेश");
  }
  if (id.startsWith("T") && v.vihara) {
    const i = Number(v.vihara);
    if (s.startsWith("त्रिरत्न बुद्ध विहार"))
      return tr(
        [
          "त्रिरत्न बुद्ध विहार",
          "दीक्षाभूमी स्तूप व विहार",
          "शांतीवन बुद्ध विहार",
          "ड्रॅगन पॅलेस बुद्ध विहार",
        ][i],
      );
    if (s.startsWith("इंदोरा"))
      return [
        tr(s),
        t("Laxmi Nagar", "लक्ष्मीनगर"),
        t("Ajni", "अजनी"),
        t("Kamptee", "कामठी"),
      ][i];
  }
  if (id === "D02") {
    if (s.includes("(Hindi)")) return "English";
    if (s.includes("हिन्दीत"))
      return t("Menus and buttons in English", "मेनू आणि बटणे इंग्रजीत दिसतील");
  }
  if (id === "JP01" && s.startsWith("९ जप"))
    return (
      digits(goal) +
      t(mode === 2 ? " minutes" : " repetitions", mode === 2 ? " मिनिटे" : " जप")
    );
  if (id === "JP02") {
    if (name === "chant") return m.chants[mode];
    if (s.startsWith("नमो तस्स"))
      return practice[mode] + t(" · Setup", " · तयारी");
    if (mode && s.startsWith("त्या भगवान"))
      return mode === 1
        ? t(
            "I take refuge in Buddha, Dhamma and Sangha.",
            "मी बुद्ध, धम्म आणि संघ यांना शरण जातो.",
          )
        : t("Observe each breath in silence.", "शांतपणे श्वासाचे निरीक्षण करा.");
    if (mode === 2 && s.includes("वेळा"))
      return digits(s[0]) + t(" min", " मिनिटे");
  }
  if (id === "JP04") {
    if (s === "नमो तस्स") return practice[mode];
    if (s.startsWith("२ /"))
      return (
        (s.length > 7 ? t("Resume · ", "पुढे सुरू ठेवा · ") : "") +
        (mode === 2
          ? digits(clock(Math.max(0, goal * 60 - seconds)))
          : digits(count + " / " + goal))
      );
    if (s.startsWith("झालेला")) return digits(clock(seconds));
    if (s.startsWith("या सत्राची"))
      return t(
        "Unsaved progress will be lost.",
        "या सत्राची नोंद जतन होणार नाही.",
      );
  }
  if (id === "VE05" || ((id === "VE02" || id === "VE03") && v.event === "3")) {
    const val = (i: number) => display("VE04", i);
    if (s === "पुस्तक वाचन मंडळ") return val(0);
    if (s.startsWith("डॉ. बाबासाहेब")) return val(7);
    if (s.startsWith("तारीख व") || s.startsWith("२४ जाने"))
      return val(4) + " · " + val(5);
    if (s.startsWith("ठिकाण") || s.startsWith("सार्वजनिक गाव"))
      return val(3) + " · " + val(2);
    if (s.startsWith("३० जागा")) return val(6);
    if (s.startsWith("रविवार")) return val(4);
    if (s.startsWith("सायंकाळी")) return val(5);
  }
  if (id === "VE02" || id === "VE03") {
    const n = Number(v.event || 0);
    if (s === "सहभागी व्हा" && v["joined" + n] === "1")
      return t("View participation", "सहभाग पहा");
    if (s.includes("१८ /"))
      return (
        digits([18, 24, 15, 0][n] + Number(v["joined" + n] || 0)) +
        t(" joined", " सहभागी")
      );
    if (n === 1 || n === 2) {
      const title =
        n === 1
          ? t("Youth sports competition", "युवा क्रीडा स्पर्धा")
          : t("Village clean-up", "गावातील स्वच्छता मोहीम");
      if (s.startsWith("पुस्तक वाचन") || s.startsWith("डॉ. बाबा")) return title;
      if (s.startsWith("रविवार") || s.startsWith("२४ जाने"))
        return (
          digits(n === 1 ? "26" : "30") + t(" January 2027", " जानेवारी २०२७")
        );
      if (s.startsWith("सायंकाळी"))
        return digits(n === 1 ? "8:00" : "7:30") + t(" AM", " सकाळी");
      if (s.startsWith("सार्वजनिक गाव"))
        return n === 1
          ? t("School ground", "शाळा मैदान")
          : t("Chavdi Square", "चावडी चौक");
    }
  }
  if (id === "VB06") {
    if (s === "सुनीता मोरे") return display("VB04", 0);
    if (s.startsWith("शिंपी •"))
      return [display("VB04", 1), display("VB04", 3)]
        .filter(Boolean)
        .join(" · ");
    if (s.startsWith("ब्लाउज"))
      return [
        display("VB04", 2),
        display("VB04", 4),
        display("VB05", 0),
        display("VB05", 2),
        display("VB05", 3),
      ].join(" · ");
  }
  if (["BL03", "BL04", "BL06"].includes(id) && Number(v.provider) > 0) {
    const n = Number(v.provider),
      business = [
        "",
        t("Pravin Meshram", "प्रवीण मेश्राम"),
        t("Ashok Dongre", "अशोक डोंगरे"),
        display("VB04", 3) || display("VB04", 0),
      ][n];
    const job = [
      "",
      t("Electrician", "वीजतंत्री"),
      t("Career mentor", "करिअर मार्गदर्शक"),
      display("VB04", 1),
    ][n];
    if (s.startsWith("सुनीता टेलर्स")) return business;
    if (s.startsWith("सुनीता मोरे")) return n === 3 ? display("VB04", 0) : job;
    if (s.startsWith("विशेषता") || s.startsWith("कपडे दुरुस्ती"))
      return n === 3 ? display("VB04", 2) : job;
  }
  if (id === "P01" && s === "अतिथी वापरकर्ता" && v.profileName)
    return v.profileName;
  if (id === "P01" && v.signed === "1") {
    if (s === "अतिथी वापरकर्ता") return t("Demo member", "नमुना सदस्य");
    if (s.startsWith("मोबाईल क्रमांकाने")) return t("My account", "माझे खाते");
  }
  if (id === "E01" && name === "reminderText" && v.reminder)
    return t("Reminder active", "स्मरणपत्र सक्रिय");
  if (id === "T01" && name === "followLabel" && v.follow === "1")
    return t("Following", "अनुसरण करत आहे");
  if (id === "E03" && v.reminder && v.reminder !== "1") {
    if (s.startsWith("शनिवार"))
      return v.reminder === "0"
        ? t("17 Jan · 8 AM", "१७ जाने · स. ८")
        : t("15 Jan · 9 AM", "१५ जाने · स. ९");
    if (s.startsWith("धम्मदेसना ("))
      return v.reminder === "0"
        ? t("1 hour before", "१ तास आधी")
        : t("2 days before", "२ दिवस आधी");
  }
  if (name === "charCount") return digits(display("E06", 0).length);
  if (id === "BL02" && name === "rate-preview" && v["BL02.tab"] === "1")
    return t("By quotation", "विनंतीनुसार दर");
  if (id === "M07" && name?.startsWith("preview"))
    return display(
      "M07",
      ["previewTime", "previewHall", "previewEligibility"].indexOf(name),
    );
  if (id === "CM02" && s === "वाचन मंडळ" && v.circle !== "5")
    return v.circle === "7"
      ? t("Skills mentoring", "कौशल्य मार्गदर्शन")
      : v.circle === "8"
        ? t("Village cleanup", "गाव स्वच्छता")
        : tr(s);
  return tr(s);
}
