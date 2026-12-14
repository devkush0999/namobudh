import "./style.css";
import { village } from "./village";
import {
  all,
  app,
  changeLanguage,
  directory,
  extra,
  link,
  localize,
  node,
  panel,
  q,
  save,
  state,
  t,
  title,
  titles,
  v,
  type Route,
} from "./ui";
import { practice } from "./practice";
import { forms } from "./forms";
import { actions } from "./actions";
import { discovery } from "./discovery";
const screens = import.meta.glob<string>("./screens/*.html", {
  eager: true,
  query: "?raw",
  import: "default",
});
const images = import.meta.glob<string>("./photo*.{jpg,png}", {
  eager: true,
  import: "default",
});
const shortcuts: Partial<Record<Route, Route[]>> = {
  P01: ["VG01", "VE06", "VB09", "F01", "M01", "M02", "VG03", "W01"],
  F06: ["F07", "G01"],
  G01: ["G02", "G03"],
  VB09: ["BL02", "BL05"],
  BL01: ["VB01", "VB09"],
  VE01: ["VE06"],
  E01: ["E06"],
  P02: ["E04"],
  CM01: ["VG01"],
  W01: ["H01D"],
  V01: ["JP05", "B03", "VB08"],
};
function render() {
  panel.close();
  const hash = location.hash.slice(1);
  const id = Object.hasOwn(titles, hash) ? (hash as Route) : "H01D";
  document.documentElement.lang = state.language;
  document.title = title(id) + " · Namo Budha";
  app.className = id.startsWith("W") ? "staff" : "";
  app.dataset.screen = id;
  app.innerHTML = screens["./screens/" + id + ".html"];
  for (const img of all<HTMLImageElement>("img")) {
    img.src =
      images[
        "./photo" +
          img.dataset.photo +
          (img.dataset.photo === "17" ? ".png" : ".jpg")
      ];
    img.alt ||= "";
  }
  localize();
  for (const r of shortcuts[id] || [])
    extra(r, q("main") || q("form") || q("section") || app);
  if (id.startsWith("W") && q("nav") && !q('nav a[href="#W09"]'))
    for (const r of ["W06", "W07", "W08", "W09"] as const) extra(r, q("nav"));
  if (id === "H01D") {
    const lang = node(
      "button",
      t("मराठी", "EN"),
      "font-label text-label-md text-primary shrink-0",
    );
    lang.onclick = changeLanguage;
    link(0).before(lang);
    if (Number(v.district))
      link(0).children[1].textContent = [
        t("Nagpur", "नागपूर"),
        t("North", "उत्तर"),
        t("West", "पश्चिम"),
        t("Kamptee", "कामठी"),
      ][Number(v.district)];
    const search = node(
      "a",
      "search",
      "material-symbols-outlined text-primary text-title-lg",
    );
    search.href = "#S01";
    search.setAttribute("aria-label", title("S01"));
    link(1).before(search);
    if (v.village === "2") {
      const place = link(2).querySelector(".font-title");
      if (place) place.textContent = t("Songaon · Hingna", "सोनगाव · हिंगणा");
    }
    if (v.read) link(1).querySelector(".bg-marigold")?.remove();
  }
  if (id === "P01") {
    const menu = node("button", t("All 107 screens", "सर्व १०७ स्क्रीन"), "extra");
    menu.onclick = directory;
    q("main").append(menu);
  }
  forms(id);
  practice(id);
  actions(id);
  village(id);
  discovery(id);
  app
    .querySelectorAll<HTMLAnchorElement>('a[href^="https://"]')
    .forEach((a) => {
      a.rel = "noopener noreferrer";
      a.target = "_blank";
    });
  window.scrollTo(0, 0);
}
window.addEventListener("keydown", (e) => {
  if (e.altKey && e.key === "k") directory();
  if (e.altKey && e.key === "l") changeLanguage();
});
window.addEventListener("hashchange", render);
window.addEventListener("pagehide", save);
render();
