import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "how-to-monitor-an-api-endpoint";
const guide = getGuide(SLUG);

export const metadata = pageMetadata({
  title: guide.title,
  description: guide.description,
  path: `/guides/${SLUG}/`,
});

export default function Page() {
  return (
    <GuideLayout slug={SLUG}>
      <p>
        An endpoint can return <code>200 OK</code> and still be broken: an empty
        list, an error message inside a JSON body, a field that changed type, or
        a response that takes eight seconds. This guide covers what to check,
        how to script those checks yourself with tested <code>curl</code> and
        Node.js examples, and what the free tiers of common hosted monitors
        include.
      </p>

      <h2>What to check</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Check</th>
            <th>Catches</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Status code is 2xx</td>
            <td>Crashes, failed deploys, auth and routing errors</td>
          </tr>
          <tr>
            <td>Content type is JSON</td>
            <td>
              A proxy, CDN or login page answering with HTML instead of your API
            </td>
          </tr>
          <tr>
            <td>A known value in the body</td>
            <td>
              &quot;Successful&quot; responses that carry an error or empty data
            </td>
          </tr>
          <tr>
            <td>Response time under a limit</td>
            <td>Slow queries and overloaded servers before they time out</td>
          </tr>
          <tr>
            <td>TLS certificate expiry</td>
            <td>Renewals that failed silently</td>
          </tr>
          <tr>
            <td>Heartbeat from scheduled jobs</td>
            <td>
              Cron jobs and workers that stopped running. These do not serve
              requests, so they have to report in instead of being probed.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Pick a lightweight endpoint that exercises the real dependencies, such
        as a <code>/health</code> route that queries the database, or a cheap
        read-only call. Use a dedicated, read-only credential for it, never a
        personal or admin token.
      </p>

      <h2>A check script with curl and jq</h2>
      <p>
        This script fails (exit status 1) when the status is not 2xx, the body
        does not match a <code>jq</code> filter, or the response is slower than
        a limit. It was tested with curl 8.7.1, jq 1.7.1 and bash 3.2 on macOS.
      </p>
      <pre tabIndex={0}>
        <code>{`#!/usr/bin/env bash
# Usage: ./check-api.sh URL JQ_FILTER [MAX_SECONDS]
set -euo pipefail

url=$1
filter=$2
max=\${3:-2}

body=$(mktemp)
trap 'rm -f "$body"' EXIT

read -r code time < <(curl -sS -o "$body" -w '%{http_code} %{time_total}\\n' \\
  --max-time 10 "$url")

if [[ $code != 2* ]]; then
  echo "FAIL $url: HTTP $code" >&2; exit 1
fi
if ! jq -e "$filter" "$body" > /dev/null; then
  echo "FAIL $url: body does not match $filter" >&2; exit 1
fi
if awk -v t="$time" -v m="$max" 'BEGIN { exit !(t > m) }'; then
  echo "FAIL $url: slow response (\${time}s > \${max}s)" >&2; exit 1
fi
echo "OK $url: HTTP $code in \${time}s"`}</code>
      </pre>
      <p>
        Against the public test service httpbin.org it printed (timings vary):
      </p>
      <pre tabIndex={0}>
        <code>{`$ ./check-api.sh https://httpbin.org/json '.slideshow.title == "Sample Slide Show"'
OK https://httpbin.org/json: HTTP 200 in 1.152885s

$ ./check-api.sh https://httpbin.org/status/500 '.'
FAIL https://httpbin.org/status/500: HTTP 500

$ ./check-api.sh https://httpbin.org/delay/3 '.url' 2
FAIL https://httpbin.org/delay/3: slow response (4.047483s > 2s)

$ ./check-api.sh https://nonexistent.invalid/ '.'
curl: (6) Could not resolve host: nonexistent.invalid
FAIL https://nonexistent.invalid/: HTTP 000`}</code>
      </pre>
      <ul>
        <li>
          <code>jq -e</code> sets its exit status from the result, so a filter
          that evaluates to <code>false</code> or <code>null</code> fails the
          check. HTML responses fail too, because <code>jq</code> cannot parse
          them.
        </li>
        <li>
          <code>set -o pipefail</code> matters if you pipe{" "}
          <code>curl | jq</code>: without it, the pipeline&apos;s exit status is{" "}
          <code>jq</code>&apos;s alone and a failed request can go unnoticed.
        </li>
        <li>
          Don&apos;t rely on a specific <code>curl --fail</code> exit code for
          HTTP errors. With curl 8.7.1, a 500 response gave exit code 22 over
          HTTP/1.1 but 56 over HTTP/2. Checking <code>%{"{http_code}"}</code> as
          above avoids the difference.
        </li>
      </ul>

      <h2>The same check in Node.js</h2>
      <p>
        Node.js 18 and later include <code>fetch</code>. This version was tested
        on Node.js 24.21.0:
      </p>
      <pre tabIndex={0}>
        <code>{`// Usage: node check-api.mjs URL
const url = process.argv[2];
const maxMs = 2000;

const started = performance.now();
let res;
try {
  res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
} catch (err) {
  console.error(\`FAIL \${url}: \${err.message}\`);
  process.exit(1);
}
const ms = Math.round(performance.now() - started);

const fail = (why) => {
  console.error(\`FAIL \${url}: \${why}\`);
  process.exit(1);
};
if (!res.ok) fail(\`HTTP \${res.status}\`);
if (!res.headers.get("content-type")?.includes("application/json"))
  fail(\`expected JSON, got \${res.headers.get("content-type")}\`);
const body = await res.json();
if (typeof body.slideshow?.title !== "string") fail("slideshow.title missing");
if (ms > maxMs) fail(\`slow response (\${ms} ms)\`);
console.log(\`OK \${url}: HTTP \${res.status} in \${ms} ms\`);`}</code>
      </pre>
      <p>
        Pointed at <code>https://example.com</code>, it reports{" "}
        <code>
          FAIL https://example.com: expected JSON, got text/html; charset=utf-8
        </code>
        . Replace the <code>slideshow.title</code> line with an assertion about
        your own response.
      </p>

      <h2>Running checks on a schedule</h2>
      <p>
        A script only helps if something runs it and tells you when it fails.
        Common options are cron on a server, a scheduled CI job, or a serverless
        function on a timer. Keep two limits in mind:
      </p>
      <ul>
        <li>
          <strong>Location.</strong> A check that runs next to the API can pass
          while users elsewhere cannot reach it because of DNS, a CDN or a
          firewall. Run at least one check from outside your network.
        </li>
        <li>
          <strong>Who watches the watcher.</strong> If the machine running your
          checks goes down, you get silence, not an alert. Hosted monitors, or a
          heartbeat service that alerts when a check stops reporting, cover this
          gap.
        </li>
      </ul>

      <h2>Hosted monitors: free tiers compared</h2>
      <p>
        These figures come from each vendor&apos;s own pricing and documentation
        pages, checked on 2026-10-28. Plans change, so confirm on the linked
        page before you rely on a limit.
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Service</th>
            <th>Free tier (as published)</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <a href="https://uptimerobot.com/pricing/">UptimeRobot</a>
            </td>
            <td>50 monitors, 5-minute interval</td>
            <td>
              Keyword monitors work on the free plan. In a free account (checked
              2026-10-28), SSL and domain expiry details, heartbeat monitors and
              API monitors with JSON assertions are marked as paid features.
              Described as &quot;good for hobby and non-profit projects&quot;.
            </td>
          </tr>
          <tr>
            <td>
              <a href="https://betterstack.com/pricing">Better Stack</a>
            </td>
            <td>10 monitors and heartbeats, 1 status page</td>
            <td>
              Free for personal projects, with Slack and e-mail alerts. Its{" "}
              <a href="https://betterstack.com/docs/uptime/api-monitor/">
                API monitor
              </a>{" "}
              supports request headers and HTTP authentication. The free-tier
              check interval is not stated on the pricing page.
            </td>
          </tr>
          <tr>
            <td>
              <a href="https://www.checklyhq.com/pricing/">Checkly</a>
            </td>
            <td>
              Hobby: 10 uptime monitors, 10,000 API and 1,000 browser check runs
              per month
            </td>
            <td>
              <a href="https://www.checklyhq.com/docs/detect/synthetic-monitoring/api-checks/configuration/#assertions">
                Assertions
              </a>{" "}
              cover status code, JSON body, text body, headers and response
              time. Checks stop when the monthly runs are used up. Alerts by
              e-mail, Slack and webhooks.
            </td>
          </tr>
          <tr>
            <td>
              <a href="https://github.com/louislam/uptime-kuma">Uptime Kuma</a>
            </td>
            <td>Self-hosted, no plan limits</td>
            <td>
              Open source (MIT). Supports HTTP keyword and JSON query monitors
              and many notification services. You run and maintain the server,
              which should not be the same machine as the API.
            </td>
          </tr>
          <tr>
            <td>
              <a href="https://healthchecks.io/pricing/">Healthchecks.io</a>
            </td>
            <td>Hobbyist: 20 jobs</td>
            <td>
              A heartbeat monitor for cron jobs and workers, not an endpoint
              prober: your job pings it, and it alerts when the pings stop. The
              code is open source (BSD-3-Clause) and can be self-hosted.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        This site itself is monitored with{" "}
        <a href="https://uptimerobot.com/?red=chanpe" rel="sponsored noopener">
          UptimeRobot
        </a>{" "}
        (affiliate link, see the disclosure below) on the free plan: two HTTP
        monitors, plus a keyword monitor that alerts when the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link> page stops
        containing the text &quot;JSON Formatter&quot;. That catches a broken
        deploy that still returns <code>200 OK</code>. The results are on a{" "}
        <a href="https://stats.uptimerobot.com/u2PfEmJr1e">
          public status page
        </a>
        .
      </p>
      <p>
        <strong>Disclosure:</strong> the UptimeRobot link in the paragraph above
        is an affiliate link. If you buy a paid plan after following it, this
        site earns a commission, at no extra cost to you. It did not change the
        comparison: every figure in the table comes from the vendors&apos; own
        pages, and this site has no affiliate or sponsorship relationship with
        the other services listed.
      </p>

      <h2>Choosing</h2>
      <ul>
        <li>
          <strong>One public endpoint, status and keyword checks:</strong> any
          hosted free tier above is enough.
        </li>
        <li>
          <strong>Assertions on JSON values or response time:</strong> look for
          explicit JSON assertions (Checkly&apos;s assertions, Uptime
          Kuma&apos;s JSON query monitor), or run the script above on a
          schedule.
        </li>
        <li>
          <strong>Data must stay in your infrastructure:</strong> self-host
          Uptime Kuma, on a different machine or provider from the API.
        </li>
        <li>
          <strong>Scheduled jobs:</strong> use a heartbeat (Healthchecks.io, or
          the heartbeat monitors some uptime services include).
        </li>
      </ul>

      <h2>When a check fails</h2>
      <p>
        Save the failing response body. Paste it into the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link> to see its
        structure, and compare it with a known-good response in the{" "}
        <Link href="/tools/json-diff/">JSON diff</Link> tool, ignoring volatile
        keys such as timestamps and request IDs. For the full troubleshooting
        workflow, see{" "}
        <Link href="/guides/how-to-debug-api-responses/">
          how to debug API responses
        </Link>
        .
      </p>
    </GuideLayout>
  );
}
