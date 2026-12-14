import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const titles = JSON.parse(fs.readFileSync("src/titles.json"));
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  let screen = "";
  const errors = [];
  page.on("pageerror", (e) =>
    errors.push(screen + " " + e.stack?.slice(0, 180)),
  );
  page.on("dialog", (d) => d.accept());
  await page.goto(new URL("dist/index.html", import.meta.url).href);
  await page.evaluate(() => document.fonts.ready);
  async function open(id) {
    screen = id;
    await page.evaluate(async (id) => {
      if (location.hash === "#" + id) return;
      await new Promise((resolve) => {
        window.addEventListener("hashchange", resolve, { once: true });
        location.hash = id;
      });
    }, id);
  }
  for (const lang of ["mr", "en"]) {
    for (const id in titles) {
      await open(id);
      const issues = await page.evaluate(
        async ({ id, lang, titles }) => {
          const e = [];
          await Promise.all(
            [...document.images].map((i) =>
              i.decode().catch(() => e.push("broken image")),
            ),
          );
          if (
            document.querySelector("#app").dataset.screen !== id ||
            !document.body.innerText.trim()
          )
            e.push("mount");
          if (document.documentElement.lang !== lang) e.push("locale");
          if (
            !id.startsWith("W") &&
            document.documentElement.scrollWidth > innerWidth + 2
          )
            e.push("width " + document.documentElement.scrollWidth);
          const untranslated = document.body.innerText.match(/[ऀ-ॣ]{2,}/g);
          if (lang === "en" && untranslated?.some((x) => x !== "मराठी"))
            e.push(untranslated.slice(0, 4).join(" "));
          for (const a of document.querySelectorAll("a"))
            if (!titles[a.hash.slice(1)] && !a.href.startsWith("https:"))
              e.push(a.getAttribute("href"));
          return e;
        },
        { id, lang, titles },
      );
      if (issues.length) errors.push(id + " " + lang + " " + issues.join(","));
      if (["H01D", "JP03", "VE01", "BL01", "D02", "ED01", "CM01"].includes(id))
        await page.screenshot({
          path: "dist/" + id + lang + ".png",
          fullPage: true,
        });
    }
    if (lang === "mr") {
      await page.keyboard.press("Alt+l");
      await page.waitForFunction(() => document.documentElement.lang === "en");
    }
  }
  console.log("Rendered", Object.keys(titles).length * 2, "screens", errors);
  assert.equal(errors.length, 0);
  const click = async (selector) => page.click(selector, { timeout: 2000 });
  const action = (i) => click('[data-action="' + i + '"]');
  const follow = async (i, id) => {
    await click('[data-link="' + i + '"]');
    await page.waitForSelector('[data-screen="' + id + '"]', { timeout: 2000 });
  };
  await open("H01D");
  await follow(7, "JP01");
  await action(1);
  await follow(3, "JP02");
  await action(3);
  await follow(1, "JP03");
  await action(0);
  await action(0);
  await action(1);
  assert.equal(await page.innerText("#count-display"), "1 / 3");
  await follow(1, "JP04");
  await follow(1, "JP03");
  await follow(2, "JP05");
  assert.match(await page.innerText("#history-list"), /1\/3/);
  await open("H01D");
  await follow(8, "ED01");
  await follow(2, "ED02");
  await action(0);
  await follow(1, "ED03");
  await action(2);
  await follow(2, "ED04");
  await action(1);
  assert.ok(await page.isVisible("#explanation-box"));
  await open("H01D");
  await follow(9, "CM01");
  await action(1);
  await follow(4, "CM04");
  await action(2);
  assert.ok(await page.isVisible("#submitted-notice"));
  await open("VE04");
  await page.fill("#evTitle", "Village Learning Day");
  await follow(1, "VE05");
  assert.match(await page.innerText("main"), /Village Learning Day/);
  await follow(3, "VE06");
  await open("VE01");
  await follow(2, "VE02");
  await follow(3, "VE03");
  await follow(3, "VE02");
  await open("H01D");
  await follow(10, "BL01");
  await follow(1, "VB04");
  await page.fill("#dispName", "Tester");
  await follow(1, "VB05");
  await follow(1, "VB06");
  assert.match(await page.innerText("main"), /Tester/);
  await click("input[type=checkbox]");
  await follow(3, "VB09");
  await open("BL03");
  await follow(1, "BL04");
  await follow(1, "BL06");
  await open("E01");
  await action(1);
  await follow(1, "E03");
  await follow(2, "E01");
  await open("C01");
  await action(1);
  assert.match(await page.innerText("main"), /February/);
  await open("VE01");
  await follow(3, "VE02");
  assert.match(await page.innerText("main"), /sports/i);
  await follow(3, "VE03");
  await open("VG03");
  await action(0);
  await action(3);
  await open("VE01");
  assert.match(await page.innerText("main"), /Village Learning Day/);
  await open("BL01");
  assert.match(await page.innerText("main"), /Tester/);
  await follow(5, "BL03");
  assert.match(await page.innerText("header"), /Pravin/);
  await follow(1, "BL04");
  await follow(1, "BL06");
  await open("A01");
  await follow(1, "A02");
  await follow(1, "P01");
  await open("W01");
  await action(0);
  await page.waitForSelector('[data-screen="W02"]', { timeout: 2000 });
  for (const width of [320, 430, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const id in titles) {
      if (id.startsWith("W") !== (width === 1440)) continue;
      await open(id);
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      if (w > width + 2) errors.push(id + " " + width + " overflow " + w);
    }
  }
  console.log("Responsive checks", errors);
  assert.deepEqual(errors, []);
  await page.setViewportSize({ width: 390, height: 844 });
  await open("D02");
  await click('[data-field="0"]');
  await follow(1, "H01D");
  assert.equal(await page.getAttribute("html", "lang"), "mr");
  await page.reload();
  await page.waitForSelector('[data-screen="H01D"]');
  await open("JP05");
  assert.match(await page.innerText("#history-list"), /१\/३/);
  assert.deepEqual(errors, []);
  console.log("Interaction tests passed");
} finally {
  await browser.close();
}
