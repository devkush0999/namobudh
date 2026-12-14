import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";
const ids = Object.keys(JSON.parse(fs.readFileSync("src/titles.json")));
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(3500);
  let current = "";
  page.on("pageerror", (e) => {
    errors.push([current, e.message]);
    console.log(e.message.slice(0, 200));
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.log(current, m.text().slice(0, 125));
  });
  const root = path.resolve("dist");
  await page.route("http://localhost/**", async (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname);
    const file = path.resolve(root, "." + (p === "/" ? "/index.html" : p));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file))
      return route.abort();
    return route.fulfill({ path: file });
  });
  const test = (id) => page.getByTestId(id);
  async function open(id) {
    current = id;
    await page.evaluate((r) => {
      history.pushState(null, "", "#" + r);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }, id);
    await test("screen-" + id).waitFor();
  }
  const click = async (id) => test(id).click();
  const link = async (i, r) => {
    await click("link-" + i);
    await test("screen-" + r).waitFor();
    current = r;
  };
  await page.goto("http://localhost/");
  await test("screen-H01D").waitFor({ timeout: 10000 });
  for (const lang of ["mr", "en"]) {
    await page.evaluate(() => document.fonts.ready);
    for (const id of ids) {
      await open(id);
      const result = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        txt: document.body.innerText.slice(0, 15),
      }));
      if (result.width > 392 || !result.txt) errors.push([id, lang, result]);
      if (
        [
          "H01D",
          "JP03",
          "BL01",
          "CM01",
          "ED01",
          "D02",
          "P01",
          "VE04",
          "W02",
        ].includes(id)
      ) {
        await page.waitForTimeout(120);
        await page.screenshot({ path: "dist/" + id + lang + ".png" });
      }
    }
    await open("H01D");
    if (lang === "mr") await click("language");
  }
  console.log(
    ids.length * 2,
    "language / screen render checks",
    errors.slice(0, 10),
  );
  assert.deepEqual(errors, []);
  await link(7, "JP01");
  await click("action-1");
  await link(3, "JP02");
  await click("action-3");
  await link(1, "JP03");
  await click("count");
  await click("count");
  await click("undo");
  assert.equal(await test("progress").innerText(), "1 / 3");
  await click("pause");
  await link(1, "JP03");
  await click("finish");
  await test("screen-JP05").waitFor();
  assert.match(await page.innerText("body"), /1\/3/);
  await open("H01D");
  await link(8, "ED01");
  await link(2, "ED02");
  await link(1, "ED03");
  await link(2, "ED04");
  await click("action-1");
  await open("H01D");
  await link(9, "CM01");
  await link(4, "CM04");
  await click("action-2");
  await open("VE04");
  await test("field-0").fill("Village Learning Day");
  await link(1, "VE05");
  assert.match(await page.innerText("body"), /Village Learning Day/);
  await link(3, "VE06");
  await open("VG03");
  await click("action-0");
  await open("VE01");
  assert.match(await page.innerText("body"), /Village Learning Day/);
  await link(2, "VE02");
  await link(3, "VE03");
  await link(3, "VE02");
  await open("H01D");
  await link(10, "BL01");
  await link(1, "VB04");
  await test("field-0").fill("New provider");
  await link(1, "VB05");
  await link(1, "VB06");
  assert.match(await page.innerText("body"), /New provider/);
  await page.getByRole("checkbox").first().click();
  await link(3, "VB09");
  await open("VG03");
  await click("action-3");
  await open("BL01");
  assert.match(await page.innerText("body"), /New provider/);
  await open("A01");
  await link(1, "A02");
  await link(1, "P01");
  await open("ED02");
  await link(4, "ED03");
  assert.match(await page.innerText("body"), /Five Precepts/);
  await open("BL01");
  await test("field-0").fill("Pravin");
  assert.match(await page.innerText("body"), /Pravin/);
  assert.doesNotMatch(await page.innerText("body"), /Sunita Tailors/);
  await open("D02");
  await page.getByRole("radio").first().click();
  await link(1, "H01D");
  await page.reload();
  await test("screen-H01D").waitFor();
  assert.equal(await page.getAttribute("html", "lang"), "mr");
  await open("JP05");
  assert.match(await page.innerText("body"), /१\/३/);
  assert.deepEqual(errors, []);
  console.log("Interactions and persistence passed");
} finally {
  await browser.close();
}
