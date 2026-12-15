import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide, GUIDES } from "@/lib/site";

const SLUG = "how-to-debug-api-responses";
const guide = getGuide(SLUG);

/**
 * The other guides, grouped so the hub page reads as an index of the series
 * rather than a flat list. Every guide links back here, so this is the page
 * that gives the whole series one path into the site.
 */
const GUIDE_GROUPS: { heading: string; slugs: string[] }[] = [
  {
    heading: "JSON",
    slugs: [
      "common-json-errors",
      "json-parse-object-object-not-valid-json",
      "format-validate-json",
      "compare-json-files",
      "deep-compare-objects-javascript",
      "compare-api-responses-staging-production",
      "validate-json-schema-ajv",
    ],
  },
  {
    heading: "Flutter and Dart",
    slugs: [
      "flutter-json-type-errors",
      "flutter-json-serialization",
      "json-to-dart-null-safety",
      "flutter-datetime-json",
      "print-dart-map-as-json",
      "flutter-color-from-hex",
      "css-box-shadow-to-flutter",
      "svg-to-flutter-custompainter-vs-flutter-svg",
    ],
  },
  {
    heading: "Auth and tokens",
    slugs: [
      "jwt-decoding-vs-verification",
      "jwt-expiration-exp-iat-nbf",
      "debug-401-unauthorized-jwt",
      "jsonwebtoken-errors",
    ],
  },
  {
    heading: "Encoding and time",
    slugs: [
      "url-encoding-explained",
      "base64-vs-base64url",
      "unix-timestamps-explained",
      "convert-local-time-to-utc",
      "javascript-regex-flags",
    ],
  },
  {
    heading: "Monitoring",
    slugs: ["how-to-monitor-an-api-endpoint"],
  },
];

export const metadata = pageMetadata({
  title: guide.title,
  description: guide.description,
  path: `/guides/${SLUG}/`,
});

