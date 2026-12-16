import { setupGallery } from "./gallery";
const get = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const all = (s: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(s));
const en = document.documentElement.lang === "en";
const t = (es: string, eng: string) => (en ? eng : es);
const clean = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
const menu = get("menu");
function nav(open: boolean) {
  get("nav").classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => {
  const opening = menu.getAttribute("aria-expanded") !== "true";
  nav(opening);
  if (opening) links[0].focus();
};
get("nav").addEventListener("focusout", (e) => {
  if (
    e.relatedTarget instanceof Node &&
    !get("nav").contains(e.relatedTarget) &&
    e.relatedTarget !== menu
  )
    nav(false);
});
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target as Node)) nav(false);
});
const links = all("nav a");
function active() {
  const max = document.documentElement.scrollHeight - innerHeight;
  get("progress").style.transform =
    "scaleX(" + Math.min(1, Math.max(0, scrollY / Math.max(1, max))) + ")";

  const current = links
    .filter(
      (a) =>
        get(a.getAttribute("href")!.slice(1)).getBoundingClientRect().top < 180,
    )
    .pop();
  links.forEach((a) =>
    a === current
      ? a.setAttribute("aria-current", "location")
      : a.removeAttribute("aria-current"),
  );
}
active();
let scheduled = false;
function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    active();
    travel();
    scheduled = false;
  });
}
window.addEventListener("scroll", schedule, { passive: true });
new ResizeObserver(schedule).observe(document.body);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let paused = localStorage.getItem("still") === "true";
const still = () => paused || reduce.matches;
function motion() {
  document.documentElement.classList.toggle("still", still());
  for (const id of ["motion", "toggle"]) {
    get(id).textContent = reduce.matches
      ? t("Movimiento reducido", "Reduced motion")
      : paused
        ? t("Activar animaciones", "Enable motion")
        : t("Pausar animaciones", "Pause motion");
    get<HTMLButtonElement>(id).disabled = reduce.matches;
    get(id).onclick = () => {
      paused = !paused;
      localStorage.setItem("still", String(paused));
      motion();
    };
  }
  const pause = get("pause");
  pause.hidden = reduce.matches;
  pause.setAttribute("aria-label", get("motion").textContent!);
  pause.title = get("motion").textContent!;
  pause.onclick = () => get("motion").click();
  get("art").dispatchEvent(new Event("motionchange"));
}
motion();
reduce.onchange = motion;
const roles = [
  "Backend & APIs",
  t("Inteligencia artificial", "Artificial intelligence"),
  t("Automatización", "Automation"),
  "AI Agents & MCP",
];
let index = 0;
let inView = true;
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  get("art").classList.toggle("offscreen", !inView);
}).observe(get("art"));
setInterval(() => {
  if (
    !still() &&
    !document.hidden &&
    inView &&
    !document.querySelector(".hero:focus-within")
  )
    get("role").textContent = roles[++index % roles.length];
}, 3200);
const art = get("art");
const projectsSection = get("proyectos");
const hero = document.querySelector<HTMLElement>(".hero")!;
const ease = (x: number) => {
  const a = Math.max(0, Math.min(1, x));
  return a * a * (3 - 2 * a);
};
function travel() {
  const top = projectsSection.getBoundingClientRect().top;
  const ratio = still()
    ? 0
    : ease((innerHeight * 0.87 - top) / (innerHeight * 0.68));
  art.dataset.travel = ratio.toFixed(3);
  hero.style.setProperty("--flight", String(ratio));
  projectsSection.style.setProperty(
    "--arrival",
    String(
      still() ? 1 : ease((innerHeight * 0.91 - top) / (innerHeight * 0.5)),
    ),
  );
}
let started = false;
function boot() {
  travel();
  if (
    started ||
    still() ||
    (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData
  )
    return;
  started = true;
  import("./laptop")
    .then(({ mount }) => mount(art, still))
    .catch(() => art.classList.remove("live"));
}
art.addEventListener("motionchange", boot);
boot();
const query = get<HTMLInputElement>("query"),
  filter = get<HTMLSelectElement>("filter"),
  more = get("more");
const cards = all(".project");
setupGallery(cards, still, en);
let expanded = false;
function update() {
  const term = clean(query.value);
  let count = 0;
  cards.forEach((card, i) => {
    card.hidden =
      !(term || filter.value || expanded || i < 6) ||
      !clean(
        [
          card.dataset.category,
          card.querySelector("h3")?.textContent,
          card.querySelector("p")?.textContent,
          card.querySelector(".row")?.textContent,
        ].join(" "),
      ).includes(term) ||
      (!!filter.value && !card.dataset.tags!.split(",").includes(filter.value));
    if (!card.hidden) count++;
  });
  more.hidden = !!(term || filter.value);
  more.textContent = expanded
    ? t("Ver destacados", "Show featured")
    : t(
        "Ver los " + cards.length + " proyectos",
        "View all " + cards.length + " projects",
      );
  get("resetFilters").hidden = !more.hidden;
  get("count").textContent =
    count === 0
      ? t(
          "Sin coincidencias. Probá con otra tecnología.",
          "No matches. Try another technology.",
        )
      : more.hidden
        ? count + " " + t("resultados", "results")
        : "";
}
get("resetFilters").onclick = () => {
  query.value = "";
  filter.value = "";
  update();
  query.focus();
};
query.oninput = filter.onchange = update;
more.onclick = () => {
  expanded = !expanded;
  update();
  if (!expanded) get("proyectos").scrollIntoView();
};
all("[data-tech]").forEach(
  (b) =>
    (b.onclick = () => {
      query.value = "";
      filter.value = b.dataset.tech!;
      update();
      get("proyectos").scrollIntoView();
      filter.focus({ preventScroll: true });
    }),
);
update();
const provider = get<HTMLSelectElement>("provider");
provider.onchange = () =>
  all("details[data-provider]").forEach(
    (d) =>
      (d.hidden = !!provider.value && d.dataset.provider !== provider.value),
  );
const palette = get<HTMLDialogElement>("palette"),
  search = get<HTMLInputElement>("commandSearch");
const actions = all("#results>*");
search.oninput = () =>
  actions.forEach(
    (a) =>
      (a.hidden = !clean(a.textContent || "").includes(clean(search.value))),
  );
search.onkeydown = (e) => {
  if (e.key === "Enter") actions.find((a) => !a.hidden)?.click();
};
get("search").onclick = () => {
  search.value = "";
  actions.forEach((a) => (a.hidden = false));
  palette.showModal();
  search.focus();
};
get("close").onclick = () => palette.close();
get("results").addEventListener("click", () => palette.close());
document.addEventListener("keydown", (e) => {
  if (get<HTMLDialogElement>("viewer").open) return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    palette.open ? palette.close() : get("search").click();
  }
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    nav(false);
    menu.focus();
  }
});
const log = get("log"),
  help = log.innerText.split("$ help").pop();
