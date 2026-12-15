import type { APIRoute } from "astro";
import { published, paths, translate, slug, type Lang } from "../site";
export const getStaticPaths = () =>
  ["sitemap", "feed", "mr/feed"].map((file) => ({ params: { file } }));
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export const GET: APIRoute = async ({ params, site }) => {
  const posts = await published();
  const url = (lang: Lang, path: string) =>
    new URL(translate(lang).link(path), site).href;
  const lang = params.file === "mr/feed" ? "mr" : "en";
  const data =
    params.file === "sitemap"
      ? '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        (["en", "mr"] as const)
          .flatMap((l) =>
            paths(posts, l).map(
              (path) => "<url><loc>" + url(l, path) + "</loc></url>",
            ),
          )
          .join("") +
        "</urlset>"
      : '<rss version="2.0"><channel><title>Namo Budha</title><description>Namo Budha ' +
        lang +
        "</description><language>" +
        lang +
        "</language><link>" +
        url(lang, "") +
        "</link>" +
        posts
          .filter((p) => p.id.startsWith(lang + "/"))
          .map((p) => {
            const href = url(lang, slug(p));
            return (
              "<item><title>" +
              escape(p.data.title) +
              "</title><link>" +
              href +
              "</link><guid>" +
              href +
              "</guid><pubDate>" +
              p.data.date.toUTCString() +
              "</pubDate><description>" +
              escape(p.data.description) +
              "</description></item>"
            );
          })
          .join("") +
        "</channel></rss>";
  return new Response('<?xml version="1.0" encoding="UTF-8"?>' + data, {
    headers: { "Content-Type": "application/xml" },
  });
};
