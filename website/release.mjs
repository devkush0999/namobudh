import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { isIP } from "node:net";
const site = new URL(process.env.SITE_URL || "https://namobudh.com");
if (
  site.protocol !== "https:" ||
  site.hostname === "localhost" ||
  !site.hostname.includes(".") ||
  isIP(site.hostname) ||
  site.href !== site.origin + "/"
)
  throw Error(
    "Set SITE_URL to the exact public HTTPS origin before packaging.",
  );
const email = process.env.PUBLIC_CONTACT_EMAIL;
if (!email)
  console.warn(
    "Contact forms will stay in draft mode without a public email or configured form service.",
  );
if (email && !/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email))
  throw Error(
    "Set PUBLIC_CONTACT_EMAIL to the public inbox used for launch requests and corrections.",
  );
process.env.SITE_URL = site.origin;
execFileSync("npm", ["test"], { stdio: "inherit" });
const xml = readFileSync("dist/sitemap.xml", "utf8");
const pages = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]));
if (!pages.length || existsSync("dist/admin") || existsSync("dist/editorial"))
  throw Error("Unexpected static export.");
for (const page of pages) {
  const html = readFileSync("dist" + page.pathname + "index.html", "utf8");
  if (
    page.origin !== site.origin ||
    !html.includes('rel="canonical" href="' + page.href + '"') ||
    html.includes("localhost:4321")
  )
    throw Error("Inspect URL metadata for " + page);
}
mkdirSync("releases", { recursive: true });
const zip = resolve("releases", site.hostname + "-" + Date.now() + ".zip");
execFileSync("zip", ["-qr", zip, ".", "-x", "*.DS_Store"], { cwd: "dist" });
console.log("Static upload package", zip, pages.length, "indexable pages");
