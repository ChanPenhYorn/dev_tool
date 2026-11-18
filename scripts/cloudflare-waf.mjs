// Applies the bot-blocking custom rules from docs/bot-traffic-audit.md §5.
//
//   node scripts/cloudflare-waf.mjs           dry run: print what would change
//   node scripts/cloudflare-waf.mjs --apply   write the rules to Cloudflare
//
// Needs a token with Zone → WAF → Edit. The Wrangler OAuth token in
// ~/.wrangler/config does NOT have that scope, so create a dedicated token:
//   Dashboard → My Profile → API Tokens → Create Token → "Edit zone WAF"
//
// Existing custom rules are preserved; rules are matched by description and
// replaced in place, so re-running is safe.

const ZONE_ID =
  process.env.CLOUDFLARE_ZONE_ID ?? "67f4d2e087422f1068593d5312fef260";
const PHASE = "http_request_firewall_custom";
const API = "https://api.cloudflare.com/client/v4";

/** Custom rules, in evaluation order. Keep this in sync with the audit doc. */
const RULES = [
  {
    description: "Block exploit and scanner paths",
    expression:
      '(http.request.uri.path contains "wp-admin") or (http.request.uri.path contains "wp-includes") or (http.request.uri.path contains "wp-content") or (http.request.uri.path contains "wp-login") or (http.request.uri.path contains "wp-config") or (http.request.uri.path contains "xmlrpc.php") or (http.request.uri.path contains "wlwmanifest.xml") or (http.request.uri.path contains "phpmyadmin") or (http.request.uri.path contains "phpinfo.php") or (http.request.uri.path contains "/admin.php") or (http.request.uri.path contains "install.php") or (http.request.uri.path contains "/.env") or (http.request.uri.path contains "/.git") or (http.request.uri.path contains "/.svn") or (http.request.uri.path contains "/.aws") or (http.request.uri.path contains ".DS_Store") or (http.request.uri.path contains "settings.php") or (http.request.uri.path contains "amplify.yml") or (http.request.uri.path contains "media/system/js")',
  },
  {
    description: "Block empty and scanner user agents",
    expression:
      'not (http.request.uri.path in {"/ads.txt" "/robots.txt"}) and ((http.user_agent eq "") or (lower(http.user_agent) contains "sqlmap") or (lower(http.user_agent) contains "nikto") or (lower(http.user_agent) contains "nmap") or (lower(http.user_agent) contains "masscan") or (lower(http.user_agent) contains "zgrab") or (lower(http.user_agent) contains "censys") or (lower(http.user_agent) contains "python-requests") or (lower(http.user_agent) contains "python-urllib") or (lower(http.user_agent) contains "go-http-client") or (lower(http.user_agent) contains "libwww") or (lower(http.user_agent) contains "scrapy") or (lower(http.user_agent) contains "semrush") or (lower(http.user_agent) contains "ahrefs") or (lower(http.user_agent) contains "mj12bot") or (lower(http.user_agent) contains "dotbot") or (lower(http.user_agent) contains "petalbot") or (lower(http.user_agent) contains "bytespider") or (lower(http.user_agent) contains "headlesschrome") or (lower(http.user_agent) contains "phantomjs"))',
  },
  {
    description: "Block script extensions on a static site",
    expression:
      '(ends_with(http.request.uri.path, ".php")) or (ends_with(http.request.uri.path, ".asp")) or (ends_with(http.request.uri.path, ".aspx")) or (ends_with(http.request.uri.path, ".jsp")) or (ends_with(http.request.uri.path, ".cgi")) or (ends_with(http.request.uri.path, ".bak")) or (ends_with(http.request.uri.path, ".old")) or (ends_with(http.request.uri.path, ".sql")) or (ends_with(http.request.uri.path, ".env"))',
  },
];

const apply = process.argv.includes("--apply");
const token = process.env.CLOUDFLARE_API_TOKEN;

async function api(method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!json.success) {
    const detail = (json.errors ?? [])
      .map((e) => `${e.code}: ${e.message}`)
      .join("; ");
    throw new Error(`${method} ${path} failed — ${detail || res.status}`);
  }
  return json.result;
}

/** Merge our rules into the existing list, preserving everything else. */
function merge(existing) {
  const ours = new Set(RULES.map((r) => r.description));
  const kept = existing.filter((r) => !ours.has(r.description));
  const added = RULES.map((r) => ({
    action: "block",
    enabled: true,
    description: r.description,
    expression: r.expression,
  }));
  return [...kept, ...added];
}

async function main() {
  if (!token) {
    console.error(
      "cloudflare-waf: set CLOUDFLARE_API_TOKEN (needs Zone → WAF → Edit)",
    );
    process.exit(1);
  }

  const rulesets = await api(
    "GET",
    `/zones/${ZONE_ID}/rulesets?phase=${PHASE}`,
  );
  const current = rulesets?.[0];
  const existing = current?.rules ?? [];
  const next = merge(existing);

  console.log(
    `cloudflare-waf: ${apply ? "applying" : "dry run"} — zone ${ZONE_ID}`,
  );
  console.log(`  existing custom rules: ${existing.length}`);
  for (const r of RULES) console.log(`  + ${r.description}`);
  console.log(`  resulting rules: ${next.length}`);

  if (!apply) {
    console.log("\nRe-run with --apply to write these rules.");
    return;
  }

  if (current) {
    await api("PUT", `/zones/${ZONE_ID}/rulesets/${current.id}`, {
      rules: next,
    });
  } else {
    await api("POST", `/zones/${ZONE_ID}/rulesets`, {
      name: "Custom rules",
      kind: "zone",
      phase: PHASE,
      rules: next,
    });
  }
  console.log("cloudflare-waf: done");
}

main().catch((err) => {
  console.error(`cloudflare-waf: ${err.message}`);
  process.exit(1);
});
