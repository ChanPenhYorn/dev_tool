import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "jsonwebtoken-errors";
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
        <code>jwt.verify()</code> from the <code>jsonwebtoken</code> package
        reports a handful of short messages, and several of them can mean more
        than one thing. This page lists each message, what actually triggers it,
        and the check that tells the causes apart.
      </p>
      <p>
        Every message below was produced on Node.js 24.21.0 with jsonwebtoken
        9.0.3 and jose 6.2.17. The library prints the messages exactly as shown.
      </p>

      <h2>Quick reference</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Message</th>
            <th>Most likely cause</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>jwt must be provided</code>
            </td>
            <td>
              The token is <code>&quot;&quot;</code> or <code>undefined</code>.
            </td>
          </tr>
          <tr>
            <td>
              <code>jwt malformed</code>
            </td>
            <td>
              The string does not have three dot-separated parts, for example{" "}
              <code>&quot;undefined&quot;</code> or{" "}
              <code>&quot;null&quot;</code>.
            </td>
          </tr>
          <tr>
            <td>
              <code>invalid token</code>
            </td>
            <td>
              Three parts, but the header cannot be decoded: a{" "}
              <code>Bearer </code> prefix, quotes or a trailing newline.
            </td>
          </tr>
          <tr>
            <td>
              <code>jwt signature is required</code>
            </td>
            <td>
              The third part is empty, including tokens with{" "}
              <code>&quot;alg&quot;: &quot;none&quot;</code>.
            </td>
          </tr>
          <tr>
            <td>
              <code>invalid signature</code>
            </td>
            <td>Wrong secret or key, or the token was changed.</td>
          </tr>
          <tr>
            <td>
              <code>invalid algorithm</code>
            </td>
            <td>The token&apos;s algorithm does not match the key type.</td>
          </tr>
          <tr>
            <td>
              <code>secret or public key must be provided</code>
            </td>
            <td>
              The secret is <code>undefined</code> or empty, usually a missing
              environment variable.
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
              <code>maxAge exceeded</code>
            </td>
            <td>
              <code>iat</code> is older than the <code>maxAge</code> option.
            </td>
          </tr>
          <tr>
            <td>
              <code>jwt not active</code>
            </td>
            <td>
              <code>nbf</code> is in the future (<code>NotBeforeError</code>).
            </td>
          </tr>
          <tr>
            <td>
              <code>jwt audience invalid. expected: …</code>
            </td>
            <td>
              <code>aud</code> does not match the <code>audience</code> option.
            </td>
          </tr>
          <tr>
            <td>
              <code>jwt issuer invalid. expected: …</code>
            </td>
            <td>
              <code>iss</code> does not match the <code>issuer</code> option.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        All of these are thrown as <code>JsonWebTokenError</code> or one of its
        subclasses: <code>TokenExpiredError</code> and{" "}
        <code>NotBeforeError</code> both pass{" "}
        <code>instanceof jwt.JsonWebTokenError</code>.
      </p>

      <h2>jwt must be provided</h2>
      <pre tabIndex={0}>
        <code>{`jwt.verify("", secret);        // JsonWebTokenError: jwt must be provided
jwt.verify(undefined, secret); // JsonWebTokenError: jwt must be provided`}</code>
      </pre>
      <p>
        The code that extracts the token returned nothing. Log the raw{" "}
        <code>Authorization</code> header and the value you pass to{" "}
        <code>verify</code>; the header is often missing because a proxy or a
        redirect dropped it, or the client never set it.
      </p>

      <h2>jwt malformed vs invalid token</h2>
      <p>
        Both mean the string is not a usable token, but they fail at different
        steps. <code>jwt malformed</code> means it does not split into three
        parts:
      </p>
      <pre tabIndex={0}>
        <code>{`jwt.verify("abc", secret);       // jwt malformed
jwt.verify("undefined", secret); // jwt malformed
jwt.verify("null", secret);      // jwt malformed
jwt.verify(header + "." + payload, secret); // jwt malformed (no signature part)`}</code>
      </pre>
      <p>
        <code>&quot;undefined&quot;</code> and <code>&quot;null&quot;</code> are
        the classic client bug: a template like{" "}
        <code>{"`Bearer ${token}`"}</code> ran before the token was loaded, or{" "}
        <code>localStorage.getItem</code> returned <code>null</code> and it was
        turned into text.
      </p>
      <p>
        <code>invalid token</code> means there are three parts, but the header
        is not valid Base64URL-encoded JSON. The usual causes all add characters
        around a good token:
      </p>
      <pre tabIndex={0}>
        <code>{`jwt.verify("Bearer " + token, secret);     // invalid token
jwt.verify(JSON.stringify(token), secret); // invalid token (quotes from JSON or localStorage)
jwt.verify(token + "\\n", secret);          // invalid token (copied from a terminal)`}</code>
      </pre>
      <p>
        Strip the <code>Bearer </code> scheme before verifying, and store tokens
        as plain strings. Paste the token into the{" "}
        <Link href="/tools/jwt-decoder/">JWT decoder</Link>: if it cannot show a
        header, the token string itself is damaged.
      </p>

      <h2>invalid signature</h2>
      <pre tabIndex={0}>
        <code>{`jwt.verify(token, "other-secret"); // JsonWebTokenError: invalid signature`}</code>
      </pre>
      <p>
        The token decodes, but the signature does not match the key you gave. In
        practice:
      </p>
      <ul>
        <li>
          The token was signed in a different environment (staging token,
          production secret).
        </li>
        <li>
          The secret differs by a character: trailing whitespace or a newline in
          a <code>.env</code> file, or quotes that became part of the value.
        </li>
        <li>
          The issuer rotated its keys and you still verify with the old one.
        </li>
        <li>
          The payload was edited by hand. Changing any claim invalidates the
          signature, which is the point.
        </li>
      </ul>
      <p>
        Decode the token (no key needed) and compare its <code>iss</code> and{" "}
        <code>kid</code> with the key you load. Printing{" "}
        <code>JSON.stringify(secret).length</code> on both sides catches stray
        whitespace without logging the secret itself.
      </p>

      <h2>invalid algorithm</h2>
      <p>
        jsonwebtoken checks that the token&apos;s <code>alg</code> header fits
        the key type and your <code>algorithms</code> option:
      </p>
      <pre tabIndex={0}>
        <code>{`// RS256 token verified with a shared secret string
jwt.verify(rs256Token, secret);     // invalid algorithm

// HS256 token verified with an RSA public key
jwt.verify(hs256Token, publicKey);  // invalid algorithm

// RS256 token, right key, but the allow-list says HS256
jwt.verify(rs256Token, publicKey, { algorithms: ["HS256"] }); // invalid algorithm

// RS256 token with the matching public key works
jwt.verify(rs256Token, publicKey);  // { sub: '42', iat: ... }`}</code>
      </pre>
      <p>
        Tokens from an identity provider (Auth0, Cognito, Entra ID, Keycloak)
        are usually RS256 and must be verified with the provider&apos;s public
        key, not a client secret. Always pass an explicit{" "}
        <code>algorithms</code> list, so a token cannot pick its own algorithm.
      </p>

      <h2>jwt signature is required</h2>
      <pre tabIndex={0}>
        <code>{`const unsigned = jwt.sign({ sub: "1" }, null, { algorithm: "none" });
jwt.verify(unsigned, secret); // JsonWebTokenError: jwt signature is required`}</code>
      </pre>
      <p>
        The token ends with a dot and nothing after it. jsonwebtoken refuses
        unsigned tokens when you give it a key, which is the safe behaviour. If
        your own code produced this token, it signed with{" "}
        <code>algorithm: &quot;none&quot;</code> or cut the signature off.
      </p>

      <h2>secret or public key must be provided</h2>
      <pre tabIndex={0}>
        <code>{`jwt.verify(token, process.env.JWT_SECRET); // JWT_SECRET not set
// JsonWebTokenError: secret or public key must be provided`}</code>
      </pre>
      <p>
        An empty string triggers it too. Check that the environment variable is
        loaded in the process that verifies, for example that{" "}
        <code>dotenv</code> runs before the module reads it, and fail at startup
        when it is missing rather than on the first request.
      </p>

      <h2>jwt expired, maxAge exceeded and jwt not active</h2>
      <pre tabIndex={0}>
        <code>{`// exp one minute ago
jwt.verify(expiredToken, secret);
// TokenExpiredError: jwt expired   (err.expiredAt is a Date)

// iat two hours ago, maxAge: "1h"
jwt.verify(oldToken, secret, { maxAge: "1h" });
// TokenExpiredError: maxAge exceeded

// nbf ten minutes from now
jwt.verify(futureToken, secret);
// NotBeforeError: jwt not active   (err.date is a Date)`}</code>
      </pre>
      <p>
        These mean the token is genuine but outside its time window. Refresh it
        instead of logging the user out with a generic error. If tokens expire
        &quot;too early&quot;, compare the server clocks and look at the{" "}
        <code>clockTolerance</code> option. The{" "}
        <Link href="/guides/jwt-expiration-exp-iat-nbf/">
          JWT expiration guide
        </Link>{" "}
        covers <code>exp</code>, <code>iat</code> and <code>nbf</code> in
        detail, and the{" "}
        <Link href="/tools/timestamp-converter/">timestamp converter</Link>{" "}
        turns the numbers into dates.
      </p>
      <p>
        One case does <em>not</em> fail: an <code>exp</code> set with{" "}
        <code>Date.now()</code> (milliseconds) is accepted, because it is read
        as seconds and lies tens of thousands of years in the future.
      </p>

      <h2>jwt audience invalid and jwt issuer invalid</h2>
      <pre tabIndex={0}>
        <code>{`jwt.verify(token, secret, { audience: "api://billing" });
// JsonWebTokenError: jwt audience invalid. expected: api://billing

jwt.verify(token, secret, { issuer: "https://staging-auth.example.com" });
// JsonWebTokenError: jwt issuer invalid. expected: https://staging-auth.example.com`}</code>
      </pre>
      <p>
        The message shows what you expected, not what the token contains. Decode
        the token to see its real <code>aud</code> and <code>iss</code>: usually
        it was issued for another API or by another environment.
      </p>

      <h2>Errors from jwt.sign</h2>
      <p>
        Signing fails with plain <code>Error</code> objects:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Message</th>
            <th>Cause</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>&quot;exp&quot; should be a number of seconds</code>
            </td>
            <td>
              <code>exp: &quot;1h&quot;</code> in the payload. Use the{" "}
              <code>expiresIn</code> option for durations.
            </td>
          </tr>
          <tr>
            <td>
              <code>
                Bad &quot;options.expiresIn&quot; option the payload already has
                an &quot;exp&quot; property.
              </code>
            </td>
            <td>
              Both <code>exp</code> and <code>expiresIn</code> were set. Keep
              one.
            </td>
          </tr>
          <tr>
            <td>
              <code>invalid expiresIn option for string payload</code>
            </td>
            <td>
              The payload is a string. Pass an object such as{" "}
              <code>{"{ sub: id }"}</code>.
            </td>
          </tr>
          <tr>
            <td>
              <code>
                secretOrPrivateKey must be an asymmetric key when using RS256
              </code>
            </td>
            <td>RS256 needs a private key, not a shared secret string.</td>
          </tr>
          <tr>
            <td>
              <code>
                secretOrPrivateKey must be a symmetric key when using HS256
              </code>
            </td>
            <td>HS256 needs a shared secret, not an RSA key.</td>
          </tr>
        </tbody>
      </table>

      <h2>Handle the errors in one place</h2>
      <p>
        Check the subclasses first, because they are also{" "}
        <code>JsonWebTokenError</code>s:
      </p>
      <pre tabIndex={0}>
        <code>{`import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET;

function verifyToken(header) {
  const match = /^Bearer (\\S+)$/.exec(header ?? "");
  if (!match) return { ok: false, error: "missing_token" };
  try {
    const claims = jwt.verify(match[1], secret, { algorithms: ["HS256"] });
    return { ok: true, claims };
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) return { ok: false, error: "token_expired" };
    if (err instanceof jwt.NotBeforeError) return { ok: false, error: "token_not_active" };
    if (err instanceof jwt.JsonWebTokenError) return { ok: false, error: "invalid_token", detail: err.message };
    throw err;
  }
}

verifyToken(undefined);                  // { ok: false, error: 'missing_token' }
verifyToken("Bearer abc");               // { ok: false, error: 'invalid_token', detail: 'jwt malformed' }
verifyToken(\`Bearer \${expiredToken}\`); // { ok: false, error: 'token_expired' }`}</code>
      </pre>
      <p>
        Return <code>401</code> for all of them, and keep <code>detail</code> in
        your logs rather than in the response. The{" "}
        <Link href="/guides/debug-401-unauthorized-jwt/">
          401 Unauthorized guide
        </Link>{" "}
        shows how to send a useful <code>WWW-Authenticate</code> header.
      </p>

      <h2>The same errors in jose</h2>
      <p>
        The <code>jose</code> library uses error classes with a stable{" "}
        <code>code</code> property instead:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Situation</th>
            <th>jose 6 code and message</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Not a token</td>
            <td>
              <code>ERR_JWS_INVALID</code>: Invalid Compact JWS
            </td>
          </tr>
          <tr>
            <td>
              <code>Bearer </code> prefix left on
            </td>
            <td>
              <code>ERR_JWS_INVALID</code>: JWS Protected Header is invalid
            </td>
          </tr>
          <tr>
            <td>Wrong key</td>
            <td>
              <code>ERR_JWS_SIGNATURE_VERIFICATION_FAILED</code>: signature
              verification failed
            </td>
          </tr>
          <tr>
            <td>Expired</td>
            <td>
              <code>ERR_JWT_EXPIRED</code>: &quot;exp&quot; claim timestamp
              check failed
            </td>
          </tr>
          <tr>
            <td>Wrong audience</td>
            <td>
              <code>ERR_JWT_CLAIM_VALIDATION_FAILED</code>: unexpected
              &quot;aud&quot; claim value
            </td>
          </tr>
          <tr>
            <td>Not active yet</td>
            <td>
              <code>ERR_JWT_CLAIM_VALIDATION_FAILED</code>: &quot;nbf&quot;
              claim timestamp check failed
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Look inside the token first</h2>
      <p>
        Most of these errors are solved by reading the token&apos;s header and
        claims. The <Link href="/tools/jwt-decoder/">JWT decoder</Link> shows{" "}
        <code>alg</code>, <code>kid</code>, <code>aud</code>, <code>iss</code>{" "}
        and the expiry times in your browser, without sending the token
        anywhere. Decoding is not verification; see{" "}
        <Link href="/guides/jwt-decoding-vs-verification/">
          JWT decoding vs verification
        </Link>{" "}
        for the difference.
      </p>
    </GuideLayout>
  );
}
