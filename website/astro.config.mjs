import studio from "./editorial/plugin.ts";
import { defineConfig } from "astro/config";
export default defineConfig({
  site: process.env.SITE_URL || process.env.URL || "http://localhost:4321",
  trailingSlash: "always",
  vite: { plugins: [studio()] },
  devToolbar: { enabled: false },
});
