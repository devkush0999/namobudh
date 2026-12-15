import type { Route } from "./model";
const routes = {
  chanting: "JP01",
  library: "B03",
  education: "ED01",
  events: "VE01",
  services: "VB01",
} as const satisfies Record<string, Route>;
export function parseSiteLink(url: string) {
  const match = /^namobudha:\/\/feature\/([a-z]+)(?:\?lang=(en|mr))?$/.exec(
    url,
  );
  if (!match || !Object.prototype.hasOwnProperty.call(routes, match[1]))
    return null;
  return { route: routes[match[1] as keyof typeof routes], lang: match[2] };
}
