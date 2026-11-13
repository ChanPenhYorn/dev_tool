import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "jwt-decoding-vs-verification";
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
        Paste a JSON Web Token into any decoder and you can immediately read the
        user ID, roles and expiry inside it. That surprises many developers the
        first time: if anyone can read it, how can it be secure? The answer is
        that a signed JWT is designed to be{" "}
        <em>readable by everyone but changeable by no one</em>. Decoding reads
        it; verification is what proves it has not been changed.
      </p>

      <h2>What is inside a JWT</h2>
      <p>A signed JWT in compact form looks like this (line breaks added):</p>
      <pre tabIndex={0}>
        <code>{`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
.eyJzdWIiOiJ1c2VyXzEwMjQiLCJyb2xlcyI6WyJhZG1pbiJdLCJleHAiOjE3NjcyMjkyMDB9
.<signature>`}</code>
      </pre>
      <p>The three parts are:</p>
      <ol>
        <li>
          <strong>Header</strong> — base64url-encoded JSON describing the token,
          e.g. <code>{`{"alg":"HS256","typ":"JWT"}`}</code>.
        </li>
        <li>
          <strong>Payload</strong> — base64url-encoded JSON claims, e.g.{" "}
          <code>{`{"sub":"user_1024","roles":["admin"],"exp":1767229200}`}</code>
          .
        </li>
        <li>
          <strong>Signature</strong> — computed over the first two parts with a
          secret or private key.
        </li>
      </ol>
      <p>
        Base64url is an encoding, not encryption. It exists so that binary data
        and JSON can travel safely in HTTP headers and URLs. Reversing it
        requires no key, which is why the{" "}
        <Link href="/tools/jwt-decoder/">JWT decoder</Link> can show the
        contents instantly and entirely in your browser.
      </p>

      <h2>What decoding tells you</h2>
      <ul>
        <li>
          Which claims the token <em>says</em> it contains.
        </li>
        <li>
          Which algorithm and key ID the token <em>says</em> it was signed with.
        </li>
        <li>
          Whether the <code>exp</code> time has passed according to your clock —
          handy when debugging a 401 response.
        </li>
      </ul>
      <p>
        Every one of those statements is a claim made by whoever produced the
        token. Without checking the signature, nothing stops someone from
        editing the payload — changing{" "}
        <code>&quot;roles&quot;:[&quot;user&quot;]</code> to{" "}
        <code>&quot;roles&quot;:[&quot;admin&quot;]</code> — and re-encoding it.
        The decoded result would look perfectly normal.
      </p>

      <h2>What verification does</h2>
      <p>
        Verification recomputes the signature over the received header and
        payload using the expected key, and checks that it matches the signature
        in the token. If even one character of the payload changed, the check
        fails. A complete verification also validates the claims:
      </p>
      <ol>
        <li>
          <strong>Algorithm:</strong> accept only the algorithm(s) you expect.
          Never let the token&apos;s own <code>alg</code> header choose, and
          never accept <code>none</code>.
        </li>
        <li>
          <strong>Key:</strong> use the issuer&apos;s published key (often from
          a JWKS endpoint) or your shared secret.
        </li>
        <li>
          <strong>Signature:</strong> recompute and compare.
        </li>
        <li>
          <strong>Time claims:</strong> reject if <code>exp</code> has passed or{" "}
          <code>nbf</code> is in the future, allowing a small clock-skew margin.
        </li>
        <li>
          <strong>Issuer and audience:</strong> check that <code>iss</code> is
          the issuer you trust and <code>aud</code> includes your service.
        </li>
      </ol>

      <h2>Verifying in practice</h2>
      <p>
        Use a maintained library rather than writing signature checks yourself:
      </p>
      <pre tabIndex={0}>
        <code>{`// Node.js with the "jose" package (MIT licence)
import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS = createRemoteJWKSet(new URL("https://auth.example.com/.well-known/jwks.json"));

const { payload } = await jwtVerify(token, JWKS, {
  issuer: "https://auth.example.com",
  audience: "api.example.com",
  algorithms: ["RS256"],
});`}</code>
      </pre>
      <pre tabIndex={0}>
        <code>{`# Python with PyJWT (MIT licence)
import jwt

payload = jwt.decode(
    token,
    public_key,
    algorithms=["RS256"],
    audience="api.example.com",
    issuer="https://auth.example.com",
)`}</code>
      </pre>
      <p>
        Both libraries raise an error if the signature, expiry, issuer or
        audience check fails. Note that PyJWT&apos;s <code>algorithms</code>{" "}
        argument is required for exactly the reason described above.
      </p>

      <h2>Common mistakes</h2>
      <ul>
        <li>
          <strong>Trusting decoded claims in the browser.</strong> Front-end
          code can decode a token to show the user&apos;s name, but every
          authorization decision must happen on a server that verifies the
          token.
        </li>
        <li>
          <strong>Putting secrets in the payload.</strong> Anyone holding the
          token can read it. Do not include passwords, API keys or personal data
          you would not show the user.
        </li>
        <li>
          <strong>Confusing seconds and milliseconds.</strong> <code>exp</code>{" "}
          is in seconds. Comparing it with JavaScript&apos;s{" "}
          <code>Date.now()</code> (milliseconds) without dividing by 1000 makes
          every token look expired. See{" "}
          <Link href="/guides/unix-timestamps-explained/">
            Unix timestamps explained
          </Link>
          .
        </li>
        <li>
          <strong>Using a decode-only function for authentication.</strong> Many
          libraries offer a <code>decode()</code> helper alongside{" "}
          <code>verify()</code>. The decode helper skips all security checks.
        </li>
      </ul>

      <h2>Is it safe to paste a token into an online decoder?</h2>
      <p>
        It depends on where the decoding happens. A decoder that runs entirely
        in your browser, like the one on this site, never transmits the token. A
        decoder that sends the token to a server gives that server a working
        credential until the token expires. Either way, prefer test or expired
        tokens, and revoke a production token if you are unsure where it went.
      </p>
    </GuideLayout>
  );
}
