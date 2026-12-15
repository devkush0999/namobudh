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
  const serveExport = async (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname);
    const file = path.resolve(root, "." + (p === "/" ? "/index.html" : p));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file))
      return route.abort();
    return route.fulfill({ path: file });
  };
  await page.route("http://localhost/**", serveExport);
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
  await test("startup-splash")
    .getByRole("heading", { name: "Namo Budha" })
    .waitFor();
  await test("startup-splash").waitFor({ state: "detached" });
  await test("onboarding").waitFor();
  await page.getByRole("heading", { name: "नामजपासाठी वेळ काढा" }).waitFor();
  await click("onboarding-language");
  await page
    .getByRole("heading", { name: "Make time for Naam Jaap" })
    .waitFor();
  await click("onboarding-next");
  await page.getByRole("heading", { name: "Learn with Babasaheb" }).waitFor();
  await page.getByRole("button", { name: "Previous slide" }).click();
  await page
    .getByRole("heading", { name: "Make time for Naam Jaap" })
    .waitFor();
  const pager = test("onboarding-pager");
  const waitForSnap = (left) =>
    page.waitForFunction(
      (x) =>
        Math.abs(
          document.querySelector('[data-testid="onboarding-pager"]')
            .scrollLeft - x,
        ) < 2,
      left,
    );
  await waitForSnap(0);
  const dragSlide = async (distance) => {
    const box = await pager.boundingBox();
    await page.mouse.move(box.x + box.width * 0.75, box.y + 90);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.75 - distance, box.y + 90, {
      steps: 7,
    });
    await page.mouse.up();
  };
  await dragSlide(22);
  await waitForSnap(0);
  await dragSlide(220);
  await waitForSnap(390);
  await page.getByRole("heading", { name: "Learn with Babasaheb" }).waitFor();
  await click("onboarding-dot-practice");
  await waitForSnap(0);
  await pager.hover();
  await page.mouse.wheel(390, 0);
  await waitForSnap(390);
  await page.getByRole("heading", { name: "Learn with Babasaheb" }).waitFor();
  await click("onboarding-next");
  await page
    .getByRole("heading", { name: "Connect with your village" })
    .waitFor();
  await click("onboarding-next");
  await page.getByRole("heading", { name: "Find local services" }).waitFor();
  await click("onboarding-language");
  assert.match(await test("onboarding-progress").innerText(), /४/);
  await click("onboarding-sign-in");
  await test("screen-A01").waitFor();
  assert.equal(await test("screen-H01D").count(), 0);
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("namo.native.v1"))?.v
        ?.onboardingVersion === "1",
  );
  await page.reload();
  await test("screen-A01").waitFor();
  await test("auth-email").fill("demo@example.com");
  await test("auth-password").fill("sample-password");
  await click("auth-email-submit");
  await test("screen-H01D").waitFor({ timeout: 10000 });
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem("namo.native.v1"))?.v?.signed === "1",
  );
  await page.reload();
  await test("screen-H01D").waitFor();
  assert.equal(await test("onboarding").count(), 0);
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
  await page.setViewportSize({ width: 320, height: 760 });
  for (const id of ["A01", "A02", "B02", "B03"]) {
    await open(id);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      320,
      id,
    );
  }
  assert.equal(
    await test("action-0").evaluate(
      (button) => getComputedStyle(button).backgroundColor,
    ),
    "rgb(29, 64, 158)",
  );
  await test("field-0").fill("no matching book");
  await page.getByText("No reading guides here", { exact: true }).waitFor();
  await test("field-0").fill("");
  await page
    .getByText("The Buddha and His Dhamma", { exact: true })
    .first()
    .waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await open("H01D");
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
  await open("B03");
  await link(3, "B04");
  assert.match(await page.innerText("body"), /Who gets to choose their work/);
  await click("action-0");
  await link(0, "B03");
  await link(4, "B04");
  assert.match(await page.innerText("body"), /What keeps democracy alive/);
  await open("H01D");
  const card = (name) =>
    page.locator('[data-testid^="record-"]').filter({ hasText: name }).first();
  const act = async (name, label) =>
    card(name).getByText(label, { exact: true }).click();
  const fill = async (i, text) => test("field-" + i).fill(text);
  await link(9, "CM01");
  await link(4, "CM04");
  await fill(0, "Book exchange");
  await fill(1, "Looking for Marathi books");
  await click("action-2");
  await test("screen-CM01").waitFor();
  await open("VG03");
  await act("Book exchange", "Approve");
  await open("CM01");
  await act("Book exchange", "Book exchange");
  await card("Book exchange")
    .getByPlaceholder("Add a comment")
    .fill("Saturday morning");
  await act("Book exchange", "Post");
  await act("Book exchange", "Like ♡");
  await open("VE01");
  await link(1, "VE04");
  await fill(3, "Library");
  await fill(4, "2027-01-26");
  await fill(5, "17:30");
  await fill(7, "Village study meet");
  await test("field-0").fill("Village Learning Day");
  await link(1, "VE05");
  assert.match(await page.innerText("body"), /Village Learning Day/);
  await link(3, "VE06");
  await open("VG03");
  await act("Village Learning Day", "Approve");
  await open("VE01");
  await act("Village Learning Day", "Village Learning Day");
  await act("Village Learning Day", "Join event");
  await act("Village Learning Day", "Save");
  await link(1, "VE04");
  await fill(0, "Another event");
  await click("action-0");
  await test("screen-VE06").waitFor();
  await act("Another event", "Edit");
  await fill(0, "New draft");
  await click("action-0");
  await test("screen-VE06").waitFor();
  await act("New draft", "Delete");
  await page.getByText("Confirm", { exact: true }).click();
  await card("New draft").waitFor({ state: "detached" });
  await open("VE01");
  assert.match(await page.innerText("body"), /Village Learning Day/);
  await link(2, "VE02");
  await link(3, "VE03");
  await link(3, "VE02");
  await open("H01D");
  await link(10, "BL01");
  await link(1, "VB04");
  await test("field-0").fill("New provider");
  await fill(2, "Alterations");
  await fill(4, "Local services");
  await link(1, "VB05");
  await fill(2, "Weekdays");
  await fill(3, "10 AM - 4 PM");
  await link(1, "VB06");
  assert.match(await page.innerText("body"), /New provider/);
  await page.getByRole("checkbox").first().click();
  await link(3, "VB09");
  await open("VG03");
  await act("New provider", "Approve");
  await open("BL01");
  await act("New provider", "New provider");
  await card("New provider")
    .getByPlaceholder("Describe your request")
    .fill("Shirt fitting");
  await act("New provider", "Enquire");
  await open("VB09");
  await card("New provider")
    .getByPlaceholder("Price and availability")
    .fill("200 INR tomorrow");
  await act("New provider", "Reply");
  await open("P01");
  await page.getByText("Edit profile", { exact: true }).click();
  await page.getByPlaceholder("Display name").fill("Anita");
  await page.getByText("Save profile", { exact: true }).click();
  await open("BL01");
  assert.match(await page.innerText("body"), /New provider/);
  // Bilingual render checks above include both auth routes. Activity below
  // verifies the demo journeys in English and credential validation.
  await open("P01");
  await link(1, "P03");
  await link(1, "A01");
  await click("auth-email-submit");
  await page
    .getByText("Enter a valid email address.", { exact: true })
    .waitFor();
  await click("auth-email-mode");
  await test("auth-email").fill("demo@example.com");
  await test("auth-password").fill("sample-password");
  await test("auth-confirm-password").fill("different-password");
  await click("auth-email-submit");
  await page
    .getByText("The passwords need to match.", { exact: true })
    .waitFor();
  await test("auth-confirm-password").fill("sample-password");
  await click("auth-email-submit");
  await test("screen-H01D").waitFor();
  await open("P03");
  await link(1, "A01");
  await test("auth-email").fill("demo@example.com");
  await test("auth-password").fill("sample-password");
  await click("auth-email-submit");
  await test("screen-H01D").waitFor();
  for (const [provider, label] of [
    ["google", "Google"],
    ["apple", "Apple"],
  ]) {
    await open("A01");
    await click("auth-" + provider);
    await page
      .getByText("Try the " + label + " sign-in preview?", { exact: false })
      .waitFor();
    await page.getByText("Confirm", { exact: true }).click();
    await test("screen-H01D").waitFor();
  }
  await open("A01");
  await page.setViewportSize({ width: 320, height: 720 });
  await click("auth-method-phone");
  await click("link-1");
  await page
    .getByText("Enter a valid 10-digit Indian mobile number.", { exact: true })
    .waitFor();
  await test("auth-phone").fill("9876543210");
  await link(1, "A02");
  await page.getByText(/••••••3210/).waitFor();
  await test("auth-otp").fill("123456");
  await click("link-1");
  await page
    .getByText("Enter the six-digit demo code to continue.", { exact: true })
    .waitFor();
  await click("auth-show-code");
  await page.getByText("Demo code · 482916", { exact: true }).waitFor();
  await test("auth-otp").fill("४८२९१६");
  await link(1, "H01D");
  await page.setViewportSize({ width: 390, height: 844 });
  await open("ED02");
  await link(4, "ED03");
  assert.match(await page.innerText("body"), /Five Precepts/);
  await open("BL01");
  await test("field-0").fill("Pravin");
  assert.match(await page.innerText("body"), /Pravin/);
  assert.doesNotMatch(await page.innerText("body"), /Sunita Tailors/);
  await page.reload();
  await test("screen-BL01").waitFor();
  await act("New provider", "New provider");
  assert.match(await card("New provider").innerText(), /200 INR tomorrow/);
  await open("CM01");
  await act("Book exchange", "Book exchange");
  assert.match(await card("Book exchange").innerText(), /Saturday morning/);
  await open("V01");
  await act("Village Learning Day", "Village Learning Day");
  assert.match(await card("Village Learning Day").innerText(), /Leave event/);
  await open("P01");
  assert.match(await page.innerText("body"), /Anita/);
  await open("D02");
  await page.getByRole("radio").first().click();
  await link(1, "H01D");
  await page.reload();
  await test("screen-H01D").waitFor();
  assert.equal(await page.getAttribute("html", "lang"), "mr");
  await open("JP05");
  assert.match(await page.innerText("body"), /१\/३/);
  assert.deepEqual(errors, []);
  const saved = await page.evaluate(() =>
    localStorage.getItem("namo.native.v1"),
  );
  assert.ok(saved);
  for (const privateDraft of [
    "demo@example.com",
    "sample-password",
    "9876543210",
    "४८२९१६",
  ]) {
    assert.ok(!saved.includes(privateDraft), "An auth input was persisted");
  }
  await page.evaluate(() => {
    localStorage.setItem(
      "namo.native.v1",
      JSON.stringify({
        v: { lang: "en", profileName: "Legacy profile", signed: "1" },
        sessions: [
          { date: Date.now(), mode: 1, seconds: 20, count: 2, goal: 3 },
        ],
      }),
    );
  });
  await open("P01");
  await page.reload();
  await test("screen-P01").waitFor();
  await page.getByText("Legacy profile", { exact: true }).first().waitFor();
  await page.getByText("My account", { exact: true }).waitFor();
  await open("JP05");
  assert.ok((await page.innerText("body")).includes("2/3"));
  await open("P03");
  await click("link-2");
  await page.getByText("Confirm", { exact: true }).click();
  await test("screen-A01").waitFor();
  await page.waitForFunction(() => {
    const snapshot = JSON.parse(localStorage.getItem("namo.native.v1"));
    return (
      snapshot.v.lang === "en" &&
      !snapshot.v.profileName &&
      snapshot.v.signed === "0" &&
      snapshot.sessions.length === 0 &&
      snapshot.ledger.entries.length === 0
    );
  });
  assert.deepEqual(errors, []);
  const fresh = await browser.newPage({
    viewport: { width: 320, height: 600 },
    reducedMotion: "reduce",
  });
  await fresh.route("http://localhost/**", serveExport);
  await fresh.goto("http://localhost/#B03");
  await fresh.getByTestId("onboarding").waitFor();
  assert.equal(await fresh.getByTestId("screen-B03").count(), 0);
  assert.equal(
    await fresh.evaluate(() => document.documentElement.scrollWidth),
    320,
  );
  await fresh.getByTestId("onboarding-sign-in").click();
  await fresh.getByTestId("screen-A01").waitFor();
  await fresh.reload();
  await fresh.getByTestId("screen-A01").waitFor();
  assert.equal(await fresh.getByTestId("onboarding").count(), 0);
  await fresh.close();
  for (const [action, createsAccount] of [
    ["onboarding-create-account", true],
    ["onboarding-sign-in", false],
  ]) {
    const visitor = await browser.newPage({
      viewport: { width: 320, height: 600 },
      reducedMotion: "reduce",
    });
    await visitor.route("http://localhost/**", serveExport);
    await visitor.goto("http://localhost/");
    await visitor.getByTestId(action).click();
    await visitor.getByTestId("screen-A01").waitFor();
    const confirmPassword = visitor.getByTestId("auth-confirm-password");
    await confirmPassword.waitFor({
      state: createsAccount ? "visible" : "hidden",
    });
    await visitor.close();
  }
  console.log(
    "Interactions, persistence, legacy Redux hydration, reset and onboarding passed",
  );
} finally {
  await browser.close();
}
