import studio from "./editorial/plugin.ts";
import { defineConfig } from "astro/config";
const origin = new URL(process.env.SITE_URL || "https://namobudh.com");
if (
  origin.pathname !== "/" ||
  origin.search ||
  origin.hash ||
  origin.username ||
  origin.password
)
  throw Error("Use a root domain or dedicated subdomain for SITE_URL");
export default defineConfig({
  site: origin.origin,
  trailingSlash: "always",
  vite: { plugins: [studio()] },
  devToolbar: { enabled: false },
});
