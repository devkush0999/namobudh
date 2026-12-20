import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import path from "node:path";

const root = path.resolve(process.env.TEST_EXPORT_DIR || "dist");
const origin = "http://127.0.0.1:8180";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [],
  failures = [];
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push(e.message));
  const user = "11111111-1111-4111-8111-111111111111";
  const village = "22222222-2222-4222-8222-222222222222";
  const image = "33333333-3333-4333-8333-333333333333";
  let readingState = 0;
  const lesson = {
    id: village,
    kind: "lesson",
    locale: "en",
    revision: 1,
    title: "Saved lesson",
    body: "Private progress",
    questions: [
      {
        id: "q",
        prompt: "Question",
        options: ["A", "B"],
        correct_index: 0,
        explanation: "Correct",
      },
    ],
  };
  let refreshed = 0,
    uploads = 0,
    confirmed = false,
    loggedOut = false,
    registered = false,
    verification = false;
  const tokens = (n) => ({
    session_id: "session-1",
    access_token: "access-" + n,
    refresh_token: "refresh-" + n,
    user: { id: user },
  });

  const jobs = [];
  await page.route("**/*", async (route) => {
    const req = route.request(),
      u = new URL(req.url()),
      headers = req.headers();
    const ok = (data) => route.fulfill({ json: { data } });
    const unauthorized = () =>
      route.fulfill({
        status: 401,
        json: { error: { code: "INVALID_ACCESS_TOKEN", message: "Expired" } },
      });
    try {
      if (u.host === "api.cloudinary.com") {
        assert.equal(u.pathname, "/v1_1/mock/image/upload");
        assert.equal(headers.authorization, undefined);
        const form = req.postData();
        assert.match(form, /name="file"/);
        assert.match(form, /data:image\/jpeg;base64,/);
        assert.match(form, /test-signature/);
        uploads++;
        return route.fulfill({
          headers: { "Access-Control-Allow-Origin": origin },
          json: {},
        });
      }
      assert.equal(u.origin, origin);
      if (!u.pathname.startsWith("/v1/")) {
        const file = path.resolve(
          root,
          "." +
            (u.pathname === "/"
              ? "/index.html"
              : decodeURIComponent(u.pathname)),
        );
        if (!file.startsWith(root + path.sep)) return route.abort();
        return route.fulfill({ path: file });
      }
      const key = req.method() + " " + u.pathname.slice(4);
      if (key === "POST auth/register") {
        registered = true;
        return ok({});
      }
      if (key === "POST auth/email-verification/request") {
        assert(registered);
        verification = true;
        return ok({});
      }
      if (key === "POST auth/verify-email") {
        assert(verification);
        return ok({});
      }
      if (key === "POST auth/login") return ok(tokens(0));
      if (key === "POST auth/refresh") {
        assert.equal(req.postDataJSON().refresh_token, "refresh-0");
        refreshed++;
        await new Promise((resolve) => setTimeout(resolve, 80));
        return ok(tokens(1));
      }
      if (key === "POST auth/logout") {
        loggedOut = true;
        return route.fulfill({ status: 204 });
      }
      if (key === "GET villages")
        return ok([
          {
            id: village,
            name: "Songaon",
            district: "Nagpur",
            state: "MH",
            joined: true,
          },
        ]);
      if (key === "GET villages/" + village + "/events") return ok([]);
      if (headers.authorization === "Bearer access-0") return unauthorized();
      assert.equal(headers.authorization, "Bearer access-1");
      if (key === "GET content") return ok([lesson]);
      if (key === "GET content/" + village) {
        if (readingState === 1) return route.abort("internetdisconnected");
        return ok(
          readingState === 2 ? { id: village, withdrawn: true } : lesson,
        );
      }
      if (key === "GET profile/me") return ok({ display_name: "Test member" });
      if (key === "GET profile/avatar")
        return ok({ id: confirmed ? image : null });
      if (key === "POST media/presign") {
        jobs.push(headers["idempotency-key"]);
        assert.deepEqual(req.postDataJSON(), { purpose: "avatar" });
        if (jobs.length === 1)
          return route.fulfill({
            status: 503,
            json: {
              error: {
                code: "MEDIA_UNAVAILABLE",
                message: "Media service unavailable.",
              },
            },
          });
        return ok({
          id: image,
          max_bytes: 524288,
          url: "https://api.cloudinary.com/v1_1/mock/image/upload",
          fields: { signature: "test-signature" },
        });
      }
      if (key === "POST media/" + image + "/confirm") {
        assert.equal(uploads, 1);
        assert(headers["idempotency-key"]);
        confirmed = true;
        return ok({ id: image });
      }
      if (key === "GET media/" + image + "/download")
        return ok({
          url: "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=",
        });
      throw new Error("Unexpected request " + key);
    } catch (e) {
      failures.push(e.message);
      return route.abort();
    }
  });
  await page.addInitScript(() =>
    localStorage.setItem(
      "namo.live.v1.guest",
      JSON.stringify({
        v: { lang: "en", onboardingVersion: "1" },
        sessions: [],
        ledger: { entries: [], notices: [] },
      }),
    ),
  );
  const test = (id) => page.getByTestId(id);
  const text = (value) => page.getByText(value, { exact: true }).first();
  await page.goto(origin);
  await text("Create an account").click();
  await test("auth-email").fill("member@example.org");
  await test("auth-password").fill("example-password-123");
  await page
    .locator("input[type=password]")
    .last()
    .fill("example-password-123");
  await test("auth-email-submit").click();
  await text("Email token").waitFor();
  await page.getByLabel("Email token").fill("test-code");
  await test("auth-email-submit").click();
  await test("screen-H01D").waitFor();
  await test("tab-P01").click();
  await text("Save profile").waitFor();
  assert.equal(refreshed, 1);
  const photo = await page.screenshot({ type: "jpeg" });
  async function choose() {
    const [chooser] = await Promise.all([
      page.waitForEvent("filechooser"),
      text("Choose photo").click(),
    ]);
    await chooser.setFiles({
      name: "sample.jpg",
      mimeType: "image/jpeg",
      buffer: photo,
    });
  }
  await choose();
  await text("Media service unavailable.").waitFor();
  await choose();
  await text("Delete photo").waitFor();
  await test("tab-H01D").click();
  await text("Education").click();
  await text("Read").click();
  await text("A").click();
  await text("✓ Correct").waitFor();
  await text("Save").click();
  await text("Unsave").waitFor();
  readingState = 1;
  await page.getByRole("button", { name: "Saved", exact: true }).click();
  await text("Offline copy").waitFor();
  readingState = 2;
  await page.getByLabel("Refresh", { exact: true }).click();
  await text("No saved readings yet").waitFor();
  await test("tab-P01").click();
  assert(confirmed && jobs[0] && jobs[1] && jobs[0] !== jobs[1]);
  assert(
    !/access-[01]|refresh-[01]|test-code|example-password|test-signature|data:image/.test(
      await page.evaluate(() => JSON.stringify(localStorage)),
    ),
  );
  await text("Sign out").click();
  await test("auth-email").waitFor();
  assert(loggedOut);
  assert.deepEqual(errors, []);
  console.log(
    "Connected Expo test passed with simulated API and media provider",
  );
} finally {
  await browser.close();
  assert.deepEqual([...errors, ...failures], []);
}
