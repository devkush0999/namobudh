import {
  all,
  btn,
  choose,
  toast,
  digits,
  extra,
  field,
  go,
  link,
  node,
  note,
  q,
  save,
  t,
  toggle,
  v,
  type Route,
} from "./ui";
function calendar() {
  const grid = q(".grid-cols-7.tabular-nums"),
    month = btn(0).nextElementSibling!,
    day = q("main h2"),
    summary = day.nextElementSibling!;
  const date = new Date(2027, 0, 17);
  const render = () => {
    const y = date.getFullYear(),
      m = date.getMonth(),
      locale = t("en-IN", "mr-IN");
    month.textContent = date.toLocaleDateString(locale, {
      month: "long",
      year: "numeric",
    });
    day.textContent = date.toLocaleDateString(locale, { dateStyle: "full" });
    const active = y === 2027 && m === 0 && date.getDate() === 17;
    let count = 0;
    for (let i = 1; i <= 2; i++) {
      const visible =
        active &&
        (!v.filters ||
          v.filters
            .split(",")
            .every((x) =>
              i === 1
                ? ["0", "1", "3", "6", "9"].includes(x)
                : ["0", "2", "7", "10"].includes(x),
            ));
      link(i).hidden = !visible;
      if (visible) count++;
    }
    summary.textContent = digits(count) + t(" events", " कार्यक्रम");
    grid.replaceChildren();
    for (let i = 1; i <= new Date(y, m + 1, 0).getDate(); i++) {
      const b = node("button", digits(i), "w-9 h-9 rounded-full mx-auto");
      if (i === 1)
        b.style.gridColumnStart = String(new Date(y, m, 1).getDay() + 1);
      if (i === date.getDate()) b.classList.add("chosen");
      if (i === 17 && m === 0 && y === 2027)
        b.style.boxShadow = "inset 0 -3px #e9a834";
      b.onclick = () => {
        date.setDate(i);
        render();
      };
      grid.append(b);
    }
  };
  btn(0).onclick = () => {
    date.setMonth(date.getMonth() - 1, 1);
    render();
  };
  btn(1).onclick = () => {
    date.setMonth(date.getMonth() + 1, 1);
    render();
  };
  extra("C02", grid.parentElement!, t("Filters", "गाळणी"));
  render();
}
const filters: Partial<Record<Route, string>> = {
  B03: ".book-item",
  S01: 'main a[href="#T01"]',
  BL01: 'main a[href="#BL03"]',
  VB01: 'main a[href="#VB03"],main a[href="#VB02"]',
  VG02: "article",
  CM01: ".circle-card",
  VE01: "article",
  VE06: "article",
  VB08: "article",
  W03: "tbody tr",
  W08: "tbody tr",
  W06: "main section:last-of-type",
  BL05: "main section",
};
export function discovery(id: Route) {
  if (id === "C01") calendar();
  if (id === "C02") {
    const selected = new Set(
      (v.filters || "").split(",").filter(Boolean).map(Number),
    );
    for (const group of [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [9, 10],
    ]) {
      const buttons = group.map(btn);
      const update = () =>
        choose(
          buttons,
          group.findIndex((i) => selected.has(i)),
        );
      update();
      for (const i of group)
        btn(i).onclick = () => {
          const active = selected.has(i);
          group.forEach((j) => selected.delete(j));
          if (!active) selected.add(i);
          update();
        };
    }
    link(1).onclick = () => {
      delete v.filters;
      save();
    };
    link(2).onclick = () => {
      v.filters = [...selected].join(",");
      save();
    };
  }
  if (id.startsWith("H") && field("home-search")) {
    const search = field("home-search");
    const submit = () => {
      v.query = search.value;
      go("S01");
    };
    search.onkeydown = (e) => {
      if (e.key === "Enter") submit();
    };
    q('a[href="#S01"]').onclick = submit;
  }
  if (id === "S01") {
    field("search-results-input").value = v.query || "";
    field("search-results-input").placeholder = t(
      "Find a vihara",
      "विहार शोधा",
    );
    delete v.query;
    btn(4).onclick = () => go("S02");
  }
  if (id === "VB01") btn(0).onclick = () => go("VG02");
  if (id === "VG02") {
    for (const i of [0, 1]) {
      toggle(
        "followVillage" + i,
        btn(i),
        t("Following", "अनुसरण करत आहे"),
        t("Add village", "गाव जोडा"),
      );
      link(i + 1).onclick = () => {
        v.village = String(i + 1);
        save();
      };
    }
  }
  if (id === "VE06")
    btn(4).onclick = () => {
      if (confirm(t("Cancel this event?", "कार्यक्रम रद्द करायचा?"))) {
        v.cancelled = "1";
        save();
        btn(4).closest("article")!.hidden = true;
      }
    };
  if (id === "CM02")
    link(1).onclick = () => {
      v.member = "1";
      save();
      toast(t("Request pending", "विनंती प्रलंबित"));
    };
  if (id === "CM03" && v.member)
    note(t("Membership request pending", "सदस्यत्व विनंती प्रलंबित"));
  if (id === "VB08")
    btn(6).onclick = () => {
      v.withdrawn = "1";
      save();
      btn(6).closest("article")!.hidden = true;
    };
  const selector = filters[id];
  if (!selector) return;
  const cards = all(selector);
  const search = q<HTMLInputElement>("input[type=search]");
  const selectors = all<HTMLSelectElement>("select");
  const empty = node("p", t("No matches", "निकाल नाहीत"), "note");
  if (cards.length) cards[0].parentElement!.after(empty);
  let tab = 0,
    category = -1;
  const render = () => {
    const term = search?.value.toLowerCase().trim() || "";
    cards.forEach((card, i) => {
      let visible = card.textContent!.toLowerCase().includes(term);
      switch (id) {
        case "B03":
          visible &&=
            tab === 0 ||
            card.dataset[tab === 1 ? "saved" : "reading"] === "true";
          break;
        case "BL01":
          visible &&=
            (category < 0 || category === i) &&
            (tab === 0 || (tab === 1 ? i > 0 : i === 0));
          break;
        case "CM01":
          visible &&= !tab || !i;
          break;
        case "VE01":
          visible &&=
            tab === 0 ||
            (tab === 3 && v["joined" + i] === "1") ||
            (tab === 2 && i === 0);
          break;
        case "VE06":
          visible &&= i === tab && (!v.cancelled || i !== 0);
          break;
        case "VB08":
          visible &&= tab === 0 ? i < 2 : i === 2 && !v.withdrawn;
          break;
        case "S01":
          visible &&= !tab || i === [0, 0, 1, 3][tab];
          break;
        case "VG02":
          visible &&=
            !selectors[0].selectedIndex &&
            (!selectors[1].selectedIndex ||
              selectors[1].selectedIndex === i + 1);
          break;
        case "BL05":
          visible &&= tab === Number(v.lead || 0);
          break;
        case "W03":
          visible &&=
            (!tab || (tab === 2) === (i % 2 === 1)) &&
            (!selectors[1]?.selectedIndex ||
              card.innerText.includes(selectors[1].selectedOptions[0].text));
          break;
        case "W06":
          visible &&= tab === Number(v.pair || 0);
          break;
      }
      card.hidden = !visible;
    });
    empty.hidden = cards.some((c) => !c.hidden);
  };
  if (search) search.oninput = render;
  selectors.forEach((s) => (s.onchange = render));
  const count =
    (
      {
        B03: 3,
        BL01: 3,
        S01: 4,
        CM01: 2,
        VE01: 4,
        VE06: 3,
        VB08: 2,
        W03: 3,
        W06: 3,
        BL05: 3,
      } as Partial<Record<Route, number>>
    )[id] || 0;
  const tabs = all("button").slice(0, count);
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        tab = i;
        choose(tabs, i);
        render();
      }),
  );
  if (id === "BL01") {
    const categories = all(".grid-cols-3 > div");
    categories.forEach((el, i) => {
      const b = node("button", "", el.className);
      b.replaceChildren(...el.childNodes);
      el.replaceWith(b);
      b.onclick = () => {
        category = category === i ? -1 : i;
        all(".grid-cols-3 > button").forEach((x, j) => {
          x.style.background = j === category ? "#ffeeda" : "white";
          x.style.borderColor = j === category ? "#e9a834" : "#e4e2dd";
        });
        render();
      };
    });
  }
  render();
}
