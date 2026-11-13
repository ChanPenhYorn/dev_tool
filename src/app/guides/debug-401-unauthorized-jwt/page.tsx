import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "debug-401-unauthorized-jwt";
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
        A <code>401 Unauthorized</code> response means the server did not accept
        the credentials it received. With a JWT, that covers two very different
        problems: the token never arrived in the form the server expects, or it
        arrived and failed verification. This checklist goes through both, in
        the order that finds most bugs fastest.
      </p>
      <p>
        Every example and error message below was run on Node.js 24.21.0 with{" "}
        <code>jsonwebtoken</code> 9.0.2, <code>express</code> 5.1.0 and{" "}
        <code>cors</code> 2.8.5. Other libraries word their errors differently,
        but the causes are the same.
      </p>

      <h2>401 or 403?</h2>
      <p>
        <code>401</code> means &quot;I don&apos;t know who you are&quot;: the
        credentials are missing or invalid. <code>403</code> means &quot;I know
        who you are, and you may not do this&quot;: the token is valid but lacks
        the role or scope. The Bearer token specification (RFC 6750) maps this
        onto error codes: <code>invalid_token</code> goes with 401 and{" "}
        <code>insufficient_scope</code> with 403. If you see 403, skip this list
        and check the token&apos;s roles or scopes instead.
      </p>

      <h2>Step 1: read the response, not just the status</h2>
      <p>
        A 401 response should carry a <code>WWW-Authenticate</code> header that
        says which check failed. Look at it with <code>curl -i</code> or the
        browser&apos;s Network tab:
      </p>
      <pre tabIndex={0}>
        <code>{`$ curl -i -H "Authorization: Bearer $TOKEN" http://localhost:3000/orders
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="api", error="invalid_token", error_description="token expired"

{"error":"invalid_token","reason":"token expired"}`}</code>
      </pre>
      <ul>
        <li>
          <strong>
            No <code>error</code> attribute
          </strong>{" "}
          (just <code>Bearer realm=&quot;api&quot;</code>): the server did not
          find a token at all. Go to step 2.
        </li>
        <li>
          <strong>
            <code>error=&quot;invalid_token&quot;</code>
          </strong>
          : a token arrived and failed verification. Go to step 3.
        </li>
      </ul>
      <p>
        If your own API returns a bare 401 with no detail, add the header (an
        example middleware is at the end). It turns guessing into reading.
      </p>

      <h2>Step 2: the token is missing or malformed</h2>
      <p>
        These all happen before any signature check, and they are the most
        common cause of a 401 that &quot;should work&quot;.
      </p>
      <h3>No Authorization header at all</h3>
      <p>
        Check the request in the Network tab. Common causes: the request is sent
        before the token is loaded, a different HTTP client instance without the
        interceptor is used, or a proxy or redirect drops the header. The Fetch
        standard, which browsers and Node&apos;s built-in <code>fetch</code>{" "}
        follow, drops <code>Authorization</code> when a redirect goes to a
        different origin, so an <code>http</code> to <code>https</code> or{" "}
        <code>api.example.com</code> to <code>www.api.example.com</code>{" "}
        redirect can silently strip it.
      </p>
      <h3>Missing &quot;Bearer &quot; prefix</h3>
      <p>The header must be the scheme, a space, then the token:</p>
      <pre tabIndex={0}>
        <code>{`Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`}</code>
      </pre>
      <p>
        Sending the bare token makes most servers report a missing token. The
        reverse mistake, passing the whole header to the verifier without
        removing <code>Bearer </code>, fails inside the library:
      </p>
      <pre tabIndex={0}>
        <code>{`jwt.verify("Bearer " + token, secret);
// JsonWebTokenError: invalid token`}</code>
      </pre>
      <h3>Quotes, spaces or a newline around the token</h3>
      <p>
        A token saved with <code>JSON.stringify</code> keeps its quotes when
        read back as a string. A token copied from a terminal often ends with a
        newline. Each of these fails with the same message:
      </p>
      <pre tabIndex={0}>
        <code>{`jwt.verify(JSON.stringify(token), secret); // JsonWebTokenError: invalid token
jwt.verify(token + "\\n", secret);          // JsonWebTokenError: invalid token
jwt.verify(token + " ", secret);           // JsonWebTokenError: invalid token`}</code>
      </pre>
      <p>On the client, the quoted version looks like this:</p>
      <pre tabIndex={0}>
        <code>{`const stored = JSON.stringify(token); // what was saved
await fetch("/orders", {
  headers: { Authorization: \`Bearer \${stored}\` }, // 401: quotes included
});

await fetch("/orders", {
  headers: { Authorization: \`Bearer \${JSON.parse(stored)}\` }, // 200
});`}</code>
      </pre>
      <p>
        Paste the exact header value into the{" "}
        <Link href="/tools/jwt-decoder/">JWT decoder</Link>: if it cannot split
        the token into three Base64URL parts, the string is not a bare JWT.
      </p>
      <h3>An empty token</h3>
      <pre tabIndex={0}>
        <code>{`jwt.verify("", secret);        // JsonWebTokenError: jwt must be provided
jwt.verify(undefined, secret); // JsonWebTokenError: jwt must be provided`}</code>
      </pre>
      <p>
        This usually means the header was <code>Bearer undefined</code> or{" "}
        <code>Bearer null</code> on the client, or the server read the wrong
        header name.
      </p>

      <h2>Step 3: the token arrived but failed verification</h2>
      <p>
        Once a well-formed token reaches the verifier, the error message names
        the failed check (every jsonwebtoken message is listed in{" "}
        <Link href="/guides/jsonwebtoken-errors/">jsonwebtoken errors</Link>).
        The verifier in these examples uses:
      </p>
      <pre tabIndex={0}>
        <code>{`jwt.verify(token, secret, {
  algorithms: ["HS256"],
  audience: "api://orders",
  issuer: "https://auth.example.com",
});`}</code>
      </pre>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Error message</th>
            <th>Usual cause</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>invalid signature</code>
            </td>
            <td>
              Signed with a different secret or key: another environment, a
              rotated key, or a secret loaded from the wrong env file. A
              truncated token gives the same error.
            </td>
          </tr>
          <tr>
            <td>
              <code>jwt expired</code>
            </td>
            <td>
              <code>exp</code> is in the past (<code>TokenExpiredError</code>).
            </td>
          </tr>
          <tr>
            <td>
              <code>jwt audience invalid. expected: api://orders</code>
            </td>
            <td>
              The token was issued for a different API (<code>aud</code>).
            </td>
          </tr>
          <tr>
            <td>
              <code>
                jwt issuer invalid. expected: https://auth.example.com
              </code>
            </td>
            <td>
              Issued by another auth server, often staging vs production (
              <code>iss</code>).
            </td>
          </tr>
          <tr>
            <td>
              <code>invalid algorithm</code>
            </td>
            <td>
              The token&apos;s <code>alg</code> header is not in{" "}
              <code>algorithms</code>, for example an RS256 token sent to an
              HS256 verifier.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Decode the token to compare its claims with what the verifier expects.
        Decoding needs no secret and proves nothing about validity, but it shows
        you <code>alg</code>, <code>aud</code>, <code>iss</code> and{" "}
        <code>exp</code> at a glance:
      </p>
      <pre tabIndex={0}>
        <code>{`jwt.decode(token, { complete: true }).header;
// { alg: 'RS256', typ: 'JWT' }`}</code>
      </pre>
      <h3>Wrong algorithm or key type</h3>
      <p>
        A token signed with RS256 must be verified with the issuer&apos;s{" "}
        <strong>public key</strong> and{" "}
        <code>algorithms: [&quot;RS256&quot;]</code>, not with a shared secret.
        Always pass <code>algorithms</code> explicitly so the server, not the
        token, decides which algorithms are acceptable.
      </p>
      <h3>Expired, or expiry in the wrong unit</h3>
      <p>
        <code>exp</code> is in seconds. The{" "}
        <Link href="/guides/jwt-expiration-exp-iat-nbf/">
          JWT expiration guide
        </Link>{" "}
        covers <code>exp</code>, <code>iat</code>, <code>nbf</code> and clock
        skew in detail. One trap is worth repeating here because it does{" "}
        <em>not</em> cause a 401: a token whose <code>exp</code> was set with{" "}
        <code>Date.now()</code> (milliseconds) passes verification, because the
        expiry is tens of thousands of years away. If a token never seems to
        expire, convert its <code>exp</code> with the{" "}
        <Link href="/tools/timestamp-converter/">timestamp converter</Link>.
      </p>

      <h2>Step 4: 401 only in the browser (CORS preflight)</h2>
      <p>
        If <code>curl</code> works but the browser fails with a CORS error, look
        for an <code>OPTIONS</code> request before the real one. A request with
        an <code>Authorization</code> header from another origin triggers a
        preflight, and the browser never attaches the token to it. If the auth
        middleware runs first, the preflight gets a 401:
      </p>
      <pre tabIndex={0}>
        <code>{`app.use(requireAuth);           // runs for OPTIONS too
app.get("/orders", handler);

// OPTIONS /orders  ->  HTTP/1.1 401 Unauthorized  {"error":"missing_token"}`}</code>
      </pre>
      <p>
        The browser reports this as a CORS failure, not as a 401. Handle CORS
        before authentication:
      </p>
      <pre tabIndex={0}>
        <code>{`const cors = require("cors");

app.use(cors({ origin: "http://localhost:5173" }));
app.use(requireAuth);

// OPTIONS /orders  ->  HTTP/1.1 204 No Content
//   Access-Control-Allow-Headers: authorization`}</code>
      </pre>
      <p>
        Note that a real 401 from a different origin also needs the{" "}
        <code>Access-Control-Allow-Origin</code> header, or the browser hides
        its body and status from your code. The <code>cors</code> middleware
        adds it to every response when it runs first.
      </p>

      <h2>A middleware that explains its 401s</h2>
      <p>
        This Express middleware accepts <code>Bearer</code> in any letter case
        (the scheme name is case-insensitive in HTTP), pins the algorithm,
        audience and issuer, and says why it rejected a token without leaking
        details an attacker could use:
      </p>
      <pre tabIndex={0}>
        <code>{`const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  const match = /^Bearer\\s+(\\S+)$/i.exec(req.headers.authorization ?? "");
  const token = match?.[1];

  if (!token) {
    res.set("WWW-Authenticate", 'Bearer realm="api"');
    return res.status(401).json({ error: "missing_token" });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      audience: "api://orders",
      issuer: "https://auth.example.com",
    });
    next();
  } catch (error) {
    const reason =
      error.name === "TokenExpiredError" ? "token expired" : "invalid token";
    res.set(
      "WWW-Authenticate",
      \`Bearer realm="api", error="invalid_token", error_description="\${reason}"\`,
    );
    res.status(401).json({ error: "invalid_token", reason });
  }
}`}</code>
      </pre>
      <p>
        Log <code>error.message</code> on the server, where it helps you, but
        keep the response generic apart from &quot;expired&quot;, which the
        client needs in order to refresh. Tested against this middleware: no
        header, a bare token and <code>Authorization: bearer</code> with a
        lowercase scheme behave as described above, and a valid token returns
        200.
      </p>

      <h2>Checklist</h2>
      <ol>
        <li>
          Read <code>WWW-Authenticate</code> and the response body.
        </li>
        <li>
          Confirm the request actually carries{" "}
          <code>Authorization: Bearer &lt;token&gt;</code>, with no quotes,
          spaces or <code>undefined</code>.
        </li>
        <li>
          Decode the token and compare <code>alg</code>, <code>aud</code>,{" "}
          <code>iss</code> and <code>exp</code> with the verifier&apos;s
          options.
        </li>
        <li>
          Check that the secret or public key belongs to the same environment as
          the auth server that issued the token.
        </li>
        <li>
          If only the browser fails, check the <code>OPTIONS</code> preflight
          and put CORS before authentication.
        </li>
      </ol>
      <p>
        The <Link href="/tools/jwt-decoder/">JWT decoder</Link> runs entirely in
        your browser, so you can inspect a real token from a failing request
        without sending it anywhere. For what decoding can and cannot prove, see{" "}
        <Link href="/guides/jwt-decoding-vs-verification/">
          JWT decoding vs signature verification
        </Link>
        .
      </p>
    </GuideLayout>
  );
}