function run(cmd: string) {
  let out = "";
  switch (cmd) {
    case "clear":
      log.textContent = "";
      return;
    case "matrix":
      document.body.classList.toggle("matrix");
      out = "01000001 01010010";
      break;
    case "about":
    case "whoami":
      out = get("bio").innerText;
      break;
    case "help":
      out = help || "";
      break;
    case "github":
      window.open("https://github.com/Alejor-Dev", "_blank", "noopener");
      break;
    case "cv":
      get("cv").click();
      break;
    case "projects":
    case "contact":
    case "skills":
    case "education":
      get(
        {
          projects: "proyectos",
          contact: "contacto",
          skills: "tecnologias",
          education: "certificados",
        }[cmd],
      ).scrollIntoView();
      break;
    default:
      out = t("Probá con help", "Try help");
  }
  log.textContent = ((log.textContent || "") + "\n$ " + cmd + "\n" + out).slice(
    -3000,
  );
  log.scrollTop = log.scrollHeight;
}
get("terminal").onsubmit = (e) => {
  e.preventDefault();
  const field = document.querySelector<HTMLInputElement>("[name=command]")!;
  run(clean(field.value));
  field.value = "";
};
all("[data-run]").forEach((b) => (b.onclick = () => run(b.dataset.run!)));
const email =
  document.querySelector<HTMLAnchorElement>("#contacto a")!.innerText;
