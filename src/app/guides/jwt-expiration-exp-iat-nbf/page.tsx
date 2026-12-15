import Link from "next/link";
import { GuideFaq } from "@/components/GuideFaq";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "jwt-expiration-exp-iat-nbf";
const guide = getGuide(SLUG);

export const metadata = pageMetadata({
  title: guide.title,
  description: guide.description,
  path: `/guides/${SLUG}/`,
});

export default function Page() {
  return (
    <GuideLayout slug={SLUG}>
      <h2>Short answer: read exp, compare in seconds</h2>
      <p>
        A JWT is expired when its <code>exp</code> claim is earlier than the
        verifier&apos;s clock. The error usually appears as{" "}
        <code>TokenExpiredError: jwt expired</code>, not as a message about the
        signature. <code>exp</code> is <strong>seconds</strong> since the Unix
        epoch, so the two lines that answer the question are:
      </p>
      <pre tabIndex={0}>
        <code>{`const payload = jwt.decode(token);
const now = Math.floor(Date.now() / 1000);   // seconds, not milliseconds
const secondsLeft = payload.exp - now;       // 300 for a five-minute token`}</code>
      </pre>
      <p>
        To get the date instead, multiply by 1000:{" "}
        <code>new Date(payload.exp * 1000).toISOString()</code>. The{" "}
        <Link href="/tools/jwt-decoder/">JWT decoder</Link> shows the same value
        in UTC and local time, in your browser, without sending the token
        anywhere.
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Question</th>
            <th>Answer</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>How do I get the expiration time?</td>
            <td>
              <code>new Date(payload.exp * 1000)</code>
            </td>
          </tr>
          <tr>
            <td>Is there a default expiration time?</td>
            <td>
              No. The standard defines none, and no library adds{" "}
              <code>exp</code> unless you pass <code>expiresIn</code>.
            </td>
          </tr>
          <tr>
            <td>How do I check it in the browser?</td>
            <td>
              Decode the payload, read <code>exp</code>, compare with{" "}
              <code>Math.floor(Date.now() / 1000)</code>.
            </td>
          </tr>
          <tr>
            <td>Why expired right after login?</td>
            <td>
              A short lifetime, milliseconds used as seconds, a wrong verifier
              clock, or <code>expiresIn: &quot;15&quot;</code> read as 15
              milliseconds.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        The examples use <code>jsonwebtoken</code> 9.0.2 on Node.js 22.23.4. The
        same claim rules apply to other libraries; only the error class names
        change.
      </p>

      <h2>Decode first, but do not trust the result</h2>
      <p>
        The payload is Base64URL, not encrypted. You can inspect it without the
        secret:
      </p>
      <pre tabIndex={0}>
        <code>{`const jwt = require("jsonwebtoken");

const payload = jwt.decode(token);
console.log(payload);`}</code>
      </pre>
      <p>For a token signed a few minutes ago, the payload looks like this:</p>
      <pre tabIndex={0}>
        <code>{`{
  sub: "user_123",
  role: "admin",
  iat: 1793797858,
  exp: 1793798158
}`}</code>
      </pre>
      <p>
        <code>decode</code> only reads the payload. It does not check the
        signature, issuer, audience or expiry. Use it for debugging and display;
        never use it as an authorization check. The{" "}
        <Link href="/tools/jwt-decoder/">JWT decoder</Link> does the same
        local-only inspection in your browser.
      </p>

      <h2>What exp, iat and nbf mean</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Claim</th>
            <th>Meaning</th>
            <th>Typical error</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>exp</code>
            </td>
            <td>Expiration time: the token must not be accepted after it.</td>
            <td>
              <code>TokenExpiredError: jwt expired</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>iat</code>
            </td>
            <td>Issued-at time. Useful for token age; not an expiry check.</td>
            <td>None by itself</td>
          </tr>
          <tr>
            <td>
              <code>nbf</code>
            </td>
            <td>Not-before time: the token is not valid before it.</td>
            <td>
              <code>NotBeforeError: jwt not active</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        All three are <strong>seconds</strong> since 1970-01-01 UTC, not
        milliseconds. That is the same unit as a POSIX timestamp. If a value is
        1,793,797,858, the date is in 2026; if it is 1,793,797,858,000, someone
        used milliseconds. See{" "}
        <Link href="/guides/unix-timestamps-explained/">
          Unix timestamps explained
        </Link>{" "}
        for the conversion.
      </p>

      <h2>Check expiry on the server</h2>
      <p>
        Let the library verify the signature and the time claims together. Catch
        the expiry error separately so you can return a useful response:
      </p>
      <pre tabIndex={0}>
        <code>{`const jwt = require("jsonwebtoken");

try {
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  console.log("valid until", new Date(payload.exp * 1000).toISOString());
} catch (error) {
  if (error.name === "TokenExpiredError") {
    console.error("expired at", error.expiredAt.toISOString());
    // Return 401 and let the client refresh the token.
  } else {
    throw error;
  }
}`}</code>
      </pre>
      <p>
        <code>error.expiredAt</code> is a <code>Date</code> the library derives
        from <code>exp</code>. Do not compare <code>exp</code> to{" "}
        <code>Date.now()</code> directly: <code>Date.now()</code> is in
        milliseconds and <code>exp</code> is in seconds.
      </p>

      <h2>Compute the remaining lifetime correctly</h2>
      <pre tabIndex={0}>
        <code>{`const payload = jwt.decode(token);
const now = Math.floor(Date.now() / 1000);
const secondsLeft = payload.exp - now;

console.log(secondsLeft); // 300 for a five-minute token just issued`}</code>
      </pre>
      <p>
        This is useful for a client countdown, not for authorization. A client
        can change its clock; the server must still call <code>verify</code>.
      </p>

      <h2>Check if a JWT is expired in the browser</h2>
      <p>
        A client often wants to know whether to refresh before calling the API.
        No library is needed: decode the payload and compare <code>exp</code>{" "}
        with the current time in seconds.
      </p>
      <pre tabIndex={0}>
        <code>{`function decodeJwtPayload(token) {
  const part = token.split(".")[1];
  const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function isJwtExpired(token, skewSeconds = 30) {
  const { exp } = decodeJwtPayload(token);
  if (typeof exp !== "number") return false; // no exp: never expires
  return Math.floor(Date.now() / 1000) >= exp - skewSeconds;
}

const { exp } = decodeJwtPayload(token);
console.log(new Date(exp * 1000).toISOString()); // the expiration time
console.log(isJwtExpired(token));`}</code>
      </pre>
      <ul>
        <li>
          The payload is Base64URL, so <code>-</code> and <code>_</code> must be
          mapped back before <code>atob</code>. See{" "}
          <Link href="/guides/base64-vs-base64url/">Base64 vs Base64URL</Link>.
        </li>
        <li>
          <code>TextDecoder</code> keeps non-ASCII claims intact. Plain{" "}
          <code>JSON.parse(atob(...))</code> turns a name like <code>Pénh</code>{" "}
          into <code>PÃ©nh</code>.
        </li>
        <li>
          <code>skewSeconds</code> treats a token as expired a little early, so
          a request does not leave with a token that expires in transit.
        </li>
      </ul>
      <p>
        Tested on Node.js 24.21.0, which implements the same <code>atob</code>{" "}
        and <code>TextDecoder</code> web APIs as browsers. This check only
        decides when to refresh. It proves nothing about the signature, so the
        server must still verify the token.
      </p>

      <h2>Is there a default JWT expiration time?</h2>
      <p>
        No. The JWT standard does not define one, and neither{" "}
        <code>jsonwebtoken</code> 9.0.3 nor <code>jose</code> 6.2.17 adds{" "}
        <code>exp</code> unless you ask for it. Signing without a lifetime gives
        a token that never expires:
      </p>
      <pre tabIndex={0}>
        <code>{`jwt.decode(jwt.sign({ sub: "user_123" }, secret));
// { sub: "user_123", iat: 1794822965 }   no exp

jwt.decode(jwt.sign({ sub: "user_123" }, secret, { expiresIn: "15m" }));
// { sub: "user_123", iat: 1794822965, exp: 1794823865 }`}</code>
      </pre>
      <p>
        <code>expiresIn</code> takes a number of seconds or a string with a
        unit. A string without a unit is read as <strong>milliseconds</strong>,
        which catches people out:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>
              <code>expiresIn</code>
            </th>
            <th>Lifetime (exp - iat)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>15</code> (number)
            </td>
            <td>15 seconds</td>
          </tr>
          <tr>
            <td>
              <code>&quot;15s&quot;</code>
            </td>
            <td>15 seconds</td>
          </tr>
          <tr>
            <td>
              <code>&quot;15&quot;</code>
            </td>
            <td>0 seconds: 15 ms, rounded down; expired at once</td>
          </tr>
          <tr>
            <td>
              <code>&quot;1h&quot;</code>
            </td>
            <td>3600 seconds</td>
          </tr>
          <tr>
            <td>
              <code>&quot;2 days&quot;</code>
            </td>
            <td>172800 seconds</td>
          </tr>
        </tbody>
      </table>
      <p>
        So if every token fails with <code>jwt expired</code> right after login,
        check for a unitless string such as one read from an environment
        variable. Identity providers set their own lifetimes; read{" "}
        <code>exp - iat</code> from a real token rather than assuming a value.
      </p>

      <h2>nbf and clock skew</h2>
      <p>
        <code>nbf</code> is checked the same way as <code>exp</code>, but in the
        opposite direction. A token signed with a not-before time one hour ahead
        fails immediately:
      </p>
      <pre tabIndex={0}>
        <code>{`const jwt = require("jsonwebtoken");
const token = jwt.sign({ sub: "user_123" }, secret, { notBefore: "1h" });

try {
  jwt.verify(token, secret);
} catch (error) {
  console.log(error.name); // "NotBeforeError"
  console.log(error.date.toISOString()); // the nbf time
}`}</code>
      </pre>
      <p>
        A small clock difference between servers is normal. Most libraries let
        you allow a few seconds of tolerance:
      </p>
      <pre tabIndex={0}>
        <code>{`jwt.verify(token, secret, { clockTolerance: 30 }); // 30 seconds`}</code>
      </pre>
      <p>
        Keep this small. A large tolerance means an expired token remains valid
        for longer. If two servers disagree by minutes, fix their clocks with
        NTP rather than hiding the problem in application code.
      </p>

      <h2>Why a token expires earlier than expected</h2>
      <ul>
        <li>
          <strong>The token lifetime is short.</strong> Check{" "}
          <code>exp - iat</code>; a 15-minute or 5-minute access token is
          normal.
        </li>
        <li>
          <strong>Milliseconds were used as seconds.</strong> An{" "}
          <code>exp</code> of 1,793,797,858,000 is far in the future when read
          as seconds, not 2026.
        </li>
        <li>
          <strong>The verifier clock is wrong.</strong> Compare{" "}
          <code>Date.now() / 1000</code> with the token&apos;s <code>exp</code>{" "}
          on the server that rejects it.
        </li>
        <li>
          <strong>The token came from another environment.</strong> Staging and
          production tokens often have different signing keys and lifetimes.
        </li>
        <li>
          <strong>
            <code>exp</code> is missing.
          </strong>{" "}
          A token without <code>exp</code> does not expire automatically unless
          the verifier requires the claim. Set an explicit lifetime.
        </li>
      </ul>

      <h2>Do not fix expiry by ignoring it</h2>
      <p>
        <code>{`jwt.verify(token, secret, { ignoreExpiration: true })`}</code>{" "}
        is not a refresh mechanism. It accepts a stolen token forever. The usual
        flow is:
      </p>
      <ol>
        <li>
          The server returns <code>401</code> for an expired access token.
        </li>
        <li>
          The client sends its refresh token to a dedicated refresh endpoint.
        </li>
        <li>
          The server verifies the refresh token and issues a new short-lived
          access token.
        </li>
        <li>
          If the refresh token is expired or revoked, sign the user in again.
        </li>
      </ol>
      <p>
        If the 401 is not about expiry at all, work through the{" "}
        <Link href="/guides/debug-401-unauthorized-jwt/">
          401 Unauthorized debugging checklist
        </Link>
        . Decoding alone never proves that a token is valid. For the difference
        between reading claims and verifying a signature, see{" "}
        <Link href="/guides/jwt-decoding-vs-verification/">
          JWT decoding vs signature verification
        </Link>
        .
      </p>

      <h2>Inspect the token without sending it</h2>
      <p>
        The <Link href="/tools/jwt-decoder/">JWT decoder</Link> shows{" "}
        <code>exp</code>, <code>iat</code> and <code>nbf</code> in UTC and local
        time, and warns when the token is expired or not yet valid. Convert a
        claim with the{" "}
        <Link href="/tools/timestamp-converter/">timestamp converter</Link> when
        you need to compare it with a log entry.
      </p>
      <GuideFaq slug={SLUG} />
    </GuideLayout>
  );
}
