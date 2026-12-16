type Activity = { repo: string; kind: string; date: string };
type Snapshot = { event?: Activity; time: number };
const key = "portfolio-github-activity";
export function githubActivity(en: boolean) {
  const label = document.getElementById("activity")!;
  const link = label.closest("a")!;
  const labels: Record<string, string> = {
    PushEvent: en ? "Push" : "Push",
    PullRequestEvent: "PR",
    CreateEvent: en ? "Created" : "Creación",
    ReleaseEvent: en ? "Release" : "Versión",
  };
  let snapshot: Snapshot = { time: 0 };
  try {
    const cache = JSON.parse(sessionStorage.getItem(key) || "null");
    if (cache?.time) snapshot = cache;
  } catch {}
  function render() {
    const { event } = snapshot;
    if (
      event &&
      /^Alejor-Dev\/[\w.-]+$/i.test(event.repo) &&
      labels[event.kind] &&
      Number.isFinite(Date.parse(event.date))
    ) {
      const date = new Intl.DateTimeFormat(en ? "en-US" : "es-AR", {
        day: "numeric",
        month: "short",
        timeZone: "America/Argentina/Buenos_Aires",
      }).format(new Date(event.date));
      label.textContent = [
        labels[event.kind],
        event.repo.split("/")[1],
        date,
      ].join(" · ");
      link.href = "https://github.com/" + event.repo;
      link.title = en
        ? "Recent public activity on GitHub"
        : "Actividad pública reciente en GitHub";
    }
  }
  render();
  let pending = false;
  async function load() {
    if (pending || Date.now() - snapshot.time < 900000) return;
    pending = true;
    try {
      const response = await fetch(
        "https://api.github.com/users/Alejor-Dev/events/public?per_page=30",
        { signal: AbortSignal.timeout(6500) },
      );
      if (!response.ok) return;
      const feed = await response.json();
      if (!Array.isArray(feed)) return;
      const item = feed.find(
        (e) => labels[e?.type] && /^Alejor-Dev\/[\w.-]+$/i.test(e?.repo?.name),
      );
      if (item)
        snapshot.event = {
          repo: item.repo.name,
          kind: item.type,
          date: item.created_at,
        };
      else delete snapshot.event;
      snapshot.time = Date.now();
      render();
      sessionStorage.setItem(key, JSON.stringify(snapshot));
    } catch {
      // Keep the last activity or the default profile link.
    } finally {
      pending = false;
    }
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) void load();
    },
    { rootMargin: "180px" },
  );
  observer.observe(document.getElementById("sobre_mi")!);
  return () => {
    void load();
    return snapshot.event && label.textContent
      ? label.textContent
      : en
        ? "GitHub activity unavailable. Try github."
        : "Actividad de GitHub no disponible. Probá github.";
  };
}