get("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(email);
    get("copy").textContent = t("Copiado", "Copied");
  } catch {
    window.prompt("Email", email);
  }
};
const form = get<HTMLFormElement>("message");
// Netlify strips data-netlify when it registers a static form.
const direct = !form.hasAttribute("data-netlify");
if (direct) {
  get("sendLabel").textContent = t("Enviar mensaje", "Send message");
  form.querySelector("p")!.textContent = "";
}
function prepareEmail(status: HTMLElement) {
  const data = new FormData(form);
  const message = [
    data.get("message"),
    "",
    data.get("name"),
    data.get("email"),
  ].join("\r\n");
  const link = document.createElement("a");
  link.className = "accent";
  link.textContent = t("Abrir correo ↗", "Open email ↗");
  link.href =
    "mailto:" +
    email.trim() +
    "?subject=Portfolio&body=" +
    encodeURIComponent(message);
  status.textContent = t(
    "Enviá el borrador desde tu aplicación de correo. ",
    "Send the draft from your email app. ",
  );
  status.append(link);
  link.click();
}
form.onsubmit = async (e) => {
  e.preventDefault();
  const button = form.querySelector("button")!,
    status = form.querySelector("p")!;
  if (!direct) return prepareEmail(status);
  button.disabled = true;
  status.textContent = t("Enviando…", "Sending…");
  try {
    const body = new URLSearchParams();
    new FormData(form).forEach((value, key) => body.append(key, String(value)));
    const response = await fetch("/", { method: "POST", body });
    if (!response.ok || ["localhost", "127.0.0.1"].includes(location.hostname))
      throw Error();
    status.textContent = t(
      "Mensaje enviado. ¡Gracias!",
      "Message sent. Thanks!",
    );
    form.reset();
  } catch {
    status.textContent = t("Envío sin confirmar. ", "Delivery unconfirmed. ");
    const fallback = document.createElement("button");
    fallback.type = "button";
    fallback.className = "accent";
    fallback.textContent = t("Preparar correo", "Prepare email");
    fallback.onclick = () => prepareEmail(status);
    status.append(fallback);
  } finally {
    button.disabled = false;
  }
};
async function activity() {
  try {
    const key = "github-profile-v2";
    let data = JSON.parse(sessionStorage.getItem(key) || "null");
    if (!data || Date.now() - data.time > 900000) {
      const r = await fetch("https://api.github.com/users/Alejor-Dev");
      if (!r.ok) return;
      const { public_repos, followers } = await r.json();
      data = { public_repos, followers, time: Date.now() };
      sessionStorage.setItem(key, JSON.stringify(data));
    }
    get("activity").textContent =
      data.public_repos +
      t(" repositorios públicos · ", " public repositories · ") +
      data.followers +
      t(" seguidores", " followers");
  } catch {
    /* Keep the profile link available offline. */
  }
}
const observer = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    observer.disconnect();
    activity();
  }
});
observer.observe(get("activity").parentElement!);
get("launch").onclick = async () => {
  const button = get<HTMLButtonElement>("launch");
  button.disabled = true;
  button.textContent = t("Cargando…", "Loading…");
  try {
    const { launch } = await import("./lab");
    launch(get("lab"), still);
    button.hidden = true;
  } catch {
    button.textContent = t(
      "WebGL no disponible. Reintentar",
      "WebGL unavailable. Retry",
    );
    button.disabled = false;
  }
};

// Match a question against rendered content without sending visitor data to a server.
const ask = get<HTMLFormElement>("ask");
const answers = get("answers");
const normalize = (text: string) =>
  clean(text)
    .replace(/inteligencia artificial|artificial intelligence|\bai\b/g, "ia")
    .replace(/\bapis?\b/g, "api")
    .replace(/\b(agentes?|agents?)\b/g, "agent");
const sources = [
  ...cards.map((card) => ({
    title: card.querySelector("h3")!.textContent!,
    text: card.querySelector("p")!.textContent!,
    keys: card.dataset.tags!,
    href: card.querySelector("a")!.href,
  })),
  {
    title: "Alejo Rodríguez",
    text: get("bio").innerText,
    keys: "about who bio quien",
    href: "#sobre_mi",
  },
  {
    title: t("Formación", "Education"),
    text: all(".timeline>div")
      .map((el) => el.innerText.replace(/\n/g, " "))
      .join(" · "),
    keys: "estudio formacion ingles english education certificados certificates",
    href: "#certificados",
  },
  {
    title: t("Contacto", "Contact"),
    text: email,
    keys: "contacto correo mail contactar linkedin email contact contactarlo",
    href: "#contacto",
  },
  {
    title: "Stack",
    text: all(".skills h3")
      .map((el) => el.innerText)
      .join(" · "),
    keys:
      "skills technologies tecnologias " +
      all(".skills .row>*")
        .map((el) => el.innerText)
        .join(" "),
    href: "#tecnologias",
  },
];
ask.onsubmit = (e) => {
  e.preventDefault();
  const terms = normalize(ask.querySelector("input")!.value)
    .split(/[^a-z0-9+#]+/)
    .filter(
      (w) =>
        w.length > 1 &&
        ![
          "de",
          "en",
          "la",
          "los",
          "que",
          "del",
          "las",
          "por",
          "alejo",
          "para",
          "con",
          "tiene",
          "una",
          "what",
          "the",
          "has",
          "with",
          "does",
          "and",
          "his",
          "projects",
          "proyectos",
        ].includes(w),
    );
  answers.replaceChildren();
  const matches = sources
    .map((s) => {
      const words = normalize(s.title + " " + s.text + " " + s.keys).split(
        /[^a-z0-9+#]+/,
      );
      return {
        ...s,
        score: terms.filter((term) => words.includes(term)).length,
      };
    })
    .filter((s) => s.score || !terms.length)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  for (const match of matches) {
    const link = document.createElement("a");
    link.href = match.href;
    link.textContent = match.title + " — " + match.text + " ↗";
    answers.append(link);
  }
  if (!matches.length)
    answers.textContent =
      t("Sin coincidencias. Podés escribirme a ", "No matches. Please email ") +
      email;
};
