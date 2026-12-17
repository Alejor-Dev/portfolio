import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

function verify(route, lang, visited = new Set()) {
  if (visited.has(route)) return;
  visited.add(route);
  const html = readFileSync(join("dist", route, "index.html"), "utf8");
  assert.ok(html.includes('lang="' + lang + '"'), route);
  assert.doesNotMatch(html, /proyect-cv-ia|project-cv\.ia|cv-perfecto/i);
  assert.doesNotMatch(html, /gods-eye-view|God.s Eye View/i);
  if (route.endsWith("/codest/")) {
    assert.ok(html.includes('href="https://github.com/Alejor-Dev/CodeST"'));
    assert.ok(html.includes("Tree-sitter"));
  }
  if (route.endsWith("/job-radar/")) {
    assert.ok(html.includes('href="https://github.com/Alejor-Dev/job-radar"'));
    assert.ok(html.includes("/previews/job-radar-960.webp"));
  }
  for (const [, path] of html.matchAll(/(?:src|href)="(\/[^"?#]*)/g)) {
    const local = join("dist", decodeURIComponent(path));
    assert.ok(existsSync(local), path);
    if (statSync(local).isDirectory())
      verify(path, path.startsWith("/en/") ? "en" : "es", visited);
    if (path.endsWith(".pdf"))
      assert.ok(readFileSync(local).toString("ascii", 0, 5) === "%PDF-");
  }
  for (const [, candidates] of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const candidate of candidates.split(",")) {
      const path = candidate.trim().split(/\s+/)[0];
      if (path.startsWith("/")) assert.ok(existsSync(join("dist", path)), path);
    }
  }
  if (route === "/" || route === "/en/") {
    assert.doesNotMatch(html, /repo-count|follower-count|Repos públicos|Public repos|Seguidores|Followers/i);
    for (const id of [
      "labs", "bench", "expand", "particles", "shape", "rate", "density", "zoom",
      "numbers", "method", "tempo", "code", "live",
      "sobre_mi",
      "terminal",
      "command",
      "log",
      "rain",
      "activity",
      "reboot",
      "studio-motion",
    ]) {
      assert.equal(
        html.split('id="' + id + '"').length - 1,
        1,
        id + " on " + route,
      );
    }
    for (let i = 0; i < 3; i++) {
      assert.ok(html.includes('aria-controls="page-' + i + '"'));
      assert.ok(html.includes('aria-labelledby="file-' + i + '"'));
    }
    assert.equal(html.match(/data-mode="[012]"/g)?.length, 3);
    assert.match(html, /<iframe[^>]*id="live"[^>]*sandbox(?:=""|\s|>)/);
    const tools = [...html.matchAll(/data-tool="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(tools.length, 50);
    assert.equal(html.match(/data-tool="[^"]+" aria-label="[^"]+"/g)?.length, tools.length);
    assert.equal(new Set(tools).size, tools.length);
    assert.equal(html.match(/data-info[ >]/g)?.length, tools.length);
    assert.equal(html.match(/data-specialty[ >]/g)?.length, 7);
    assert.ok(html.includes('id="st-map"'));
    const fourth = [...html.matchAll(/data-tags="([^"]+)"/g)][3];
    assert.ok(fourth[1].split(",").includes("Rust"));
    assert.match(html, /data-category="04 \/ (Editor de código|Code editor)"[^>]*>[\s\S]*?<h3>CodeST<\/h3>/);
    assert.ok(html.includes(lang === "en" ? 'href="/en/projects/codest/"' : 'href="/proyectos/codest/"'));
    const cards = html.match(/data-tags=/g)?.length ?? 0;
    assert.ok(cards >= 15);
    const stories = [...html.matchAll(/data-steps="([^"]+)"/g)];
    assert.equal(stories.length, cards);
    for (const [, story] of stories)
      assert.equal(story.split("|").filter(Boolean).length, 3);
    assert.equal(html.match(/class="preview-open"/g)?.length, cards);
    const illustrations = [...html.matchAll(/id="(glass-[^"]+)"/g)];
    assert.equal(new Set(illustrations.map((m) => m[1])).size, cards);
    for (const [, path] of html.matchAll(/data-picture="(\/[^"]+)"/g))
      assert.ok(existsSync(join("dist", path)), path);
    const courses = [
      ...html.matchAll(
        /<article [^>]*data-provider="([^"]+)"[^>]*data-access="(public|email)"[^>]*>([\s\S]*?)<\/article>/g,
      ),
    ];
    assert.ok(courses.length >= 15);
    assert.ok(new Set(courses.map((m) => m[1])).size >= 8);
    for (const [, , access, body] of courses) {
      assert.match(
        body,
        access === "public"
          ? /href="https:\/\//
          : /href="mailto:[^"]+\?subject=.+"/,
      );
    }
    assert.ok(
      html.includes(
        lang === "en"
          ? "Introduction to Web Programming</h3>"
          : "Introducción a la Programación Web</h3>",
      ),
    );
  }
}
const visited = new Set();
verify("/", "es", visited);
for (const route of ["/proyectos/job-radar/", "/en/projects/job-radar/"])
  assert.ok(visited.has(route), route);
assert.ok(visited.size >= 14);
console.log("Validated local links and assets across", visited.size, "pages.");
