function parse(text: string) {
  const rows: string[][] = [];
  let row: string[] = [],
    value = "",
    quoted = false;
  function push() {
    row.push(value.trim());
    value = "";
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        value += '"';
        i++;
      } else quoted = !quoted;
    } else if (c === "," && !quoted) push();
    else if (c === "\n" && !quoted) {
      push();
      rows.push(row);
      row = [];
    } else value += c;
  }
  if (quoted) throw Error("Unclosed quote in CSV.");
  if (row.length || value) {
    push();
    rows.push(row);
  }
  return rows;
}
export function searchReport(text: string) {
  const [header, ...rows] = parse(text.replace(/^\uFEFF/, ""));
  const names = header?.map((h) => h.toLowerCase()) ?? [];
  const q = names.findIndex((n) =>
    ["top queries", "query", "queries"].includes(n),
  );
  const c = names.indexOf("clicks"),
    i = names.indexOf("impressions"),
    p = names.indexOf("position");
  if (Math.min(q, c, i) < 0)
    throw Error(
      "Choose the Queries CSV with English column headers, including Clicks and Impressions.",
    );
  const num = (v: string) => Number(v?.replaceAll(",", ""));
  const entries = rows
    .map((r) => ({
      query: r[q],
      clicks: num(r[c]),
      impressions: num(r[i]),
      position: num(r[p]),
    }))
    .filter(
      (r) =>
        r.query &&
        Number.isInteger(r.clicks) &&
        r.clicks >= 0 &&
        Number.isInteger(r.impressions) &&
        r.impressions > 0 &&
        r.impressions >= r.clicks,
    )
    .sort((a, b) => b.impressions - a.impressions);
  if (!entries.length) throw Error("No queries with valid impressions found.");
  return entries;
}
export function setupReport() {
  const file = document.querySelector<HTMLInputElement>("#csv")!;
  const root = document.getElementById("report")!;
  file.onchange = async () => {
    const source = file.files?.[0];
    if (!source) return;
    root.replaceChildren();
    try {
      if (source.size > 2000000) throw Error("Choose a CSV smaller than 2 MB.");
      const rows = searchReport(await source.text());
      const clicks = rows.reduce((sum, r) => sum + r.clicks, 0);
      const views = rows.reduce((sum, r) => sum + r.impressions, 0);
      const summary = document.createElement("p");
      summary.textContent =
        rows.length +
        " queries · " +
        views.toLocaleString() +
        " impressions · " +
        clicks.toLocaleString() +
        " clicks · " +
        ((clicks / views) * 100).toFixed(2) +
        "% CTR across imported rows";
      root.append(summary);
      const table = document.createElement("table");
      const heading = table.insertRow();
      for (const title of [
        "Top 50 by impressions",
        "Clicks",
        "Impressions",
        "CTR",
        "Position",
      ]) {
        const th = document.createElement("th");
        th.textContent = title;
        heading.append(th);
      }
      const inputs: HTMLInputElement[] = [];
      for (const r of rows.slice(0, 50)) {
        const row = table.insertRow();
        const box = document.createElement("input");
        box.type = "checkbox";
        box.value = r.query;
        const label = document.createElement("label");
        label.append(box, " " + r.query);
        row.insertCell().append(label);
        inputs.push(box);
        for (const val of [
          r.clicks,
          r.impressions,
          ((100 * r.clicks) / r.impressions).toFixed(2) + "%",
          Number.isFinite(r.position) ? r.position.toFixed(1) : "—",
        ])
          row.insertCell().textContent = String(val);
      }
      const choose = document.createElement("button");
      choose.textContent = "Group selected queries";
      choose.onclick = () => {
        const selected = inputs.filter((b) => b.checked).map((b) => b.value);
        if (!selected.length) {
          inputs[0].focus();
          return;
        }
        const terms = document.querySelector<HTMLTextAreaElement>("#terms")!;
        terms.value = [terms.value, ...selected].filter(Boolean).join("\n");
        document.querySelector<HTMLDetailsElement>("#groups")!.open = true;
        document.getElementById("group")!.click();
        terms.focus();
      };
      root.append(table, choose);
    } catch (error) {
      root.textContent = (error as Error).message;
    }
  };
}
