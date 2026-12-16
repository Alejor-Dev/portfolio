import { githubActivity } from "./githubActivity";

export function setupStudio(en: boolean, still: () => boolean) {
  const t = (es: string, eng: string) => (en ? eng : es);
  const el = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const stats = githubActivity(en);
  const studio = document.querySelector<HTMLElement>(".studio")!;
  const field = el<HTMLInputElement>("command"),
    log = el("log"),
    rain = el<HTMLCanvasElement>("rain");
  const tabs = Array.from(
    studio.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
  );
  function select(index: number) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      el("page-" + i).hidden = i !== index;
    });
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => select(i);
    tab.onkeydown = (e) => {
      const next = (
        {
          ArrowRight: (i + 1) % tabs.length,
          ArrowLeft: (i + tabs.length - 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
        } as Record<string, number>
      )[e.key];
      if (typeof next !== "number") return;
      e.preventDefault();
      select(next);
      tabs[next].focus();
    };
  });

  const commands = [
    "help",
    "whoami",
    "about",
    "skills",
    "stack",
    "interests",
    "projects",
    "education",
    "contact",
    "stats",
    "github",
    "cv",
    "history",
    "clear",
    "matrix",
    "reboot",
  ];
  const history: string[] = [];
  let cursor = 0,
    draft = "",
    visible = false,
    booted = false,
    writing = false;
  let timer = 0,
    rainTimer = 0;
  function append(text: string, css = "") {
    const line = document.createElement("div");
    line.className = css;
    line.textContent = text;
    log.append(line);
    while (log.childElementCount > 65) log.firstElementChild?.remove();
    log.scrollTop = log.scrollHeight;
    return line;
  }
  const intro = [
    [
      "[boot] Alejor OS 2.4  /  " +
        t("Iniciando terminal…", "Starting terminal…"),
      "boot",
    ],
    ["[ok] " + t("Comandos listos", "Commands ready"), "boot"],
    ["[ok] " + t("Perfil cargado", "Profile loaded"), "boot"],
    ["~ $ whoami", "prompt"],
    ["Alejo Rodríguez · Full-Stack", "answer"],
    ["~ $ stack", "prompt"],
    ["React · TypeScript · Node.js · Python", ""],
    ["~ $ help", "prompt"],
    [
      t(
        "Escribí un comando o usá los botones.",
        "Type a command or use the buttons.",
      ),
      "",
    ],
  ];
  function interrupt() {
    booted = true;
    if (!writing) return;
    writing = false;
    clearTimeout(timer);
    log.querySelector(".typing")?.remove();
    log.removeAttribute("aria-busy");
  }
  function start() {
    interrupt();
    log.replaceChildren();
    if (still()) {
      intro.forEach(([text, css]) => append(text, css));
      return;
    }
    writing = true;
    log.setAttribute("aria-busy", "true");
    let row = 0,
      chars = 0;
    function type() {
      if (!writing || !visible || document.hidden) return;
      const [text, css] = intro[row];
      const line =
        chars === 0 ? append("", css + " typing") : log.lastElementChild!;
      chars = css === "prompt" ? chars + 1 : text.length;
      line.textContent = text.slice(0, chars);
      log.scrollTop = log.scrollHeight;
      if (chars < text.length) {
        timer = window.setTimeout(type, 70);
        return;
      }
      line.classList.remove("typing");
      row++;
      chars = 0;
      if (row === intro.length) {
        interrupt();
        return;
      }
      timer = window.setTimeout(type, css === "prompt" ? 150 : 390);
    }
    // The timer is resumed when the terminal returns to the viewport.
    resumeTyping = type;
    type();
  }
  let resumeTyping = () => {};
  const ctx = rain.getContext("2d");
  function drawRain() {
    if (!ctx) return;
    const w = rain.clientWidth,
      h = rain.clientHeight;
    if (!w || !h) return;
    if (rain.width !== w || rain.height !== h) {
      rain.width = w;
      rain.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.font = "14px monospace";
    const tick = still() ? 10 : performance.now() / 100;
    const glyphs = "01アイウエオカキクケコ<>/{}";
    for (let col = 0; col < w / 17; col++) {
      const y =
        (tick * (0.5 + (col % 7) * 0.075) + (col * col * 3.79 + col * 17.3)) %
        (h / 17 + 13);
      for (let j = 0; j < 12; j++) {
        ctx.fillStyle = j ? "#34ff98" : "#dcfff0";
        ctx.globalAlpha = 1 - j / 12;
        ctx.fillText(
          glyphs[Math.floor(tick + col * 17 + j * 3) % glyphs.length],
          col * 17,
          (y - j) * 17,
        );
      }
    }
  }
  function sync() {
    clearTimeout(timer);
    clearInterval(rainTimer);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motion = el<HTMLButtonElement>("studio-motion");
    motion.hidden = reduced;
    const label = el("motion").textContent!;
    motion.setAttribute("aria-label", label);
    motion.title = label;
    if (still() && writing) start();
    if (!visible || document.hidden) return;
    if (!booted) start();
    else if (writing) resumeTyping();
    if (!rain.hidden) {
      drawRain();
      if (!still()) rainTimer = window.setInterval(drawRain, 100);
    }
  }
  el("studio-motion").onclick = () => el("motion").click();
  el("art").addEventListener("motionchange", sync);
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      sync();
    },
    { threshold: 0.15 },
  ).observe(el("terminal"));
  new ResizeObserver(() => {
    if (!rain.hidden && visible) drawRain();
  }).observe(rain);

  function execute(input: string) {
    interrupt();
    const command = input.trim().toLowerCase();
    if (!command) return;
    if (history.at(-1) !== command) history.push(command);
    if (history.length > 50) history.shift();
    cursor = history.length;
    draft = "";
    if (command === "clear") {
      log.replaceChildren();
      return;
    }
    if (command === "reboot") {
      start();
      return;
    }
    append("~ $ " + command, "prompt");
    switch (command) {
      case "help":
        append(
          [
            t("Perfil", "Profile") + "  →  whoami  about  stack  interests",
            t("Navegar", "Explore") +
              "  →  projects  skills  education  contact",
            "GitHub  →  stats  github",
            t("Utilidades", "Tools") +
              "  →  cv  history  clear  reboot  matrix",
          ].join("\n"),
        );
        break;
      case "history":
        append(history.map((c, i) => i + 1 + "  " + c).join("\n"));
        break;
      case "whoami":
        append("Alejo Rodríguez · Full-Stack · Tucumán, AR", "answer");
        break;
      case "about":
      case "stack":
      case "interests": {
        const i = ["about", "stack", "interests"].indexOf(command);
        select(i);
        append(el("page-" + i).innerText.replace(/\n+/g, "\n"));
        break;
      }
      case "stats":
        append(stats());
        break;
      case "matrix": {
        const on = studio.classList.toggle("matrix");
        studio
          .querySelector('[data-run="matrix"]')!
          .setAttribute("aria-pressed", String(on));
        rain.hidden = !on;
        sync();
        append(
          on
            ? t(
                "Matrix activado. Repetí matrix para salir.",
                "Matrix on. Run matrix again to exit.",
              )
            : t("Matrix desactivado.", "Matrix off."),
          "answer",
        );
        break;
      }
      case "github":
        window.open("https://github.com/Alejor-Dev", "_blank", "noopener");
        break;
      case "cv":
        el("cv").click();
        break;
      case "skills":
      case "projects":
      case "education":
      case "contact": {
        const section = el(
          {
            skills: "tecnologias",
            projects: "proyectos",
            education: "certificados",
            contact: "contacto",
          }[command],
        );
        section.tabIndex = -1;
        section.focus({ preventScroll: true });
        section.scrollIntoView();
        break;
      }
      case "mate":
        append(
          t(
            "🧉 Listo el mate. ¿Seguimos programando?",
            "🧉 Mate is ready. Back to coding?",
          ),
          "answer",
        );
        break;
      case "sudo":
        append(
          t(
            "Permiso denegado. Probá con mate.",
            "Permission denied. Try mate.",
          ),
          "answer",
        );
        break;
      case "42":
        append(
          t(
            "La respuesta a la vida, el universo y todo lo demás.",
            "The answer to life, the universe and everything.",
          ),
          "answer",
        );
        break;
      default:
        append(
          t("Comando desconocido. Probá help.", "Unknown command. Try help."),
        );
    }
  }
  let lastTab = "";
  field.addEventListener("input", () => {
    interrupt();
    lastTab = "";
    cursor = history.length;
  });
  field.onkeydown = (e) => {
    if (e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === "Tab" && !e.shiftKey) {
      const prefix = field.value.trim().toLowerCase();
      if (!prefix || lastTab === field.value || commands.includes(prefix))
        return;
      const matches = commands.filter((c) => c.startsWith(prefix));
      if (!matches.length) return;
      interrupt();
      e.preventDefault();
      if (matches.length === 1) field.value = matches[0];
      else append(matches.join("  "), "answer");
      lastTab = field.value;
      return;
    }
    lastTab = "";
    if (e.key === "Escape") {
      field.value = "";
      cursor = history.length;
      return;
    }
    if ((e.key === "ArrowUp" || e.key === "ArrowDown") && history.length) {
      e.preventDefault();
      interrupt();
      if (cursor === history.length) draft = field.value;
      cursor = Math.max(
        0,
        Math.min(history.length, cursor + (e.key === "ArrowUp" ? -1 : 1)),
      );
      field.value = history[cursor] ?? draft;
      field.setSelectionRange(field.value.length, field.value.length);
    }
  };
  el("terminal").onsubmit = (e) => {
    e.preventDefault();
    execute(field.value);
    field.value = "";
    lastTab = "";
  };
  studio
    .querySelectorAll<HTMLButtonElement>("[data-run]")
    .forEach((b) => (b.onclick = () => execute(b.dataset.run!)));
  el("reboot").onclick = () => start();
}
