import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(3500);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const origin = "http://localhost:4321";
  const dist = path.resolve("dist");
  const paths = [
    ...readFileSync("dist/sitemap.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g),
  ].map((m) => new URL(m[1]).pathname);
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const file = path.resolve(
      dist,
      "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""),
    );
    if (url.origin !== origin || !file.startsWith(dist + path.sep))
      return route.abort();
    return route.fulfill({ path: file });
  });
  for (const width of [1440, 390, 320, 1024, 768]) {
    await page.setViewportSize({ width, height: 960 });
    for (const p of width === 320 ? paths : ["/", "/mr/"]) {
      await page.goto(origin + p);
      await page.evaluate(() => document.fonts.ready);
      if (process.env.SHOTS && p === "/" && [1440, 390].includes(width))
        await page.screenshot({ path: "shot" + width + ".jpg" });
      const issues = await page.evaluate((paths) => {
        const bad = [...document.querySelectorAll('a[href^="/"]')]
          .map((a) => a.pathname)
          .filter((p) => !paths.includes(p) && !p.endsWith(".xml"));
        if (document.documentElement.scrollWidth > innerWidth)
          bad.push("overflow " + document.documentElement.scrollWidth);
        if (!document.querySelector("link[rel=canonical]"))
          bad.push("missing canonical");
        return bad;
      }, paths);
      if (issues.length) errors.push([width, p, issues]);
    }
  }
  await page.goto(origin);
  await page.click(".arrows button:last-child");
  await page
    .getByText("Pause for a breath.", { exact: false })
    .first()
    .waitFor();
  await page.click("#menu");
  await page.click('nav a[href="/blog/"]');
  await page.click("#find");
  await page.fill("input[type=search]", "three mindful");
  await page.click("dialog a:visible");
  await page.click("summary");
  await page.click("details a");
  await page.waitForURL("**/mr/blog/three-breaths/");
  await page.click(".inlineApp");
  await page.waitForSelector('[data-panel="education"]:visible');
  for (const lang of ["en", "mr"]) {
    await page.goto(origin + (lang === "en" ? "/app/" : "/mr/app/"));
    for (const key of [
      "chanting",
      "education",
      "events",
      "services",
      "library",
    ]) {
      await page.click('[data-feature="' + key + '"]');
      const panel = page.locator('[data-panel="' + key + '"]:visible');
      await panel.locator("img").evaluate((img) => img.decode());
      assert.equal(
        await panel.locator("a.open").getAttribute("href"),
        "namobudha://feature/" + key + "?lang=" + lang,
      );
    }
  }
  await page.goto(origin + "/get-involved/");
  await page.fill("input[name=name]", "Test User");
  await page.fill("input[name=email]", "test@example.com");
  await page.fill("textarea[name=message]", "Help with a reading circle");
  if ((await page.locator("form").getAttribute("data-live")) === "no") {
    await page.click("form button:not([type=button])");
    await page.waitForSelector("#draft textarea");
    assert.match(await page.inputValue("#draft textarea"), /reading circle/);
  }
  await page.goto(origin + "/naam-jaap/");
  await page.click('[data-goal="27"]');
  await page.click("#count");
  await page.reload();
  assert.equal(await page.innerText("#total"), "1");
  await page.click("#undo");
  await page.evaluate(() => {
    for (let i = 0; i < 27; i++) document.querySelector("#count").click();
  });
  assert.equal(await page.isDisabled("#count"), true);
  await page.click("#reset");
  assert.equal(await page.innerText("#total"), "0");
  for (const [url, items] of [
    [
      "/event-invitation/",
      ["Reading group", "Town hall", "2099-12-25T10:00", "East gate"],
    ],
    ["/mr/reading-notes/", ["ग्रंथ", "१२", "वाचन", "प्रश्न"]],
  ]) {
    await page.goto(origin + url);
    for (const [n, item] of items.entries())
      await page.fill("[name=item" + n + "]", item);
    await page.click("#make button.btn");
    await page.waitForSelector("#result");
    const message = await page.inputValue("#result textarea");
    assert.ok(message.includes(items[0]) && message.includes(items[3]));
    assert.equal(
      new URL(await page.getAttribute("#whatsapp", "href")).searchParams.get(
        "text",
      ),
      message,
    );
    await page.fill("[name=item0]", "Changed");
    assert.ok(await page.isHidden("#result"));
  }
  await page.goto(origin + "/blog/three-breaths/");
  await page.click("#saveArticle");
  await page.goto(origin + "/mr/blog/");
  await page.click("[data-filter=saved]");
  assert.equal(await page.locator(".card:visible").count(), 1);
  await page.goto(origin + "/app/");
  await page.click('[data-panel=chanting] a[href*="interest=launch"]');
  assert.match(await page.inputValue("textarea[name=message]"), /Email me/);

  assert.deepEqual(errors, []);
  console.log(
    "Navigation, search, language switch, form and layouts passed",
    paths.length,
  );
} finally {
  await browser.close();
}
