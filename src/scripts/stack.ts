export function setupStack(openGallery: (tag: string) => void) {
  const root = document.getElementById("tecnologias")!;
  const buttons = (s: string) =>
    Array.from(root.querySelectorAll<HTMLButtonElement>(s));
  const tools = buttons("[data-tool]"),
    filters = buttons("[data-group]"),
    panels = root.querySelectorAll<HTMLElement>("[data-info]");
  const lines = root.querySelector<SVGSVGElement>(".st-lines")!;
  const [grid, map] = buttons(".st-modes button");
  const [prev, next] = buttons(".st-foot button");
  const relation = root.querySelector<HTMLElement>("#st-relation")!;
  const related = root.querySelector(".st-related")!;
  const size = 12;
  let pool = tools,
    active = tools[0],
    network = false;
  function select(tool: HTMLButtonElement) {
    active = tool;
    const index = pool.indexOf(active);
    const start = Math.floor(index / size) * size;
    const ids = active.dataset.projects!.split(" ").filter(Boolean);
    const peers = pool.filter((t) => t !== active);
    const shared = peers.filter((t) =>
      t.dataset.projects!.split(" ").some((id) => ids.includes(id)),
    );
    const same = peers.filter((t) => t.dataset.kind === active.dataset.kind);
    const neighbors = (shared.length ? shared : same).slice(0, 6);
    relation.textContent = shared.length
      ? relation.dataset.project!
      : relation.dataset.groupLabel!;
    const positions = [
      [0],
      [2],
      [2, 5],
      [0, 2, 4],
      [0, 1, 3, 4],
      [0, 1, 2, 4, 5],
      [0, 1, 2, 3, 4, 5],
    ][neighbors.length];
    related.replaceChildren(
      ...neighbors.map((t) => {
        const b = document.createElement("button");
        b.textContent = t.getAttribute("aria-label");
        b.onclick = () => {
          select(t);
          t.focus({ preventScroll: true });
        };
        return b;
      }),
    );
    root.classList.toggle("st-network", network);
    grid.setAttribute("aria-pressed", String(!network));
    map.setAttribute("aria-pressed", String(network));
    Array.from(lines.children).forEach((line, i) =>
      line.toggleAttribute("hidden", !positions.includes(i)),
    );
    tools.forEach((t, i) => {
      const selected = active === t;
      panels[i].hidden = !selected;
      t.setAttribute("aria-pressed", String(selected));
      const slot = positions[neighbors.indexOf(t)];
      t.hidden = network
        ? !selected && slot === undefined
        : !pool.slice(start, start + size).includes(t);
      if (network && slot !== undefined) {
        const line = lines.children[slot];
        t.style.left = line.getAttribute("x2") + "%";
        t.style.top = line.getAttribute("y2") + "%";
      } else {
        t.style.left = "";
        t.style.top = "";
      }
    });
    const end = Math.min(start + size, pool.length);
    root.querySelector("#st-count")!.textContent =
      (network ? index + 1 : start + 1 + " – " + end) + " / " + pool.length;
    prev.disabled = next.disabled = !network && pool.length <= size;
  }
  filters.forEach(
    (f) =>
      (f.onclick = () => {
        filters.forEach((b) => b.setAttribute("aria-pressed", String(f === b)));
        pool =
          f.dataset.group === "-1"
            ? tools
            : tools.filter((t) => t.dataset.kind === f.dataset.group);
        select(pool[0]);
      }),
  );
  grid.onclick = () => {
    network = false;
    select(active);
  };
  map.onclick = () => {
    network = true;
    select(active);
  };
  tools.forEach((t) => (t.onclick = () => select(t)));
  function step(delta: number) {
    const unit = network ? 1 : size;
    const page = Math.floor(pool.indexOf(active) / unit);
    const pages = Math.ceil(pool.length / unit);
    select(pool[((page + delta + pages) % pages) * unit]);
  }
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  buttons("[data-tech]").forEach(
    (b) => (b.onclick = () => openGallery(b.dataset.tech!)),
  );
  select(active);
}