export default function Page() {
  return (
    <GuideLayout slug={SLUG}>
      <p>
        When an API call fails, it is tempting to start changing code. It is
        usually faster to read what the server actually sent back, in a fixed
        order:{" "}
        <strong>status code → headers → body → credentials → data</strong>. Each
        step either finds the problem or rules out a whole category of causes.
        This guide walks through that workflow with real requests and links to
        the tool that helps at each step.
      </p>
      <p className="text-sm">
        Examples were run against a local test API with curl 8.7.1, jq 1.7.1 and
        Node.js 24.21. Hostnames such as <code>api.example.com</code> are
        placeholders.
      </p>

      <h2>Step 1: See the whole response, not just the error</h2>
      <p>
        Client libraries often turn a failed request into a one-line exception
        and throw away the details. Reproduce the request with{" "}
        <code>curl -i</code>, which prints the status line and headers before
        the body:
      </p>
      <pre tabIndex={0}>
        <code>{`$ curl -i https://api.example.com/v1/orders/9001 -H "Authorization: Bearer $TOKEN"

HTTP/1.1 401 Unauthorized
Content-Type: application/json
WWW-Authenticate: Bearer error="invalid_token", error_description="The access token expired"

{"error":"invalid_token","message":"Token expired"}`}</code>
      </pre>
      <p>
        Use <code>curl -v</code> to also see the request headers curl sent,
        which is how you catch a missing <code>Authorization</code> header or
        the wrong <code>Content-Type</code>. To print just the summary:
      </p>
      <pre tabIndex={0}>
        <code>{`$ curl -s -o /dev/null -w "%{http_code} %{content_type} %{time_total}s\\n" https://api.example.com/v1/report
502 text/html 0.000822s`}</code>
      </pre>
      <p>
        In a browser, the Network tab in developer tools shows the same
        information. Right-click a request and choose <em>Copy as cURL</em> to
        replay it in a terminal.
      </p>

      <h2>Step 2: Let the status code narrow the search</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Status</th>
            <th>Usually means</th>
            <th>Check first</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>400</code> Bad Request
            </td>
            <td>The server could not parse or accept the request.</td>
            <td>
              Request body is valid JSON; required fields present; query string
              encoded correctly.
            </td>
          </tr>
          <tr>
            <td>
              <code>401</code> Unauthorized
            </td>
            <td>No credentials, or credentials the server rejects.</td>
            <td>
              The token is sent, not expired, and issued for this API (Step 5).
            </td>
          </tr>
          <tr>
            <td>
              <code>403</code> Forbidden
            </td>
            <td>Authenticated, but not allowed.</td>
            <td>Roles, scopes or claims in the token; resource ownership.</td>
          </tr>
          <tr>
            <td>
              <code>404</code> Not Found
            </td>
            <td>
              Wrong path or ID, or the API hides resources you may not see.
            </td>
            <td>Base URL, API version prefix, trailing slash, ID encoding.</td>
          </tr>
          <tr>
            <td>
              <code>415</code> Unsupported Media Type
            </td>
            <td>The body format is not accepted.</td>
            <td>
              <code>Content-Type: application/json</code> on the request.
            </td>
          </tr>
          <tr>
            <td>
              <code>422</code> Unprocessable Content
            </td>
            <td>Valid syntax, invalid values.</td>
            <td>The error body usually lists the failing fields.</td>
          </tr>
          <tr>
            <td>
              <code>429</code> Too Many Requests
            </td>
            <td>Rate limited.</td>
            <td>
              The <code>Retry-After</code> header; retries without back-off.
            </td>
          </tr>
          <tr>
            <td>
              <code>500</code>
            </td>
            <td>Unhandled error on the server.</td>
            <td>Server logs; a request ID header to quote to the API owner.</td>
          </tr>
          <tr>
            <td>
              <code>502</code> / <code>503</code> / <code>504</code>
            </td>
            <td>
              A proxy, load balancer or gateway could not get a good answer from
              the app.
            </td>
            <td>
              Whether the app is running and how long it took; these responses
              are often HTML.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Read the response headers too. <code>WWW-Authenticate</code> on a 401
        often states the exact reason, as in the example above (
        <code>The access token expired</code>). Many APIs also return a request
        ID header, which is the fastest way to find the matching server log
        entry.
      </p>

      <h2>Step 3: Confirm the body is the JSON you expect</h2>
      <p>The most common confusing error in API clients is this one:</p>
      <pre tabIndex={0}>
        <code>{`SyntaxError: Unexpected token '<', "<html><hea"... is not valid JSON`}</code>
      </pre>
      <p>
        The code called <code>response.json()</code>, but the server returned
        HTML — here a gateway&apos;s 502 page. The JSON parser is not the
        problem; the status and <code>Content-Type</code> are. Read the body as
        text first when a request fails:
      </p>
      <pre tabIndex={0}>
        <code>{`const res = await fetch(url);
const text = await res.text();
if (!res.ok) {
  throw new Error(\`\${res.status} \${res.headers.get("content-type")}: \${text.slice(0, 200)}\`);
}
const data = JSON.parse(text);`}</code>
      </pre>
      <p>
        For the 502 above, that error message reads{" "}
        <code>{`502 text/html: <html><head><title>502 Bad Gateway</title>...`}</code>
        , which points straight at the gateway instead of at your parsing code.
      </p>
      <p>
        If the body is JSON but hard to read, paste it into the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link>. It
        pretty-prints the response, reports the exact line and column of any
        syntax error, and warns when an ID is too large for JavaScript to
        represent exactly — a classic cause of &quot;the ID in the response
        doesn&apos;t match the database&quot;. On the command line,{" "}
        <code>jq</code> does the same and lets you extract a field:
      </p>
      <pre tabIndex={0}>
        <code>{`$ curl -s https://api.example.com/v1/cart | jq '.items[0].sku'
"A1"

$ echo '{"a":1,}' | jq .
jq: parse error: Expected another key-value pair at line 1, column 8`}</code>
      </pre>
      <p>
        <Link href="/guides/common-json-errors/">
          Common JSON syntax errors
        </Link>{" "}
        explains each parse error and its fix.
      </p>

      <h2>Step 4: Compare with a response that works</h2>
      <p>
        &quot;It works in staging but not in production&quot; or &quot;it broke
        after the last release&quot; are comparison problems. Save a good
        response and a bad one and compare them structurally with the{" "}
        <Link href="/tools/json-diff/">JSON diff tool</Link>. It ignores
        formatting and key order and lists each change with its path. Its
        copyable report looks like this (comments added):
      </p>
      <pre tabIndex={0}>
        <code>{`~ $.id: 42 -> "42"            # type changed: number became string
- $.email: "ada@example.com"  # field removed
~ $.settings.theme: "dark" -> "light"`}</code>
      </pre>
      <p>
        A <em>type change</em> such as a number turning into a string is easy to
        miss in a text diff and often breaks typed clients. A{" "}
        <em>missing key</em> and a key set to <code>null</code> are reported
        differently, which matters for APIs where absent means
        &quot;unchanged&quot; and <code>null</code> means &quot;clear the
        value&quot;.
      </p>

      <h2>Step 5: Inspect the credentials</h2>
      <p>
        For <code>401</code> and <code>403</code>, look inside the token you are
        sending. Most APIs use JWT bearer tokens, which you can decode with the{" "}
        <Link href="/tools/jwt-decoder/">JWT decoder</Link> without sending the
        token anywhere. Check, in order:
      </p>
      <ol>
        <li>
          <strong>Is a token sent at all?</strong> <code>curl -v</code> shows
          the request headers. A missing <code>Bearer </code> prefix or an empty
          variable is common.
        </li>
        <li>
          <strong>
            <code>exp</code>
          </strong>{" "}
          — has it expired? The decoder shows the time in UTC, in your local
          time and relative to now. A token that expires within seconds of being
          issued usually means a seconds/milliseconds bug when it was created.
        </li>
        <li>
          <strong>
            <code>aud</code>
          </strong>{" "}
          — is it issued for this API? A token for <code>api.example.com</code>{" "}
          is rejected by <code>billing.example.com</code> even though it is
          otherwise valid.
        </li>
        <li>
          <strong>
            <code>iss</code>
          </strong>{" "}
          — is it from the expected environment? Staging tokens sent to
          production are a frequent cause of sudden 401s.
        </li>
        <li>
          <strong>Scopes or roles</strong> — for a <code>403</code>, compare the
          claims with what the endpoint needs.
        </li>
      </ol>
      <p>
        Decoding shows what a token <em>claims</em>; only the server&apos;s
        signature verification decides whether it is genuine. See{" "}
        <Link href="/guides/jwt-decoding-vs-verification/">
          JWT decoding vs. signature verification
        </Link>
        .
      </p>

      <h2>Step 6: Check timestamps</h2>
      <p>
        Dates cause bugs that look like logic errors: records that appear in the
        wrong day, caches that never expire, tokens that are &quot;expired&quot;
        the moment they are issued. Paste suspicious numbers into the{" "}
        <Link href="/tools/timestamp-converter/">timestamp converter</Link>:
      </p>
      <ul>
        <li>
          A date in <strong>January 1970</strong> means a value in seconds was
          read as milliseconds.
        </li>
        <li>
          A date thousands of years in the future means milliseconds were read
          as seconds.
        </li>
        <li>
          A date off by a whole number of hours means a time-zone conversion
          happened twice, or a date string was sent without an offset (
          <code>2026-03-15T09:30:00</code> instead of{" "}
          <code>2026-03-15T09:30:00Z</code>).
        </li>
      </ul>
      <p>
        <Link href="/guides/unix-timestamps-explained/">
          Unix timestamps explained
        </Link>{" "}
        covers the units and conversions in more depth.
      </p>

      <h2>Step 7: Check how the URL was encoded</h2>
      <p>
        When a search returns nothing or a filter is ignored, the server may
        have received a different value from the one you meant to send. Our test
        API echoes the query parameters it received:
      </p>
      <pre tabIndex={0}>
        <code>{`$ curl -s "https://api.example.com/v1/search?q=red+shoes&tag=a+b"
{"q":"red shoes","tag":["a b"]}

$ curl -s "https://api.example.com/v1/search?q=caf%25C3%25A9"
{"q":"caf%C3%A9","tag":[]}`}</code>
      </pre>
      <p>Two classic bugs are visible here:</p>
      <ul>
        <li>
          <strong>Plus signs become spaces.</strong> In a query string,{" "}
          <code>+</code> means a space, so <code>a+b</code> arrived as{" "}
          <code>a b</code>. A literal plus must be sent as <code>%2B</code>.
        </li>
        <li>
          <strong>Double encoding.</strong> <code>%25</code> is an encoded{" "}
          <code>%</code>, so the server received the literal text{" "}
          <code>caf%C3%A9</code> instead of <code>café</code>. Something encoded
          a value that was already encoded.
        </li>
      </ul>
      <p>
        Let the tool encode values for you instead of building query strings by
        hand:
      </p>
      <pre tabIndex={0}>
        <code>{`$ curl -s -G https://api.example.com/v1/search \\
    --data-urlencode "q=red shoes & socks" --data-urlencode "tag=a+b"
{"q":"red shoes & socks","tag":["a+b"]}`}</code>
      </pre>
      <p>
        In JavaScript, build query strings with <code>URLSearchParams</code> or
        encode each value with <code>encodeURIComponent</code>. The{" "}
        <Link href="/tools/url-encoder/">URL encoder</Link> shows what each
        encoding mode produces and breaks any URL into its decoded parameters,
        so you can see exactly what the server will receive.
      </p>

      <h2>Checklist</h2>
      <ol>
        <li>
          Reproduce with <code>curl -i</code> (or <em>Copy as cURL</em>) and
          read the full response.
        </li>
        <li>
          Use the status code to pick where to look; read{" "}
          <code>WWW-Authenticate</code>, <code>Retry-After</code> and request ID
          headers.
        </li>
        <li>
          Confirm the body is JSON before parsing; log the status, content type
          and first part of the body on failure.
        </li>
        <li>
          Format and validate the body; watch for IDs too large for JavaScript.
        </li>
        <li>Diff a failing response against a working one.</li>
        <li>
          Decode the token: present, not expired, right audience and issuer,
          right scopes.
        </li>
        <li>Check timestamps for unit and time-zone mistakes.</li>
        <li>
          Check the query string for <code>+</code>, <code>&amp;</code> and
          double-encoding problems.
        </li>
      </ol>
      <p>
        Every tool linked above runs in your browser, so you can paste response
        bodies and tokens without sending them to another server — though it is
        still good practice to use test data or expired tokens where you can.
      </p>

      <h2>The rest of the series</h2>
      <p>
        Each guide below goes deeper on one step of this workflow. Pick the one
        that matches the error you are looking at.
      </p>
      {GUIDE_GROUPS.map((group) => (
        <div key={group.heading}>
          <h3>{group.heading}</h3>
          <ul>
            {group.slugs.map((slug) => {
              const other = GUIDES.find((g) => g.slug === slug);
              if (!other) return null;
              return (
                <li key={slug}>
                  <Link href={`/guides/${slug}/`} className="text-accent">
                    {other.title}
                  </Link>
                  <span className="text-fg-muted"> — {other.description}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </GuideLayout>
  );
}
