const lang = document.documentElement.lang;
const t = (a: string, b: string) => (lang === "mr" ? b : a);
const practice = document.getElementById("practice");
if (practice) {
  const storageKey = "namo.counter.v1";
  let count = 0,
    goal = 108,
    available = true;
  try {
    const state = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (
      state &&
      [27, 54, 108].includes(state.goal) &&
      Number.isInteger(state.count) &&
      state.count >= 0 &&
      state.count <= state.goal
    ) {
      count = state.count;
      goal = state.goal;
    }
  } catch {
    available = false;
  }
  const tap = practice.querySelector<HTMLButtonElement>("#count")!;
  const undo = practice.querySelector<HTMLButtonElement>("#undo")!;
  const goals = practice.querySelectorAll<HTMLButtonElement>("[data-goal]");
  function draw(save = true) {
    if (save)
      try {
        localStorage.setItem(storageKey, JSON.stringify({ goal, count }));
      } catch {
        available = false;
      }
    tap.style.setProperty("--progress", (count / goal) * 100 + "%");
    tap.querySelector("#total")!.textContent = count.toLocaleString(lang);
    tap.querySelector("#hint")!.textContent =
      count === goal
        ? t("Round complete", "फेरी पूर्ण")
        : t("Tap to count", "मोजण्यासाठी स्पर्श करा");
    tap.disabled = count === goal;
    undo.disabled = !count;
    goals.forEach((b) =>
      b.setAttribute("aria-pressed", String(Number(b.dataset.goal) === goal)),
    );
    practice!.querySelector("output")!.textContent =
      count.toLocaleString(lang) +
      " / " +
      goal.toLocaleString(lang) +
      (available ? "" : t(" · Session only", " · फक्त या सत्रासाठी"));
  }
  function reset(next = goal) {
    if (
      count &&
      count !== goal &&
      !confirm(
        t("Start over and clear this count?", "ही मोजणी पुसून पुन्हा सुरू करायचे?"),
      )
    )
      return;
    count = 0;
    goal = next;
    draw();
  }
  tap.onclick = () => {
    if (count < goal) {
      count++;
      draw();
    }
  };
  undo.onclick = () => {
    if (count) {
      count--;
      draw();
    }
  };
  practice
    .querySelector("button#reset")!
    .addEventListener("click", () => reset());
  goals.forEach(
    (b) =>
      (b.onclick = () => {
        if (Number(b.dataset.goal) !== goal) reset(Number(b.dataset.goal));
      }),
  );
  draw(false);
}
const form = document.querySelector<HTMLFormElement>("#make");
if (form) {
  const notes = form.dataset.mode === "reading-notes";
  const result = form.querySelector<HTMLElement>("#result")!;
  const preview = result.querySelector("textarea")!;
  const status = form.querySelector("output")!;
  const whats = result.querySelector<HTMLAnchorElement>("#whatsapp")!;
  const download = result.querySelector<HTMLAnchorElement>("#download")!;
  let blob = "";
  form.querySelector("button")!.disabled = false;
  form.oninput = () => {
    result.hidden = true;
    status.textContent = "";
    if (blob) URL.revokeObjectURL(blob);
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const parts = [0, 1, 2, 3].map((i) =>
      String(data.get("item" + i) || "").trim(),
    );
    if (parts.slice(0, notes ? 4 : 3).some((x) => !x)) {
      status.textContent = t(
        "Complete all required fields.",
        "आवश्यक माहिती भरा.",
      );
      return;
    }
    if (!notes) {
      const date = new Date(parts[2] + ":00+05:30");
      if (!Number.isFinite(+date) || date.getTime() <= Date.now()) {
        status.textContent = t(
          "Choose a future time in India.",
          "भारतीय वेळेनुसार पुढची वेळ निवडा.",
        );
        return;
      }
      parts[2] =
        date.toLocaleString(lang === "mr" ? "mr-IN" : "en-IN", {
          dateStyle: "full",
          timeStyle: "short",
          timeZone: "Asia/Kolkata",
        }) + " IST";
    }
    const labels = Array.from(form!.querySelectorAll("label"), (l) =>
      l.textContent!.split(" (")[0].trim(),
    );
    preview.value = [
      notes
        ? t("Reading circle", "वाचन गट")
        : t("You’re invited", "आपणास निमंत्रण"),
      ...parts.map((v, i) => (v ? labels[i] + " — " + v : "")),
      "Namo Budha · " + location.origin + location.pathname,
    ]
      .filter(Boolean)
      .join("\n\n");
    if (blob) URL.revokeObjectURL(blob);
    blob = URL.createObjectURL(
      new Blob([preview.value], { type: "text/plain;charset=utf-8" }),
    );
    download.href = blob;
    whats.href = "https://wa.me/?text=" + encodeURIComponent(preview.value);
    result.hidden = false;
    preview.focus();
  };
  result.querySelector<HTMLButtonElement>("#copyText")!.onclick = async () => {
    try {
      await navigator.clipboard.writeText(preview.value);
      status.textContent = t("Copied", "कॉपी केले");
    } catch {
      preview.select();
      status.textContent = t(
        "Copy the selected text.",
        "निवडलेला मजकूर कॉपी करा.",
      );
    }
  };
}
export {};
