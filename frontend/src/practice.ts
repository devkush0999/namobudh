import {
  all,
  btn,
  choose,
  digits,
  field,
  link,
  node,
  q,
  save,
  state,
  switchControl,
  t,
  toast,
  v,
  type Route,
} from "./ui";
const clock = (sec: number) =>
  digits(
    [Math.floor(sec / 60), sec % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":"),
  );
const names = () => [
  t("Namo Tassa", "नमो तस्स"),
  t("Three Refuges", "त्रिशरण"),
  t("Silent timer", "शांत ध्यान"),
];
let tick: number;
export function practice(id: Route) {
  clearInterval(tick);
  if (!id.startsWith("JP")) return;
  const mode = Number(v.practice || 0),
    silent = mode === 2,
    goal = Number(v.goal || 9),
    size = Number(v.size || 1);
  const phrase = [
    t(
      "Namo tassa bhagavato arahato sammāsambuddhassa",
      "नमो तस्स भगवतो अरहतो सम्मासंबुद्धस्स",
    ),
    t(
      "Buddhaṃ saraṇaṃ gacchāmi · Dhammaṃ saraṇaṃ gacchāmi · Saṅghaṃ saraṇaṃ gacchāmi",
      "बुद्धं सरणं गच्छामि · धम्मं सरणं गच्छामि · संघं सरणं गच्छामि",
    ),
    t("Gently follow your breath", "श्वासावर शांतपणे लक्ष द्या"),
  ][mode];
  const preview = q("[lang=pi]");
  const resize = (n: number) => {
    preview.style.fontSize = [18, 23, 29][n] + "px";
    preview.style.lineHeight = "1.5";
  };
  if (preview) {
    preview.textContent = phrase;
    resize(size);
    const meaning =
      mode === 1
        ? t(
            "I take refuge in the Buddha, Dhamma and Sangha.",
            "मी बुद्ध, धम्म आणि संघ यांना शरण जातो.",
          )
        : t(
            "Observe each breath without changing it.",
            "श्वास न बदलता त्याचे निरीक्षण करा.",
          );
    if (id === "JP02" && mode)
      q("main section p.text-pretty").textContent = meaning;
    if (id === "JP03")
      q("main p.text-pretty").textContent = mode
        ? meaning
        : t(
            "I pay homage to the fully awakened one.",
            "पूर्ण जागृत बुद्धांना मी वंदन करतो.",
          );
  }
  if (id === "JP01") {
    q("main .tabular-nums").textContent =
      digits(goal) +
      t(silent ? " minutes" : " repetitions", silent ? " मिनिटे" : " जप");
    const options = all(".practice-option");
    const select = (n: number) =>
      options.forEach((b, i) => {
        b.setAttribute("aria-checked", String(i === n));
        b.style.border = i === n ? "2px solid #123854" : "1px solid #dedcd5";
        b.style.background = i === n ? "#e8f2ff" : "white";
        const marks = b.querySelectorAll(".material-symbols-outlined");
        if (marks.length)
          marks[marks.length - 1].textContent =
            i === n ? "radio_button_checked" : "radio_button_unchecked";
      });
    select(mode);
    options.forEach(
      (b, i) =>
        (b.onclick = () => {
          v.practice = String(i);
          q("main .tabular-nums").textContent =
            digits(goal) +
            t(
              i === 2 ? " minutes" : " repetitions",
              i === 2 ? " मिनिटे" : " जप",
            );
          select(i);
          save();
        }),
    );
  }
  if (id === "JP02") {
    q("h1").textContent = names()[mode] + t(" · Setup", " — तयारी");
    const sizes = all(".size-btn"),
      goals = all(".goal-btn");
    choose(sizes, size);
    sizes.forEach(
      (b, i) =>
        (b.onclick = () => {
          v.size = String(i);
          choose(sizes, i);
          resize(i);
          save();
        }),
    );
    const custom = field("custom-count");
    function target(n: number) {
      choose(goals, n);
      q("#custom-goal-box").hidden = n !== 2;
    }
    target(goal === 3 ? 0 : goal === 9 ? 1 : 2);
    if (![3, 9].includes(goal)) custom.value = String(goal);
    goals.forEach((b, i) => {
      if (silent && i !== 2)
        b.textContent = digits(b.dataset.goal!) + t(" min", " मिनिटे");
      b.onclick = () => target(i);
    });
    switchControl(btn(6), "timer");
    switchControl(btn(7), "vibrate");
    link(1).onclick = (e) => {
      const n = goals.findIndex((b) => b.classList.contains("chosen"));
      if (n === 2 && (!custom.value || !custom.reportValidity())) {
        e.preventDefault();
        return;
      }
      v.goal = n === 2 ? custom.value : goals[n].dataset.goal!;
      v.count = v.elapsed = "0";
      save();
    };
  }
  let count = Number(v.count || 0),
    sec = Number(v.elapsed || 0);
  const progress = () =>
    silent ? clock(Math.max(0, goal * 60 - sec)) : digits(count + " / " + goal);
  const finish = () => {
    if (count || sec)
      state.history.unshift({
        date: Date.now(),
        practice: mode,
        goal,
        count,
        seconds: sec,
      });
    state.history = state.history.slice(0, 200);
    v.count = v.elapsed = "0";
    save();
  };
  if (id === "JP03") {
    q("header .font-title").textContent = names()[mode];
    const time = q("header .tabular-nums span:last-child");
    time.parentElement!.hidden = v.timer === "false" && !silent;
    const start = Date.now() - sec * 1000;
    const draw = () => {
      q("#count-display").textContent = progress();
      q("#progress-arc").setAttribute(
        "stroke-dashoffset",
        String(
          578 * (1 - Math.min(1, silent ? sec / (goal * 60) : count / goal)),
        ),
      );
      time.textContent = clock(sec);
      btn(1).disabled = !count;
    };
    draw();
    if (silent) {
      btn(0).disabled = true;
      btn(0).lastElementChild!.textContent = t("Remaining", "उर्वरित");
      btn(1).hidden = true;
    }
    btn(0).onclick = () => {
      if (count >= goal) return;
      v.count = String(++count);
      if (v.vibrate !== "false") navigator.vibrate?.(18);
      draw();
      save();
      if (count === goal) toast(t("Goal reached", "लक्ष्य पूर्ण"));
    };
    btn(1).onclick = () => {
      v.count = String(Math.max(0, --count));
      draw();
      save();
    };
    tick = window.setInterval(() => {
      sec = Math.floor((Date.now() - start) / 1000);
      v.elapsed = String(sec);
      draw();
      if (silent && sec >= goal * 60) link(2).click();
    }, 500);
    link(2).onclick = finish;
  }
  if (id === "JP04") {
    q("main span.font-label").textContent = names()[mode];
    q(".font-display").textContent = progress();
    all("p.tabular-nums")[1].textContent = clock(sec);
    link(1).textContent = t("Resume", "पुन्हा सुरू करा") + " · " + progress();
    link(2).onclick = finish;
    const box = q("#discard-confirm");
    box.hidden = true;
    btn(0).onclick = () => {
      box.hidden = false;
      box.classList.remove("hidden");
      box.scrollIntoView();
    };
    btn(1).onclick = () => (box.hidden = true);
    link(3).onclick = () => {
      v.count = v.elapsed = "0";
      save();
    };
  }
  if (id === "JP05") {
    const items = q("#history-list");
    const paint = () => {
      items.replaceChildren();
      const recent = state.history.filter(
        (x) => Date.now() - x.date < 604800000,
      );
      const format = (x: (typeof recent)[number]) =>
        names()[x.practice] +
        " · " +
        (x.practice === 2 ? "" : digits(x.count + "/" + x.goal) + " · ") +
        clock(x.seconds);
      for (const x of recent)
        items.append(
          node(
            "li",
            new Date(x.date).toLocaleDateString(t("en-IN", "mr-IN")) +
              " · " +
              format(x),
            "p-4",
          ),
        );
      if (!recent.length)
        items.append(
          node("li", t("No sessions yet", "अद्याप साधना नाही"), "p-4"),
        );
      const latest = q(".font-display");
      latest.closest("section")!.hidden = !recent.length;
      if (recent.length) {
        latest.textContent = format(recent[0]);
        latest.nextElementSibling!.textContent = t(
          "Private practice",
          "खाजगी साधना",
        );
      }
    };
    paint();
    switchControl(btn(0), "daily");
    btn(1).onclick = () => {
      if (confirm(t("Clear practice history?", "नोंद पुसायची?"))) {
        state.history = [];
        save();
        paint();
      }
    };
  }
}
