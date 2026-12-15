import type { Plugin } from "vite";
import { readFileSync, readdirSync } from "node:fs";
import { brief, generate, prompt, publish, validate } from "./workflow";
import { ideas } from "./ideas";
export default function studio(): Plugin {
  return {
    name: "namo-local-editor",
    apply: "serve",
    configureServer(server) {
      const key = process.env.ANTHROPIC_API_KEY,
        model = process.env.ANTHROPIC_MODEL;
      let busy = false;
      server.middlewares.use(async (req, res, next) => {
        if (!["/admin", "/admin/"].includes(req.url ?? "")) return next();
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("X-Frame-Options", "DENY");
        res.setHeader("X-Robots-Tag", "noindex");
        const host = req.headers.host || "";
        if (
          !/^(localhost|127\.0\.0\.1):\d+$/.test(host) ||
          !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
            req.socket.remoteAddress || "",
          )
        ) {
          res.writeHead(403);
          res.end();
          return;
        }
        if (req.method === "GET") {
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(readFileSync("editorial/index.html"));
          return;
        }
        if (
          req.method !== "POST" ||
          req.headers.origin !== "http://" + host ||
          req.headers["content-type"] !== "application/json" ||
          req.headers["x-namo"] !== "editor"
        ) {
          res.writeHead(403);
          res.end();
          return;
        }
        res.setHeader("Content-Type", "application/json");
        try {
          let raw = "";
          req.setEncoding("utf8");
          for await (const chunk of req) {
            raw += chunk;
            if (raw.length > 90000) throw Error("Request too large");
          }
          const { action, input, article, approved } = JSON.parse(raw);
          const send = (data: unknown) => res.end(JSON.stringify(data));
          if (action === "init") {
            send({
              ideas,
              api: !!(key && model),
              published: readdirSync("src/posts/en")
                .filter((s) => s.endsWith(".md"))
                .map((s) => s.slice(0, -3)),
            });
            return;
          }
          const b = brief(input);
          if (action === "prompt") {
            send({ text: prompt(b) });
            return;
          }
          if (action === "generate" && key && model) {
            if (busy) throw Error("Claude is working on another draft.");
            busy = true;
            try {
              send({ text: await generate(prompt(b), key, model) });
            } finally {
              busy = false;
            }
            return;
          }
          if (action === "preview") {
            send(validate(article));
            return;
          }
          if (action === "publish" && approved === true) {
            publish(b, article);
            send({ link: "/blog/" + b.slug + "/" });
            return;
          }
          throw Error("Review the draft first or check API configuration.");
        } catch (err) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              error:
                err instanceof Error ? err.message : "Unable to process draft",
            }),
          );
        }
      });
    },
  };
}
