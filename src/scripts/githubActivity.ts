type Profile = { public_repos: number; followers: number };
type Activity = { repo: string; kind: string; date: string };
type Snapshot = { profile?: Profile; event?: Activity; time: number };
const key = "portfolio-public-github-24";
const endpoint = "https://api.github.com/users/Alejor-Dev";
async function read(suffix: string) {
  const response = await fetch(endpoint + suffix, {
    signal: AbortSignal.timeout(6500),
  });
  if (!response.ok) throw Error("GitHub unavailable");
  return response.json();
}
function validProfile(data?: Profile): data is Profile {
  return (
    !!data &&
    Number.isInteger(data.public_repos) &&
    Number.isInteger(data.followers)
  );
}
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
    const { profile, event } = snapshot;
    if (validProfile(profile)) {
      document.getElementById("repo-count")!.textContent = String(
        profile.public_repos,
      );
      document.getElementById("follower-count")!.textContent = String(
        profile.followers,
      );
    }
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
    const [profile, feed] = await Promise.allSettled([
      read(""),
      read("/events/public?per_page=30"),
    ]);
    pending = false;
    if (profile.status === "fulfilled" && validProfile(profile.value))
      snapshot.profile = profile.value;
    if (feed.status === "fulfilled" && Array.isArray(feed.value)) {
      const item = feed.value.find(
        (e) => labels[e?.type] && /^Alejor-Dev\/[\w.-]+$/i.test(e?.repo?.name),
      );
      if (item)
        snapshot.event = {
          repo: item.repo.name,
          kind: item.type,
          date: item.created_at,
        };
    }
    if (profile.status === "fulfilled" && feed.status === "fulfilled") {
      snapshot.time = Date.now();
      try {
        sessionStorage.setItem(key, JSON.stringify(snapshot));
      } catch {}
    }
    render();
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) void load();
    },
    { rootMargin: "180px" },
  );
  observer.observe(document.getElementById("sobre_mi")!);
  return () => {
    const { profile } = snapshot;
    if (!validProfile(profile)) {
      void load();
      return en
        ? "GitHub data unavailable. Try github."
        : "Datos de GitHub no disponibles. Probá github.";
    }
    return [
      profile.public_repos +
        (en ? " public repositories" : " repositorios públicos"),
      profile.followers + (en ? " followers" : " seguidores"),
      label.textContent,
    ].join(" · ");
  };
}
