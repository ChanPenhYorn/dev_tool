import Link from "next/link";
import { Base64Tool } from "@/components/tools/Base64Tool";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("base64-encoder");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("base64-encoder")}
      intro={
        <p>
          Encode text or files to Base64, or decode Base64 back to text. Handles
          UTF-8 correctly, supports the URL-safe alphabet used in JWTs, and
          shows binary results as hex.
        </p>
      }
      privacy={
        <p>
          Text and files are encoded and decoded in your browser. Nothing is
          uploaded, logged or stored by this site.
        </p>
      }
      docs={
        <>
          <h2>How to use the Base64 encoder</h2>
          <ol>
            <li>
              Paste text into the field above. Text is encoded as UTF-8, so{" "}
              <code>café ✓</code> becomes <code>Y2Fmw6kg4pyT</code>. To encode a
              file, use the file picker further down the page.
            </li>
            <li>
              Copy the result, or switch to the <strong>Decode</strong> tab and
              paste a Base64 string back. The decoder accepts standard and
              URL-safe alphabets, with or without padding, and ignores line
              breaks.
            </li>
            <li>
              Pick the <strong>URL-safe</strong> alphabet when the result goes
              into a URL, a JWT or a file name. It swaps <code>+</code> and{" "}
              <code>/</code> for <code>-</code> and <code>_</code>, which
              survive a query string. The <strong>Padding (=)</strong> checkbox
              controls the trailing <code>=</code> characters; both settings
              apply to text and to files.
            </li>
            <li>
              Decoding bytes that are not valid UTF-8 shows them as hex instead
              of text, so binary values are readable rather than garbage.
            </li>
          </ol>
          <p>
            Base64 is an encoding, not encryption. It can be read by anyone, so
            never use it to hide a password or a token.
          </p>

          <h2>What Base64 is</h2>
          <p>
            Base64 (RFC 4648) writes any bytes using 64 safe characters:{" "}
            <code>A–Z</code>, <code>a–z</code>, <code>0–9</code>, <code>+</code>{" "}
            and <code>/</code>. Every 3 bytes become 4 characters, so the result
            is about a third larger than the input. It is an encoding, not
            encryption: anyone can decode it, so never treat Base64 as a way to
            hide passwords or tokens.
          </p>

          <h2>Standard vs URL-safe, and padding</h2>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>Variant</th>
                <th>Characters 62 and 63</th>
                <th>Padding</th>
                <th>Used in</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Standard</td>
                <td>
                  <code>+</code> <code>/</code>
                </td>
                <td>
                  Usually <code>=</code>
                </td>
                <td>Email (MIME), data URIs, most APIs</td>
              </tr>
              <tr>
                <td>URL-safe (Base64URL)</td>
                <td>
                  <code>-</code> <code>_</code>
                </td>
                <td>Often omitted</td>
                <td>JWTs, URLs and file names</td>
              </tr>
            </tbody>
          </table>
          <p>
            The bytes <code>??&gt;&gt;</code> encode to <code>Pz8+Pg==</code> in
            standard Base64 and <code>Pz8-Pg</code> in unpadded Base64URL. The
            decoder here accepts both, with or without padding, and ignores line
            breaks. See{" "}
            <Link href="/guides/base64-vs-base64url/">Base64 vs Base64URL</Link>{" "}
            for the alphabet mapping, padding rules and browser decoders.
          </p>

          <h2>Common mistakes</h2>
          <ul>
            <li>
              <strong>
                <code>btoa</code> is not UTF-8 aware.
              </strong>{" "}
              In JavaScript, <code>btoa(&quot;café&quot;)</code> returns{" "}
              <code>Y2Fm6Q==</code>, which is Latin-1, not UTF-8, and{" "}
              <code>btoa(&quot;✓&quot;)</code> throws{" "}
              <code>InvalidCharacterError</code>. Encode the text to UTF-8 bytes
              first (examples below). This tool always uses UTF-8:{" "}
              <code>café ✓</code> becomes <code>Y2Fmw6kg4pyT</code>.
            </li>
            <li>
              <strong>A trailing newline from echo.</strong>{" "}
              <code>echo &apos;hello world&apos; | base64</code> prints{" "}
              <code>aGVsbG8gd29ybGQK</code>, because <code>echo</code> adds a
              newline. Use <code>printf</code> to get{" "}
              <code>aGVsbG8gd29ybGQ=</code>.
            </li>
            <li>
              <strong>Missing padding in Python.</strong>{" "}
              <code>base64.urlsafe_b64decode(&quot;Pz8-Pg&quot;)</code> raises{" "}
              <code>binascii.Error: Incorrect padding</code>. Add the padding
              back before decoding.
            </li>
            <li>
              <strong>Decoding gives unreadable text.</strong> The data may be
              binary (an image, compressed or encrypted data) rather than text.
              This tool then shows the bytes as hex instead of garbled
              characters.
            </li>
          </ul>

          <h2>Base64 in code</h2>
          <p>Tested with Node.js 24, Python 3.9 and macOS&apos;s base64:</p>
          <pre tabIndex={0}>
            <code>{`// Node.js
Buffer.from("café ✓").toString("base64");     // "Y2Fmw6kg4pyT"
Buffer.from("??>>").toString("base64url");     // "Pz8-Pg"
Buffer.from("Pz8-Pg", "base64url").toString(); // "??>>"

# Python
import base64
base64.b64encode("café ✓".encode()).decode()   # 'Y2Fmw6kg4pyT'
s = "Pz8-Pg"
base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))  # b'??>>'

# Shell
printf 'hello world' | base64            # aGVsbG8gd29ybGQ=
echo 'aGVsbG8gd29ybGQ=' | base64 -d      # hello world`}</code>
          </pre>

          <h2>Files and data URIs</h2>
          <p>
            The file section encodes any file you choose and builds a data URI
            such as <code>data:image/png;base64,…</code>, which can be used in
            CSS or HTML for small icons. For anything larger than a few
            kilobytes a normal file is usually better, because Base64 makes it
            bigger and it cannot be cached separately.
          </p>

          <h2>Where Base64 shows up</h2>
          <ul>
            <li>
              <strong>Email attachments</strong> are Base64-encoded MIME parts
              (RFC 2045), which is why attachment files are always a multiple of
              four characters long after padding.
            </li>
            <li>
              <strong>JWTs</strong> (header, payload and signature) use the
              URL-safe alphabet, usually unpadded. The{" "}
              <Link href="/tools/jwt-decoder/">JWT decoder</Link> splits a token
              into its three parts for you.
            </li>
            <li>
              <strong>HTTP Basic Authentication</strong> encodes{" "}
              <code>user:password</code> in one Base64 string. Because the
              encoding is trivially reversible, this only obfuscates the header;
              the connection must be HTTPS for it to be safe.
            </li>
            <li>
              <strong>Binary data in JSON or YAML</strong> (keys, certificates,
              images inside config) is commonly carried as Base64 so it can
              survive text-only formats, XML escaping and line-based logs.
            </li>
          </ul>

          <h2>Base64 is not compression or encryption</h2>
          <p>
            It is worth being precise about what the encoding does to size: any
            3 bytes become 4 characters, so a 1,000-byte file becomes 1,336
            characters after padding — about a third larger, never smaller. The
            exact length is <code>4 × ceil(bytes / 3)</code>. Compress first
            (gzip) and encode second if size matters; that is how compressed
            responses with binary payloads are transported. And because decoding
            is free for anyone with the string, Base64 provides no
            confidentiality: a &quot;hidden&quot; API key in Base64 is as
            readable as one in plain text.
          </p>

          <p>
            To read a JWT, use the{" "}
            <Link href="/tools/jwt-decoder/">JWT decoder</Link>: it splits the
            token, decodes the Base64URL parts and explains the claims.
          </p>
        </>
      }
    >
      <Base64Tool />
    </ToolPage>
  );
}
