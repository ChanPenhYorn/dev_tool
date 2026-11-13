import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "base64-vs-base64url";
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
        Base64 and Base64URL encode the same bytes with different alphabets.
        Standard Base64 uses <code>+</code> and <code>/</code>; Base64URL uses{" "}
        <code>-</code> and <code>_</code>. The difference looks small until a
        token goes into a URL or a JWT and one character changes meaning. This
        guide shows the exact mapping, when padding is optional, and how to
        decode both forms without guessing.
      </p>
      <p>
        The examples were checked with Node.js 22.23.4. The browser helpers use{" "}
        <code>btoa</code> and <code>atob</code>, which are available in current
        browsers.
      </p>

      <h2>The same bytes, two alphabets</h2>
      <p>
        These three bytes are not valid UTF-8 text, so they are a useful test:
      </p>
      <pre tabIndex={0}>
        <code>{`const bytes = Uint8Array.from([0xfb, 0xff, 0xbf]);

Buffer.from(bytes).toString("base64");    // "+/+/"
Buffer.from(bytes).toString("base64url"); // "-_-_"`}</code>
      </pre>
      <p>Only two characters change:</p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Value</th>
            <th>Standard Base64</th>
            <th>Base64URL</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>62</td>
            <td>
              <code>+</code>
            </td>
            <td>
              <code>-</code>
            </td>
          </tr>
          <tr>
            <td>63</td>
            <td>
              <code>/</code>
            </td>
            <td>
              <code>_</code>
            </td>
          </tr>
          <tr>
            <td>Padding</td>
            <td>
              <code>=</code>
            </td>
            <td>Often omitted</td>
          </tr>
        </tbody>
      </table>

      <h2>Why URLs need the other alphabet</h2>
      <p>
        In a URL, <code>+</code> can mean a space in form-encoded query data,
        and <code>/</code> separates path segments. A standard Base64 value can
        therefore change when it is copied into a query string or a path.
        Base64URL avoids both characters.
      </p>
      <p>
        JWT uses Base64URL for its header, payload and signature segments. That
        is why a JWT looks like <code>eyJhbGciOi...eyJzdWIiOi...signature</code>{" "}
        with dots and no <code>=</code> padding. See{" "}
        <Link href="/guides/jwt-decoding-vs-verification/">
          JWT decoding vs signature verification
        </Link>{" "}
        for what those segments do and do not prove.
      </p>

      <h2>Padding: required, optional, or rejected</h2>
      <p>
        Base64 groups every three bytes into four characters. When the input
        length is not a multiple of three, the encoder adds <code>=</code>{" "}
        characters so the output length is a multiple of four. The padding
        carries no data; it only marks the missing bytes.
      </p>
      <pre tabIndex={0}>
        <code>{`Buffer.from("Ada").toString("base64");    // "QWRh"
Buffer.from("Ad").toString("base64");     // "QWQ="
Buffer.from("A").toString("base64");      // "QQ=="`}</code>
      </pre>
      <p>
        Some decoders require padding; others add it for you. Node&apos;s{" "}
        <code>base64url</code> decoder accepts both forms. A strict decoder in
        another language may reject the unpadded value, so add <code>=</code>{" "}
        before decoding when the API expects standard Base64.
      </p>

      <h2>Decoding in Node.js</h2>
      <pre tabIndex={0}>
        <code>{`const fromUrl = Buffer.from("-_-_", "base64url");
console.log([...fromUrl]); // [251, 255, 191]

const fromStandard = Buffer.from("+/+/", "base64");
console.log([...fromStandard]); // [251, 255, 191]`}</code>
      </pre>
      <p>
        Use the matching decoder. Decoding a Base64URL value as standard Base64
        usually fails on the <code>-</code> or <code>_</code>, or returns the
        wrong bytes.
      </p>

      <h2>Decoding in the browser</h2>
      <p>
        <code>atob</code> and <code>btoa</code> only understand the standard
        alphabet. Convert before calling them:
      </p>
      <pre tabIndex={0}>
        <code>{`function base64UrlToBytes(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\\+/g, "-")
    .replace(/\\//g, "_")
    .replace(/=+$/, "");
}`}</code>
      </pre>
      <p>
        The loop avoids the argument limit of{" "}
        <code>String.fromCharCode(...bytes)</code> for large inputs. For text,
        encode to UTF-8 first with <code>TextEncoder</code>; <code>btoa</code>{" "}
        works on bytes, not Unicode characters.
      </p>

      <h2>Common mistakes</h2>
      <ul>
        <li>
          <strong>Treating Base64 as encryption.</strong> Anyone can decode it.
          It does not protect passwords, tokens or private data.
        </li>
        <li>
          <strong>Putting standard Base64 in a URL.</strong> Use Base64URL, or
          percent-encode the value. Do not assume a decoder will accept both.
        </li>
        <li>
          <strong>Forgetting padding rules.</strong> Some decoders require{" "}
          <code>=</code>; JWT and many URL-safe formats omit it.
        </li>
        <li>
          <strong>Encoding text as bytes without UTF-8.</strong> Non-ASCII text
          changes length and bytes. Encode with <code>TextEncoder</code> in the
          browser or <code>{`Buffer.from(text, "utf8")`}</code> in Node.
        </li>
        <li>
          <strong>Decoding twice.</strong> A Base64URL string that still looks
          encoded after one decode was probably encoded twice. Fix the producer
          rather than stacking decoders.
        </li>
      </ul>

      <h2>Try it on your own value</h2>
      <p>
        The{" "}
        <Link href="/tools/base64-encoder/">Base64 encoder and decoder</Link>{" "}
        handles standard Base64 and Base64URL in your browser, including UTF-8
        text and files. To inspect a JWT&apos;s Base64URL segments without
        sending the token anywhere, use the{" "}
        <Link href="/tools/jwt-decoder/">JWT decoder</Link>. To see how the
        characters behave inside a query string, use the{" "}
        <Link href="/tools/url-encoder/">URL encoder</Link>.
      </p>
    </GuideLayout>
  );
}
