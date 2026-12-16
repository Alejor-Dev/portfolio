import { particleView } from "./particles";
import { sortFrames } from "./sortFrames";
const el = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const input = (id: string) => el<HTMLInputElement>(id);
const en = document.documentElement.lang === "en";
const t = (es: string, english: string) => (en ? english : es);
const play = t("Iniciar", "Start"),
  pause = t("Pausar", "Pause");
function output(field: HTMLInputElement, value: string) {
  document.querySelector("output[for=" + field.id + "]")!.textContent = value;
}
export function setupLab() {
  const bench = el("bench"),
    dialog = el<HTMLDialogElement>("lab-dialog"),
    expand = el("expand");
  const modes = bench.querySelectorAll<HTMLButtonElement>("[data-mode]");
  const panes = bench.querySelectorAll<HTMLElement>(".lab-pane");
  const shape = el<HTMLSelectElement>("shape"),
    rate = input("rate"),
    density = input("density"),
    zoom = input("zoom");
  const colors = bench.querySelectorAll<HTMLButtonElement>("[data-a]");
  const spin = el("spin"),
    run = el("run");
  const view = particleView(el<HTMLCanvasElement>("particles"));
  let mode = 0,
    visible = false,
    spinning = !document.documentElement.classList.contains("still"),
    running = false;
  function palette(button: HTMLButtonElement) {
    colors.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    const { a, b } = button.dataset;
    bench.style.setProperty("--ice", a!);
    view.paint([a!, b!]);
    view.draw();
  }
  colors.forEach((button) => (button.onclick = () => palette(button)));
  function scene() {
    el("scene-name").textContent = shape.options[shape.selectedIndex].text;
    output(rate, (+rate.value / 10).toFixed(1) + "×");
    output(zoom, zoom.value + "%");
    output(density, density.value);
    view.setZoom(+zoom.value / 100);
    view.rebuild(shape.selectedIndex, +density.value);
    view.draw();
  }
  shape.onchange = () => {
    view.reset();
    scene();
  };
  density.oninput = scene;
  rate.oninput = () => output(rate, (+rate.value / 10).toFixed(1) + "×");
  zoom.oninput = () => {
    output(zoom, zoom.value + "%");
    view.setZoom(+zoom.value / 100);
    view.draw();
  };
  el("restore").onclick = () => {
    shape.selectedIndex = 0;
    for (const field of [rate, density, zoom]) field.value = field.defaultValue;
    view.reset();
    palette(colors[0]);
    scene();
  };
  spin.onclick = () => {
    spinning = !spinning;
    schedule();
  };
  palette(colors[0]);
  scene();
  const method = el<HTMLSelectElement>("method"),
    tempo = input("tempo");
  let values = [8, 3, 11, 6, 2, 10, 4, 12, 7, 1, 9, 5];
  let frames = sortFrames(values, method.value),
    index = 0;
  const bars = values.map(() =>
    el("numbers").appendChild(document.createElement("span")),
  );
  const back = el<HTMLButtonElement>("back"),
    step = el<HTMLButtonElement>("step");
  function show() {
    const { list, a, b, action, comparisons, swaps } = frames[index];
    bars.forEach((bar, i) => {
      bar.style.height = list[i] * 8 + "%";
      bar.className =
        action === "done" ? "done" : i === a || i === b ? action : "";
      const label = document.createElement("b");
      label.textContent = String(list[i]);
      bar.replaceChildren(label);
    });
    const info =
      action === "done"
        ? t("Ordenado", "Sorted")
        : action === "ready"
          ? t("Listo", "Ready")
          : (action === "compare"
              ? t("Comparar", "Compare")
              : t("Intercambio", "Swap")) +
            " · " +
            list[a] +
            " ↔ " +
            list[b];
    el("sort-state").textContent =
      index + " / " + (frames.length - 1) + " · " + info;
    el("metrics").textContent =
      comparisons +
      (comparisons === 1
        ? t(" comparación · ", " comparison · ")
        : t(" comparaciones · ", " comparisons · ")) +
      swaps +
      (swaps === 1 ? t(" cambio", " swap") : t(" cambios", " swaps"));
    back.disabled = !index;
    step.disabled = action === "done";
    if (step.disabled) running = false;
    run.textContent = running
      ? pause
      : step.disabled
        ? t("Repetir", "Replay")
        : play;
  }
  function resetSort() {
    running = false;
    index = 0;
    frames = sortFrames(values, method.value);
    el("strategy").textContent = [
      t(
        "Compara vecinos y mueve el mayor al final de cada pasada.",
        "Compare neighbors and move the largest to the end of each pass.",
      ),
      t(
        "Busca el mínimo restante y lo coloca en la siguiente posición.",
        "Find the remaining minimum and put it in the next position.",
      ),
      t(
        "Inserta cada valor en la parte ya ordenada de la izquierda.",
        "Insert each value into the sorted portion on the left.",
      ),
    ][method.selectedIndex];
    show();
    schedule();
  }
  method.onchange = resetSort;
  el("mix").onclick = () => {
    for (let i = values.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [values[i], values[j]] = [values[j], values[i]];
    }
    resetSort();
  };
  back.onclick = () => {
    running = false;
    index--;
    show();
    schedule();
  };
  step.onclick = () => {
    running = false;
    index++;
    show();
    schedule();
  };
  run.onclick = () => {
    if (step.disabled) index = 0;
    running = !running;
    show();
    schedule();
  };
  function speed() {
    output(tempo, tempo.value + t(" pasos/s", " steps/s"));
  }
  tempo.oninput = speed;
  speed();
  let frame = 0,
    last = 0;
  function tick(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (mode === 0 && spinning) {
      if (now - last >= 1000 / 30) {
        view.draw(Math.min(65, now - last) * 0.0001 * +rate.value);
        last = now;
      }
    } else if (mode === 1 && running) {
      if (now - last >= 1000 / +tempo.value) {
        index++;
        show();
        last = now;
      }
    } else return;
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    spin.textContent = spinning ? pause : play;
    last = performance.now();
    if (visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(bench);
  document.addEventListener("visibilitychange", schedule);
  el("art").addEventListener("motionchange", () => {
    spinning = !document.documentElement.classList.contains("still");
    if (!spinning) running = false;
    show();
    schedule();
  });
  resetSort();
  const preview = editor();
  modes.forEach(
    (button, i) =>
      (button.onclick = () => {
        mode = i;
        modes.forEach((b, j) => {
          b.setAttribute("aria-pressed", String(i === j));
          panes[j].hidden = i !== j;
        });
        running = false;
        show();
        schedule();
        if (i === 2) preview();
      }),
  );
  const openLabel = expand.getAttribute("aria-label")!;
  document.addEventListener("fullscreenchange", () => {
    expand.setAttribute(
      "aria-label",
      document.fullscreenElement === bench ? expand.dataset.close! : openLabel,
    );
  });
  expand.onclick = async () => {
    if (document.fullscreenElement === bench) {
      await document.exitFullscreen();
      return;
    }
    if (document.fullscreenEnabled && !dialog.open) {
      try {
        await bench.requestFullscreen();
        return;
      } catch {
        // Embedded browsers may deny native fullscreen. Use the modal instead.
      }
    }
    if (dialog.open) {
      dialog.close();
      return;
    }
    dialog.append(bench);
    dialog.showModal();
    expand.setAttribute("aria-label", expand.dataset.close!);
    expand.focus();
    if (mode === 2) preview();
  };
  dialog.onclose = () => {
    dialog.before(bench);
    expand.setAttribute("aria-label", openLabel);
    expand.focus({ preventScroll: true });
    if (mode === 2) preview();
  };
}
function editor() {
  const code = el<HTMLTextAreaElement>("code"),
    live = el<HTMLIFrameElement>("live");
  const sample = `<article>
  <small>ALEJO / LABS</small>
  <h1>${t("Hola, mundo", "Hello, world")}</h1>
</article>
<style>
  article {
    color: #64efff;
    border: 2px solid;
    padding: 32px;
    border-radius: 24px;
    background: #101832;
    box-shadow: 0 0 45px #6765ff66;
  }
  small { letter-spacing: 4px }
  h1 { margin: 12px 0 0; color: white }
</style>`;
  code.value = sample;
  function preview() {
    // Only inert markup and inline CSS enter the sandbox. No forms, navigation or remote assets.
    const template = document.createElement("template");
    template.innerHTML = code.value;
    const tags = new Set(
      "style article main section header footer div span p h1 h2 h3 h4 h5 h6 b strong small em i ul ol li pre code br hr button blockquote label aside nav figure figcaption".split(
        " ",
      ),
    );
    for (const node of template.content.querySelectorAll("*")) {
      if (
        node.namespaceURI !== "http://www.w3.org/1999/xhtml" ||
        !tags.has(node.localName)
      ) {
        node.remove();
        continue;
      }
      for (const attr of [...node.attributes])
        if (!["id", "class", "style", "title"].includes(attr.name))
          node.removeAttribute(attr.name);
    }
    live.srcdoc =
      `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><style>body{background:#050b20;margin:0;display:grid;place-content:center;min-height:100vh;font:16px system-ui;color:white;overflow-wrap:anywhere}*{box-sizing:border-box}</style>` +
      template.innerHTML;
  }
  let timer = 0;
  code.oninput = () => {
    clearTimeout(timer);
    timer = window.setTimeout(preview, 180);
  };
  el("example").onclick = () => {
    code.value = sample;
    preview();
    code.focus();
  };
  return preview;
}
