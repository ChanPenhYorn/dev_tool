// Tells Bing (and other IndexNow engines) which pages changed in a deploy.
//
//   node scripts/indexnow.mjs snapshot   before deploying: save the live sitemap
//   node scripts/indexnow.mjs submit     after deploying: submit URLs that are new
//                                        or whose <lastmod> changed
//
// Only public page URLs are sent, never tool input. The key file is
// public/<KEY>.txt; see https://www.indexnow.org/documentation.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";

const KEY = "db48523ea28a8eed15e6d3a2c99aed0f";
const SITE = "https://devpenh.com";
const SNAPSHOT = "node_modules/.cache/indexnow/live-sitemap.xml";
// IndexNow engines are meant to share submissions, but since 2026-11-04 Bing
// (and api.indexnow.org, which forwards to it) answered 403 for this host
// while Yandex accepted the same request. Rotating the key on 2026-11-08
// cleared the stale validation state: Bing and api.indexnow.org now return
// 202. Ping each endpoint directly so one refusal does not silence the
// others. Seznam (Czech Republic) and Naver (South Korea) accepted a test
// submission on 2026-11-06; Yep returned 422 and is left out.
const ENDPOINTS = [
  "https://api.indexnow.org/indexnow",
  "https://www.bing.com/indexnow",
  "https://yandex.com/indexnow",
  "https://search.seznam.cz/indexnow",
  "https://searchadvisor.naver.com/indexnow",
];

/** Map of URL to lastmod ("" when absent). */
function parseSitemap(xml) {
  const entries = new Map();
  for (const [, body] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = body.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (loc)
      entries.set(loc, body.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? "");
  }
  return entries;
}

async function snapshot() {
  const res = await fetch(`${SITE}/sitemap.xml`);
  const xml = res.ok ? await res.text() : "";
  mkdirSync("node_modules/.cache/indexnow", { recursive: true });
  writeFileSync(SNAPSHOT, xml);
  console.log(`indexnow: saved live sitemap (${parseSitemap(xml).size} URLs)`);
}

async function submit() {
  const before = existsSync(SNAPSHOT)
    ? parseSitemap(readFileSync(SNAPSHOT, "utf8"))
    : new Map();
  const after = parseSitemap(readFileSync("out/sitemap.xml", "utf8"));
  const changed = [...after]
    .filter(([url, lastmod]) => before.get(url) !== lastmod)
    .map(([url]) => url);
  if (changed.length === 0) {
    console.log("indexnow: no changed URLs");
    return;
  }
  const body = JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: changed,
  });
  console.log(`indexnow: submitting ${changed.length} URLs`);
  // 200 and 202 mean accepted. A failed ping must not fail the deploy.
  for (const endpoint of ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body,
      });
      console.log(`  ${new URL(endpoint).host}: HTTP ${res.status}`);
    } catch (err) {
      console.warn(`  ${new URL(endpoint).host}: failed (${err.message})`);
    }
  }
  for (const url of changed) console.log(`  ${url}`);
}

const mode = process.argv[2];
try {
  if (mode === "snapshot") await snapshot();
  else if (mode === "submit") await submit();
  else throw new Error("usage: node scripts/indexnow.mjs snapshot|submit");
} catch (err) {
  console.warn(`indexnow: skipped (${err.message})`);
}
