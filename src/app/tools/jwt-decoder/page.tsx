import Link from "next/link";
import { JwtDecoder } from "@/components/tools/JwtDecoder";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("jwt-decoder");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("jwt-decoder")}
      intro={
        <p>
          Paste a JSON Web Token to read its header and claims, including
          human-readable issue and expiry times. The token is decoded on your
          device and never sent to a server.
        </p>
      }
      privacy={
        <>
          <p>
            Decoding is plain base64url and JSON parsing performed in your
            browser. The token is not uploaded, logged, stored or sent to any
            third party by this site.
          </p>
          <p className="mt-2">
            Even so, a valid access token is a credential. Prefer expired or
            test tokens, and revoke any production token you have pasted
            somewhere you do not fully trust.
          </p>
        </>
      }
      docs={
        <>
          <h2>How to use the JWT decoder</h2>
          <ol>
            <li>
              Copy the token. A leading <code>Bearer </code> is removed for you,
              so a value copied out of an <code>Authorization</code> header
              works as it is.
            </li>
            <li>
              Paste it into the field above. The header and the payload appear
              immediately, and the time claims are shown in UTC and in your
              local time.
            </li>
            <li>
              Read the warnings. They name the cases that make a token unusual
              rather than valid: an unsigned token, an encrypted token, or a
              payload that is not JSON.
            </li>
            <li>
              Check the expiry against your own clock. The tool compares{" "}
              <code>exp</code> and <code>nbf</code> with the time on this
              device, which is what tells you whether the server would consider
              the token expired.
            </li>
          </ol>
          <p>
            There is an <strong>Example</strong> button above the field that
            fills in a throwaway token signed with a secret nobody has. Its
            payload carries <code>sub</code>, <code>name</code>,{" "}
            <code>email</code>, <code>roles</code>, <code>iss</code>,{" "}
            <code>aud</code>, <code>iat</code> and <code>exp</code>, and it is
            deliberately expired, so you can see what an expired token looks
            like.
          </p>

          <h2>What this tool does and does not do</h2>
          <p>
            A JWT in compact form has three base64url-encoded parts separated by
            dots: <code>header.payload.signature</code>. This tool decodes the
            first two and displays them. It{" "}
            <strong>does not verify the signature</strong>, so it cannot tell
            you whether the token was issued by who it claims, or whether its
            contents were changed. Anyone can create a token with any claims;
            only verification with the correct key establishes trust.
          </p>
          <p>
            The expiry message compares <code>exp</code> and <code>nbf</code>{" "}
            with your device clock. It is useful for debugging &quot;token
            expired&quot; errors, but it is not a security check. Read{" "}
            <Link href="/guides/jwt-decoding-vs-verification/">
              JWT decoding vs. signature verification
            </Link>{" "}
            for the details. For <code>exp</code>, <code>iat</code> and{" "}
            <code>nbf</code>, see{" "}
            <Link href="/guides/jwt-expiration-exp-iat-nbf/">
              JWT expiration
            </Link>
            . If a server rejects the token with a message such as{" "}
            <code>jwt malformed</code> or <code>invalid signature</code>, see{" "}
            <Link href="/guides/jsonwebtoken-errors/">jsonwebtoken errors</Link>
            .
          </p>

          <h2>Registered claims</h2>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>Claim</th>
                <th>Name</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>iss</code>
                </td>
                <td>Issuer</td>
                <td>Who created and signed the token.</td>
              </tr>
              <tr>
                <td>
                  <code>sub</code>
                </td>
                <td>Subject</td>
                <td>Who the token is about, usually a user ID.</td>
              </tr>
              <tr>
                <td>
                  <code>aud</code>
                </td>
                <td>Audience</td>
                <td>
                  Who the token is intended for. Servers should reject tokens
                  for other audiences.
                </td>
              </tr>
              <tr>
                <td>
                  <code>exp</code>
                </td>
                <td>Expiration time</td>
                <td>Seconds since the Unix epoch, not milliseconds.</td>
              </tr>
              <tr>
                <td>
                  <code>nbf</code>
                </td>
                <td>Not before</td>
                <td>The token must not be accepted before this time.</td>
              </tr>
              <tr>
                <td>
                  <code>iat</code>
                </td>
                <td>Issued at</td>
                <td>When the token was created.</td>
              </tr>
              <tr>
                <td>
                  <code>jti</code>
                </td>
                <td>JWT ID</td>
                <td>A unique identifier, often used to prevent replay.</td>
              </tr>
            </tbody>
          </table>
          <p>
            These names come from RFC 7519. Time claims are <em>NumericDate</em>{" "}
            values in seconds; to convert one by hand, use the{" "}
            <Link href="/tools/timestamp-converter/">
              Unix timestamp converter
            </Link>
            .
          </p>

          <h2>Warnings you may see</h2>
          <ul>
            <li>
              <strong>
                <code>&quot;alg&quot;: &quot;none&quot;</code>
              </strong>{" "}
              — the token is unsigned. Accepting such tokens has caused real
              authentication bypasses; servers should only accept the algorithms
              they expect.
            </li>
            <li>
              <strong>Five segments</strong> — this is an encrypted token (JWE).
              Its payload cannot be read without the decryption key, so this
              tool does not attempt it.
            </li>
            <li>
              <strong>Payload is not JSON</strong> — legal for generic JWS, but
              unusual for a JWT. The raw text is shown.
            </li>
          </ul>

          <h2>Decoding a JWT in code</h2>
          <pre tabIndex={0}>
            <code>{`// JavaScript (browser or Node 16+) – decode only, no verification
const [, payload] = token.split(".");
const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
console.log(JSON.parse(new TextDecoder().decode(
  Uint8Array.from(json, (c) => c.charCodeAt(0)))));

# Shell (GNU coreutils; add "=" padding if base64 complains)
echo "$TOKEN" | cut -d. -f2 | tr '_-' '/+' | base64 -d`}</code>
          </pre>
          <p>
            To verify a token, use a maintained library for your platform (for
            example <code>jose</code> for JavaScript or <code>PyJWT</code> for
            Python) with an explicit list of allowed algorithms.
          </p>
        </>
      }
    >
      <JwtDecoder />
    </ToolPage>
  );
}
