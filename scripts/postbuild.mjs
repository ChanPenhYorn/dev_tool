// Post-build cleanup for the static export in out/.
//
// The static export writes three files for the "not found" page: 404.html,
// 404/index.html and _not-found/index.html. Workers static assets serves
// 404.html for a missing URL, but the other two are reachable as /404/ and
// /_not-found/ and answer with HTTP 200, which search engines treat as a
// soft 404. The 404 page also loads the full React runtime, about 180 KB
// gzipped of JavaScript, for a page that only needs a list of links.
//
// This script rewrites the 404 page as a small static HTML file with no
// JavaScript and removes the two directory copies, so every missing URL
// answers 404 with the same light page.
//
// Run automatically after `next build`; see package.json.

import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "out");

/**
 * The tools and guides to list, so a visitor who hits a bad URL has a way in.
 * Each registry is read from its own declaration up to the next one, so a
 * guide slug can never end up in the tool list.
 */
function collectLinks() {
  const site = readFileSync(join(process.cwd(), "src/lib/site.ts"), "utf8");

  const toolsStart = site.indexOf("export const TOOLS");
  const toolsEnd = site.indexOf("export function getTool");
  const guidesStart = site.indexOf("export const GUIDES");
  const guidesEnd = site.indexOf("export function getGuide");

  const toolSlugs = [
    ...site.slice(toolsStart, toolsEnd).matchAll(/slug:\s*"([a-z0-9-]+)"/g),
  ].map((m) => m[1]);

  const guideSlugs = [
    ...site.slice(guidesStart, guidesEnd).matchAll(/slug:\s*"([a-z0-9-]+)"/g),
  ].map((m) => m[1]);

  return { toolSlugs, guideSlugs };
}

function buildNotFoundPage() {
  const { toolSlugs, guideSlugs } = collectLinks();

  const toolLinks = toolSlugs
    .map((slug) => `<li><a href="/tools/${slug}/">/${slug}</a></li>`)
    .join("");
  const guideLinks = guideSlugs
    .map((slug) => `<li><a href="/guides/${slug}/">/${slug}</a></li>`)
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, follow" />
    <title>Page not found — DevPenh</title>
    <style>
      :root { color-scheme: light dark; }
      body {
        margin: 0;
        padding: 2rem 1rem;
        font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
        line-height: 1.5;
        color: #1a1a1a;
        background: #fff;
      }
      main { max-width: 40rem; margin: 0 auto; }
      h1 { font-size: 1.5rem; margin: 0 0 0.5rem; }
      p { margin: 0 0 1rem; color: #555; }
      h2 { font-size: 1rem; margin: 1.5rem 0 0.5rem; }
      ul { list-style: none; padding: 0; margin: 0; columns: 2; }
      li { margin: 0 0 0.25rem; }
      a { color: #2357d9; }
      @media (prefers-color-scheme: dark) {
        body { color: #e8e8e8; background: #101114; }
        p { color: #a0a0a8; }
        a { color: #7ea2ff; }
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Page not found</h1>
      <p>
        That URL does not exist. Every tool on this site runs in your browser
        and is free.
      </p>
      <h2>Tools</h2>
      <ul>${toolLinks}</ul>
      <h2>Guides</h2>
      <ul>${guideLinks}</ul>
    </main>
  </body>
</html>
`;
}

function main() {
  const page = buildNotFoundPage();

  // 404.html is the file Workers static assets serves for a missing URL.
  writeFileSync(join(OUT, "404.html"), page);

  // The directory copies answer with 200, which reads as a soft 404.
  for (const dir of ["404", "_not-found"]) {
    rmSync(join(OUT, dir), { recursive: true, force: true });
  }

  console.log(
    "postbuild: wrote a static 404 page and removed the soft-404 copies",
  );
}

main();
