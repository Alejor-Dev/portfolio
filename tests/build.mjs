import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

function verify(route, lang, visited = new Set()) {
  if (visited.has(route)) return;
  visited.add(route);
  const html = readFileSync(join("dist", route, "index.html"), "utf8");
  assert.ok(html.includes('lang="' + lang + '"'), route);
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
    assert.ok((html.match(/data-tags=/g) || []).length >= 15);
    assert.ok((html.match(/data-provider=/g) || []).length >= 15);
  }
}
const visited = new Set();
verify("/", "es", visited);
assert.ok(visited.size >= 14);
console.log("Validated local links and assets across", visited.size, "pages.");
