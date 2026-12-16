export function setupGallery(
  cards: HTMLElement[],
  still: () => boolean,
  en: boolean,
) {
  const el = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.getElementById(id) as T;
  const t = (es: string, eng: string) => (en ? eng : es);
  const viewer = el<HTMLDialogElement>("viewer");
  const picture = el<HTMLImageElement>("picture");
  const visit = el<HTMLAnchorElement>("visit");
  const playback = el<HTMLButtonElement>("playback");
  const swap = el<HTMLButtonElement>("swap");
  let selected: HTMLElement,
    visible: HTMLElement[] = [],
    step = 0,
    paused = false,
    timer = 0;
  function refresh() {
    clearTimeout(timer);
    const playing =
      !paused && !still() && picture.hidden && viewer.open && !document.hidden;
    viewer.classList.toggle("playing", playing);
    playback.hidden = still();
    playback.textContent = paused
      ? t("Reproducir", "Play")
      : t("Pausar", "Pause");
    el("stage").dataset.phase = String(step);
    Array.from(el("steps").children).forEach((item, i) => {
      if (i === step) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
    if (playing)
      timer = window.setTimeout(() => {
        step = (step + 1) % 3;
        refresh();
      }, 2600);
  }
  function mode(capture: boolean) {
    picture.hidden = !capture;
    el("model").hidden = capture;
    el("walkthrough").hidden = capture;
    swap.querySelector("span")!.textContent = capture
      ? t("Recorrido", "Walkthrough")
      : t("Ver captura", "Show screenshot");
    swap
      .querySelectorAll("svg")
      .forEach((svg, i) =>
        svg.toggleAttribute("hidden", i === Number(!capture)),
      );
    if (capture) {
      const image = selected.dataset.picture!;
      if (image.endsWith("-960.webp")) {
        picture.sizes = "(max-width: 640px) 90vw, 590px";
        picture.srcset =
          image.replace("-960.webp", "-480.webp") + " 480w, " + image + " 960w";
      }
      picture.src = image;
    }
    refresh();
  }
  function show(card: HTMLElement) {
    selected = card;
    step = 0;
    const title = card.querySelector("h3")!.textContent!;
    viewer.style.setProperty("--tint", card.style.getPropertyValue("--tint"));
    el("viewer-category").textContent = card.dataset.category!;
    el("viewer-title").textContent = title;
    const model = card
      .querySelector(".hologram")!
      .cloneNode(true) as SVGElement;
    const paint = model.querySelector("linearGradient")!;
    paint.id = "preview-glass";
    model
      .querySelector('g[fill^="url"]')!
      .setAttribute("fill", "url(#preview-glass)");
    el("model").replaceChildren(model);
    const link = card.querySelector("a")!;
    visit.href = link.href;
    visit.textContent =
      link.textContent!.trim() +
      (link.origin === location.origin ? " →" : " ↗");
    picture.removeAttribute("src");
    picture.removeAttribute("srcset");
    picture.alt = t("Captura de ", "Screenshot of ") + title;
    swap.hidden = !card.dataset.picture;
    el("steps").replaceChildren(
      ...card.dataset.steps!.split("|").map((label, i) => {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.textContent = label;
        button.onclick = () => {
          step = i;
          paused = true;
          refresh();
        };
        item.append(button);
        return item;
      }),
    );
    el("position").textContent =
      title + " · " + (visible.indexOf(card) + 1) + " / " + visible.length;
    el<HTMLButtonElement>("previous").disabled = el<HTMLButtonElement>(
      "next",
    ).disabled = visible.length === 1;
    mode(false);
    viewer.scrollTop = 0;
  }
  function cycle(delta: number) {
    if (visible.length > 1)
      show(
        visible[
          (visible.indexOf(selected) + delta + visible.length) % visible.length
        ],
      );
  }
  el("previous").onclick = () => cycle(-1);
  el("next").onclick = () => cycle(1);
  el("dismiss").onclick = () => viewer.close();
  playback.onclick = () => {
    paused = !paused;
    refresh();
  };
  swap.onclick = () => mode(picture.hidden);
  viewer.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      cycle(e.key === "ArrowRight" ? 1 : -1);
      if (
        document.activeElement === document.body ||
        !viewer.contains(document.activeElement) ||
        (document.activeElement === swap && swap.hidden)
      )
        el("dismiss").focus();
    }
  };
  viewer.onclose = () => {
    clearTimeout(timer);
    el("model").replaceChildren();
    picture.removeAttribute("src");
    picture.removeAttribute("srcset");
  };
  viewer.onclick = (e) => {
    if (e.target !== viewer) return;
    const b = viewer.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      viewer.close();
  };
  document.addEventListener("visibilitychange", () => {
    if (viewer.open) refresh();
  });
  el("art").addEventListener("motionchange", () => {
    if (viewer.open) refresh();
  });
  for (const card of cards) {
    const foil = card.querySelector<HTMLElement>(".foil")!;
    const preview = card.querySelector<HTMLButtonElement>(".preview-open")!;
    preview.onclick = () => {
      visible = cards.filter((c) => !c.hidden);
      paused = false;
      show(card);
      viewer.showModal();
      refresh();
    };
    let frame = 0;
    // Measure the stationary outer element so tilt never feeds back into pointer coordinates.
    card.onpointermove = (e) => {
      if (still() || e.pointerType === "touch" || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = card.getBoundingClientRect();
        if (!rect.width || still()) return;
        const x = (e.clientX - rect.left) / rect.width,
          y = (e.clientY - rect.top) / rect.height;
        foil.style.setProperty("--x", 100 * x + "%");
        foil.style.setProperty("--y", 100 * y + "%");
        foil.style.setProperty("--tiltX", (0.5 - y) * 10 + "deg");
        foil.style.setProperty("--tiltY", (x - 0.5) * 12 + "deg");
      });
    };
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      foil.removeAttribute("style");
    }
    card.onpointerleave = card.onpointercancel = reset;
    el("art").addEventListener("motionchange", reset);
  }
}
