import {
  all,
  btn,
  choose,
  extra,
  field,
  go,
  link,
  node,
  note,
  q,
  save,
  share,
  t,
  title,
  toast,
  toggle,
  v,
  type Route,
} from "./ui";
function group(
  key: string,
  start: number,
  n: number,
  onChange?: (index: number) => void,
) {
  const buttons = all("button").slice(start, start + n);
  if (v[key] !== undefined) choose(buttons, Number(v[key]));
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        v[key] = String(i);
        choose(buttons, i);
        save();
        onChange?.(i);
      }),
  );
}
function bookmark(i: number, key: string) {
  const b = btn(i);
  const draw = () => {
    const saved = v[key] === "1";
    const icon = b.querySelector(".material-symbols-outlined") || b;
    icon.textContent = saved ? "bookmark" : "bookmark_border";
    icon.classList.toggle("icon-filled", saved);
    b.setAttribute("aria-pressed", String(saved));
    b.setAttribute(
      "aria-label",
      saved ? t("Unsave", "जतन रद्द करा") : t("Save", "जतन करा"),
    );
  };
  draw();
  b.onclick = () => {
    v[key] = v[key] === "1" ? "0" : "1";
    save();
    draw();
  };
}
function catalog() {
  const cards = all<HTMLElement>("main section:last-of-type .rounded-card");
  const names = all("main h3");
  const rate = q("#rate-preview"),
    initial = rate.textContent;
  const name = node("input", "", "extra");
  name.placeholder = t("Service", "सेवा");
  rate.before(name);
  const change = (i: number) =>
    (rate.textContent = i ? t("Quote on request", "विनंतीनुसार दर") : initial);
  group("pricing", 0, 2, change);
  change(Number(v.pricing || 0));
  let current = 0;
  function edit(i: number) {
    current = i;
    name.value = names[i].textContent || "";
  }
  names.forEach((el, i) => {
    if (v["service" + i]) el.textContent = v["service" + i];
    btn(i ? 6 : 4).onclick = () => {
      edit(i);
      name.focus();
    };
  });
  edit(0);
  const reorder = () => {
    if (cards.length === 2)
      cards[0].parentElement!.append(
        ...(v.reverse === "1" ? [cards[1], cards[0]] : cards),
      );
  };
  reorder();
  btn(3).onclick = btn(5).onclick = () => {
    v.reverse = v.reverse === "1" ? "0" : "1";
    reorder();
    save();
  };
  btn(2).onclick = () => {
    if (!name.value.trim()) return name.focus();
    names[current].textContent = v["service" + current] = name.value.trim();
    save();
    toast();
  };
}
export function actions(id: Route) {
  const pending = t("Pending review", "तपासणी बाकी");
  const decisions = (key: string, start: number, n: number) =>
    group(key, start, n, (i) => toast(btn(i + start).innerText + " ✓"));
  for (const a of all<HTMLAnchorElement>('a[href="#E05"]'))
    a.onclick = () => {
      v.shared = id;
    };
  if (id.startsWith("H") && id !== "H01D") {
    if (id === "H01") btn(0).onclick = () => go("L01");
    all("button").forEach((b, i) => {
      if (b.getAttribute("aria-label") === t("Save", "जतन करा"))
        bookmark(i, id + i);
    });
  }
  switch (id) {
    case "D02": {
      const labels = all("label");
      labels[1].querySelector(".font-title")!.textContent = "English";
      labels[1].querySelector(".font-body")!.textContent = t(
        "Menus and buttons in English",
        "मेनू आणि बटणे इंग्रजीत दिसतील",
      );
      break;
    }
    case "B04":
      bookmark(0, "book");
      btn(1).onclick = () => (q("#originalNote").hidden = false);
      break;
    case "ED02":
      if (v.completed) {
        const progress = all("span").find(
          (s) =>
            s.textContent?.trim() ===
            t("1 of 3 lessons complete", "३ पैकी १ पाठ पूर्ण"),
        );
        if (progress)
          progress.textContent = t(
            "2 of 3 lessons complete",
            "३ पैकी २ पाठ पूर्ण",
          );
      }
      toggle(
        "offline",
        btn(0),
        t("Available offline", "ऑफलाइन उपलब्ध"),
        t("Save offline", "ऑफलाइन जतन करा"),
      );
      break;
    case "ED03": {
      bookmark(0, "lesson");
      const format = () =>
        all("#reader-article p").forEach((p) => {
          p.style.fontSize = v.font === "1" ? "21px" : "16px";
          p.style.lineHeight = v.wide === "1" ? "2.1" : "1.55";
        });
      group("font", 1, 2, format);
      format();
      btn(3).onclick = () => {
        v.wide = v.wide === "1" ? "0" : "1";
        format();
        save();
      };
      break;
    }
    case "ED04": {
      const options = all(".quiz-opt"),
        box = q("#explanation-box");
      function answer(n: number) {
        box.hidden = n < 0;
        options.forEach((el, i) => {
          el.setAttribute("aria-checked", String(i === n));
          el.style.background =
            i === n ? (i === 1 ? "#e6f4ec" : "#ffedea") : "white";
          el.style.border =
            "1px solid " +
            (i === n ? (i === 1 ? "#1b6b46" : "#ba1a1a") : "#c8c6c1");
          const icon = el.querySelector(".material-symbols-outlined");
          if (icon)
            icon.textContent =
              i === n ? "radio_button_checked" : "radio_button_unchecked";
        });
        if (n >= 0)
          toast(
            n === 1 ? t("Correct", "बरोबर") : t("Try again", "पुन्हा प्रयत्न करा"),
          );
      }
      answer(-1);
      options.forEach((el, i) => (el.onclick = () => answer(i)));
      btn(3).onclick = () => answer(-1);
      link(1).onclick = () => {
        v.completed = "1";
        save();
      };
      break;
    }
    case "ED05": {
      const selects = all<HTMLSelectElement>("select");
      const update = () => {
        const subject = selects[2].selectedIndex;
        const section = all("main section")[1];
        if (!section) return;
        const label = selects.map((x) => x.selectedOptions[0].text).join(" · ");
        let result = q("#study");
        if (!result) {
          result = note("", section);
          result.id = "study";
        }
        result.textContent = label;
        for (const child of Array.from(section.children) as HTMLElement[])
          if (child !== result) child.hidden = subject !== 0;
        if (subject)
          result.textContent +=
            "\n" +
            (subject === 1
              ? t(
                  "Water cycle · Draw evaporation, condensation and rain in sequence.",
                  "जलचक्र · बाष्पीभवन, संघनन आणि पाऊस क्रमाने दाखवा.",
                )
              : t(
                  "Write five sentences describing your village in Marathi.",
                  "तुमच्या गावाचे वर्णन पाच वाक्यांत लिहा.",
                ));
      };
      selects.forEach((s) => (s.onchange = update));
      update();
      break;
    }
    case "ED06":
      bookmark(0, "guide");
      break;
    case "CM03":
      {
        const mute = () =>
          (q("#mute-icon").textContent =
            v.mute === "1" ? "notifications_off" : "notifications_active");
        mute();
        btn(0).onclick = () => {
          v.mute = v.mute === "1" ? "0" : "1";
          mute();
          save();
        };
      }
      toggle("meeting", btn(1), t("Attending ✓", "सहभागी ✓"));
      break;
    case "CM04":
      group("postType", 0, 2);
      btn(2).onclick = () => {
        if (
          !field("help-body").value.trim() ||
          !field("help-topic").value.trim()
        )
          return;
        const box = q("#submitted-notice");
        box.hidden = false;
        box.scrollIntoView();
        toast(pending);
      };
      break;
    case "CM05":
      toggle("resolved", btn(0), t("Resolved ✓", "सोडवले ✓"));
      toggle("block", btn(1), t("Unblock", "ब्लॉक काढा"));
      break;
    case "BL02":
      catalog();
      break;
    case "BL03":
      bookmark(0, "professional");
      btn(1).onclick = () => share(id);
      break;
    case "BL05":
      group("leadAction", 3, 3, (i) => {
        v.lead = i ? "2" : "1";
        save();
        btn(Number(v.lead)).click();
        toast();
      });
      break;
    case "BL06":
      decisions("feedback", 0, 2);
      break;
    case "VB02":
      bookmark(0, "sunita");
      bookmark(1, "ramesh");
      btn(2).onclick = () => go("VG02");
      break;
    case "VB03":
      btn(0).onclick = () => go("VB07");
      break;
    case "VB04":
      group("businessType", 0, 2);
      break;
    case "VB08":
      decisions("contactDecision", 2, 3);
      btn(5).onclick = () =>
        toast(t("Demo · Calling is unavailable", "नमुना · कॉल उपलब्ध नाही"));
      break;
    case "VB09":
      toggle("paused", btn(0), t("Resume listing", "नोंदणी पुन्हा सुरू करा"));
      break;
    case "VG03":
      decisions("moderateEvent", 0, 3);
      decisions("moderateListing", 3, 3);
      break;
    case "VE06":
      btn(3).onclick = () => share("VE02", true);
      break;
    case "E01":
      btn(0).onclick = btn(2).onclick = () => {
        v.shared = id;
        go("E05");
      };
      btn(1).onclick = () => go(v.reminder ? "E03" : "E02");
      if (v.reminder)
        q("#reminderText").textContent = t("Reminder active", "स्मरणपत्र सक्रिय");
      break;
    case "E02":
      link(1).onclick = () => {
        delete v.removed;
        v.reminder = String(
          all<HTMLInputElement>("input").findIndex((i) => i.checked) + 1,
        );
        save();
      };
      break;
    case "E03":
      {
        const time = q("[role=dialog] p.tabular-nums");
        if (time && v.reminder && v.reminder !== "2") {
          time.textContent =
            v.reminder === "1"
              ? t("17 Jan 2027 · 8 AM IST", "१७ जाने २०२७ · स. ८")
              : t("15 Jan 2027 · 9 AM IST", "१५ जाने २०२७ · स. ९");
          time.nextElementSibling!.textContent =
            v.reminder === "1"
              ? t("1 hour before", "१ तास आधी")
              : t("2 days before", "२ दिवस आधी");
        }
      }
      link(2).onclick = () => {
        delete v.reminder;
        v.removed = "1";
        save();
      };
      break;
    case "E04":
      btn(0).onclick = () => {
        q("#permStatus").textContent = t(
          "Demo · Device alerts are off",
          "नमुना · डिव्हाइस सूचना बंद आहेत",
        );
      };
      break;
    case "E05": {
      const source = (v.shared || "E01") as Route;
      link(0).href = link(1).href = "#" + source;
      q("[role=dialog] p.truncate").textContent =
        title(source) + " · #" + source;
      all("button").forEach(
        (b, i) => (b.onclick = () => share(source, i === 0)),
      );
      break;
    }
    case "E06":
      group("reportType", 0, 4);
      break;
    case "T01":
      link(1).href =
        "https://www.google.com/maps/search/?api=1&query=Triratna+Buddha+Vihara+Indora+Nagpur";
      btn(0).onclick = () => share(id);
      btn(1).onclick = () => go(v.follow ? "T03" : "T02");
      if (v.follow)
        q("#followLabel").textContent = t("Following", "अनुसरण करत आहे");
      break;
    case "T02":
      link(1).onclick = () => {
        v.follow = "1";
        save();
      };
      break;
    case "T03":
      link(1).onclick = () => {
        delete v.follow;
        save();
      };
      break;
    case "P02":
      toggle("unmuted", btn(0), t("Mute", "मूक करा"));
      break;
    case "N01": {
      const read = all("header span,header p,header div").find(
        (e) => e.textContent?.trim() === t("Mark all read", "सर्व वाचले"),
      );
      if (read) {
        const b = node("button", read.innerText, read.className);
        read.replaceWith(b);
        b.onclick = () => {
          v.read = "1";
          save();
          b.textContent = "✓";
          all(".bg-marigold").forEach((x) => (x.hidden = true));
        };
        if (v.read) b.click();
      }
      break;
    }
    case "V01":
      if (v.removed) {
        link(1).hidden = true;
        q("main h2").nextElementSibling!.textContent = t(
          "1 scheduled",
          "१ नियोजित",
        );
      }
      for (const [k, r] of Object.entries({
        lesson: "ED03",
        guide: "ED06",
        professional: "BL03",
        book: "B04",
        sunita: "VB03",
        ramesh: "VB03",
        offline: "ED02",
      }))
        if (v[k] === "1") extra(r as Route);
      break;
    case "F06":
      btn(0).onclick = () => go("F08");
      if (v.invite)
        note(
          v.invite === "1"
            ? t("Access revoked", "प्रवेश रद्द")
            : t("Link replaced", "दुवा बदलला"),
        );
      break;
    case "F07":
      decisions("guest", 0, 2);
      break;
    case "F08":
      link(1).onclick = () => {
        v.invite = q<HTMLInputElement>("input").checked ? "0" : "1";
        save();
      };
      break;
    case "G02":
      decisions("rsvp", 0, 2);
      break;
    case "M06":
      btn(0).onclick = () => share("E01", true);
      break;
    case "M09":
      btn(0).onclick = () => (q("#dismissBox1").hidden = false);
      btn(1).onclick = () => {
        q("#dismissBox1").hidden = true;
        toast();
      };
      btn(2).onclick = () => (q("#escalateNote2").hidden = false);
      break;
    case "W05":
      group("safety", 0, 3, () => (q("#safetyFeedback").hidden = false));
      break;
    case "W06":
      group("duplicate", 3, 2, (i) => {
        v.pair = i ? "1" : "2";
        save();
        q("#dupFeedback").hidden = false;
        toast();
      });
      break;
    case "W07":
      toggle("revoked", btn(0), t("Reactivate", "पुन्हा सक्रिय करा"));
      break;
  }
}
