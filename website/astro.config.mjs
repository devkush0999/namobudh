import { defineConfig } from "astro/config";
export default defineConfig({
  site: process.env.SITE_URL || process.env.URL || "http://localhost:4321",
  trailingSlash: "always",
  devToolbar: { enabled: false },
});
