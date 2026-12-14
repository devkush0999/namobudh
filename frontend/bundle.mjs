import { readFileSync, writeFileSync } from "node:fs";
writeFileSync(
  "native-ui.js",
  "module.exports=" + JSON.stringify(readFileSync("dist/index.html", "utf8")),
);
