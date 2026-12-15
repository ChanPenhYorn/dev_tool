import Link from "next/link";
import { isValidElement, type ReactNode } from "react";
import { JsonLd } from "./JsonLd";

interface FaqItem {
  question: string;
  answer: ReactNode;
}

/**
 * Tool-specific questions that are not already covered by the page's main
 * documentation. Keep answers factual: no invented search volumes, limits or
 * benchmark numbers.
 */
const FAQS: Record<string, FaqItem[]> = {
  "json-formatter": [
    {
      question: "Can I format a very large JSON file in the browser?",
      answer: (
        <>
          The tool runs in your browser, so the practical limit is your
          device&apos;s memory. For files with hundreds of megabytes, use a
          command-line formatter such as <code>jq . file.json</code>. The page
          is meant for API responses, logs and configuration files.
        </>
      ),
    },
    {
      question: "Why does JSON.parse reject a trailing comma?",
      answer: (
        <>
          JSON does not allow a comma after the last item, even though
          JavaScript object literals do. Remove it, or generate the JSON with{" "}
          <code>JSON.stringify</code>. See the{" "}
          <Link href="/guides/common-json-errors/">
            common JSON errors guide
          </Link>{" "}
          for the exact V8 message and fix.
        </>
      ),
    },
  ],
  "json-diff": [
    {
      question: "How do I compare JSON when array order does not matter?",
      answer: (
        <>
          Choose <strong>Arrays: Ignore order</strong>. For arrays of objects,
          choose <strong>Match by key</strong> with a stable field such as{" "}
          <code>id</code>. Without a key, only the order can identify an item.
        </>
      ),
    },
    {
      question: "Can I compare responses from staging and production?",
      answer: (
        <>
          Yes. Paste one response on each side, then ignore fields that change
          on every request, such as request IDs and timestamps. See{" "}
          <Link href="/guides/compare-json-files/">
            how to compare two JSON files
          </Link>{" "}
          for the rules behind the report.
        </>
      ),
    },
  ],
  "jwt-decoder": [
    {
      question: "Can I decode a JWT without the secret?",
      answer: (
        <>
          Yes. The header and payload are Base64URL-encoded, not encrypted, so
          anyone can read them. Decoding does not verify the signature or prove
          that the token is authentic. See{" "}
          <Link href="/guides/jwt-decoding-vs-verification/">
            JWT decoding vs signature verification
          </Link>
          .
        </>
      ),
    },
    {
      question: "Why does the expiry look different from my local time?",
      answer: (
        <>
          The <code>exp</code>, <code>iat</code> and <code>nbf</code> claims are
          seconds since 1970-01-01 UTC. The tool shows UTC and your
          device&apos;s local time separately. A value in milliseconds is a
          common cause of dates in 1970 or far in the future; see{" "}
          <Link href="/guides/unix-timestamps-explained/">
            Unix timestamps explained
          </Link>
          .
        </>
      ),
    },
    {
      question: "Can this tool verify a JWT signature or read a JWKS?",
      answer: (
        <>
          No. It decodes only and never fetches keys, so nothing about your
          token leaves the browser. To verify a token signed with a key from a
          JWKS endpoint, use a library on your server. With <code>jose</code> 6:
          <pre tabIndex={0}>
            <code>{`import { jwtVerify, createRemoteJWKSet } from "jose";

const JWKS = createRemoteJWKSet(
  new URL("https://issuer.example/.well-known/jwks.json"),
);
const { payload } = await jwtVerify(token, JWKS, {
  issuer: "https://issuer.example",
  audience: "my-api",
  algorithms: ["RS256"],
});`}</code>
          </pre>
          A bad signature throws{" "}
          <code>ERR_JWS_SIGNATURE_VERIFICATION_FAILED</code>. The{" "}
          <code>kid</code> in the token header, which this tool shows, tells you
          which key in the JWKS must match.
        </>
      ),
    },
    {
      question: "What does jsonwebtoken's decode return?",
      answer: (
        <>
          <code>jwt.decode(token)</code> returns the payload, and{" "}
          <code>jwt.decode(token, {"{ complete: true }"})</code> returns{" "}
          <code>header</code>, <code>payload</code> and <code>signature</code>.
          Like this tool, it does not check the signature or expiry; use{" "}
          <code>jwt.verify</code> for that. See{" "}
          <Link href="/guides/jsonwebtoken-errors/">jsonwebtoken errors</Link>{" "}
          for every message <code>verify</code> can throw.
        </>
      ),
    },
  ],
  "url-encoder": [
    {
      question: "Should a space be %20 or +?",
      answer: (
        <>
          Use <code>%20</code> in a path, a path segment or a URL component. The{" "}
          <code>+</code> form is only for{" "}
          <code>application/x-www-form-urlencoded</code> data, such as an HTML
          form body. JavaScript&apos;s <code>encodeURIComponent</code> produces{" "}
          <code>%20</code>. See{" "}
          <Link href="/guides/url-encoding-explained/">
            URL encoding explained
          </Link>
          .
        </>
      ),
    },
    {
      question: "Why does decoding a URL fail or return the same text?",
      answer: (
        <>
          A lone <code>%</code> or a malformed sequence such as <code>%ZZ</code>{" "}
          is not valid percent-encoding. Double-encoded text can also decode
          once and still look encoded. Check the input and choose component, URI
          or form mode to match how it was encoded.
        </>
      ),
    },
    {
      question: "Does a dash (-) need URL encoding?",
      answer: (
        <>
          No. The dash, underscore, dot and tilde (<code>- _ . ~</code>) are
          unreserved characters, so they are never encoded:{" "}
          <code>encodeURIComponent(&quot;my-file_name.v2~&quot;)</code> returns
          the input unchanged, and so does Python&apos;s{" "}
          <code>quote(s, safe=&quot;&quot;)</code>. A dash encoded as{" "}
          <code>%2D</code> still decodes to <code>-</code>, but no standard
          encoder produces it.
        </>
      ),
    },
    {
      question: "Why did the plus sign in my value turn into a space?",
      answer: (
        <>
          The value was sent unencoded and the server decoded the query string
          as form data, where <code>+</code> means a space:{" "}
          <code>
            new URLSearchParams(&quot;phone=+1 555&quot;).get(&quot;phone&quot;)
          </code>{" "}
          returns <code>&quot; 1 555&quot;</code>. Encode the value first:{" "}
          <code>encodeURIComponent(&quot;+1 555&quot;)</code> gives{" "}
          <code>%2B1%20555</code>.
        </>
      ),
    },
    {
      question: "How do I URL encode in Python?",
      answer: (
        <>
          Use <code>urllib.parse.quote(s, safe=&quot;&quot;)</code> for a single
          value (<code>&quot;+1 555&quot;</code> becomes <code>%2B1%20555</code>
          ), <code>quote_plus</code> for form-style output (
          <code>%2B1+555</code>), and <code>urlencode(dict)</code> to build a
          whole query string. Without <code>safe=&quot;&quot;</code>,{" "}
          <code>quote</code> leaves <code>/</code> unencoded. Checked with
          Python 3.9.6.
        </>
      ),
    },
  ],
  "timestamp-converter": [
    {
      question: "Is my timestamp in seconds or milliseconds?",
      answer: (
        <>
          Today, seconds are 10 digits and milliseconds are 13. The converter
          detects the unit from the digits, but the guess is not reliable for
          very old or far-future dates. Choose the unit explicitly when it
          matters. See{" "}
          <Link href="/guides/unix-timestamps-explained/">
            Unix timestamps explained
          </Link>
          .
        </>
      ),
    },
    {
      question: "Why does my timestamp show a date in 1970?",
      answer: (
        <>
          The number was probably interpreted with the wrong unit. A millisecond
          value read as seconds lands tens of thousands of years in the future;
          a seconds value read as milliseconds lands in January 1970. Check the
          digit count and the selected unit.
        </>
      ),
    },
    {
      question: "How do I convert Unix milliseconds to a date in code?",
      answer: (
        <>
          JavaScript&apos;s <code>Date</code> takes milliseconds directly; most
          other languages expect seconds, so divide by 1000 first:
          <pre tabIndex={0}>
            <code>{`// JavaScript
new Date(1700000000000).toISOString(); // "2023-11-14T22:13:20.000Z"

# Python
from datetime import datetime, timezone
datetime.fromtimestamp(1700000000000 / 1000, tz=timezone.utc)
# 2023-11-14 22:13:20+00:00`}</code>
          </pre>
          Checked on Node.js 24.21.0 and Python 3.9.6.
        </>
      ),
    },
  ],
  "base64-encoder": [
    {
      question: "Is Base64 encryption?",
      answer: (
        <>
          No. Base64 is a reversible encoding, not encryption. Anyone can decode
          it. Do not use it to protect passwords, tokens or private data; use
          encryption and HTTPS instead.
        </>
      ),
    },
    {
      question: "Why does Base64URL use - and _?",
      answer: (
        <>
          Standard Base64 uses <code>+</code> and <code>/</code>, which have
          meaning in URLs. Base64URL replaces them with <code>-</code> and{" "}
          <code>_</code> and often removes <code>=</code> padding. JWTs and URL
          parameters use Base64URL. See{" "}
          <Link href="/guides/base64-vs-base64url/">Base64 vs Base64URL</Link>.
        </>
      ),
    },
  ],
  "flutter-color": [
    {
      question: "Why does Flutter write colours as 0xFF...... ?",
      answer: (
        <>
          Flutter uses <code>0xAARRGGBB</code>: alpha first, then red, green and
          blue. <code>0xFF</code> means fully opaque. CSS puts alpha at the end,
          so <code>#RRGGBBAA</code> does not copy directly. See{" "}
          <Link href="/guides/flutter-color-from-hex/">
            Flutter Color from hex
          </Link>
          .
        </>
      ),
    },
    {
      question: "How do I parse a hex colour string at runtime?",
      answer: (
        <>
          Strip a leading <code>#</code>, accept 6 or 8 hex digits, parse with{" "}
          <code>int.parse(hex, radix: 16)</code>, and add{" "}
          <code>0xFF000000</code> when the input has no alpha. The{" "}
          <Link href="/guides/flutter-color-from-hex/">hex colour guide</Link>{" "}
          has a tested parser.
        </>
      ),
    },
  ],
  "svg-to-flutter": [
    {
      question: "Should I use CustomPainter or flutter_svg?",
      answer: (
        <>
          <code>flutter_svg</code> is simpler when you need to display many SVG
          files as they are. Generated painter code is useful when you want no
          extra dependency, need to animate or change individual paths, or want
          to clip or hit-test with a <code>Path</code>.
        </>
      ),
    },
    {
      question: "Why is part of my SVG missing?",
      answer: (
        <>
          The tool lists what it skipped. Text, gradients, patterns,{" "}
          <code>&lt;use&gt;</code>, images, masks, filters, markers, dashed
          strokes and CSS style blocks are not converted. Convert text to paths
          first and draw gradients with a <code>Shader</code>.
        </>
      ),
    },
  ],
  "flutter-box-shadow": [
    {
      question: "Why is a CSS shadow sharper in Flutter?",
      answer: (
        <>
          CSS blur uses a Gaussian sigma of half the blur length. Flutter uses{" "}
          <code>sigma = blurRadius × 0.57735 + 0.5</code>. To match a CSS blur{" "}
          <code>b</code>, use <code>blurRadius = (b / 2 − 0.5) / 0.57735</code>;
          the converter does this for you.
        </>
      ),
    },
    {
      question: "How do I use Material elevation shadows?",
      answer: (
        <>
          Choose a preset and the generated code refers to{" "}
          <code>kElevationToShadow[n]</code> from{" "}
          <code>package:flutter/material.dart</code>. If you edit any value, the
          output switches to explicit <code>BoxShadow</code> entries instead.
        </>
      ),
    },
  ],
  "json-to-dart": [
    {
      question: "Why did the generator choose dynamic?",
      answer: (
        <>
          A field becomes <code>dynamic</code> when the sample only contains{" "}
          <code>null</code> or mixes incompatible types. Paste more real items
          or replace it with the type the API documents. The{" "}
          <Link href="/guides/json-to-dart-null-safety/">
            null-safety guide
          </Link>{" "}
          explains the rules.
        </>
      ),
    },
    {
      question: "Should I use json_serializable or freezed?",
      answer: (
        <>
          Use <code>json_serializable</code> for ordinary API models with
          minimal generated code. Use <code>freezed</code> when you also need
          value equality, <code>copyWith</code> or sealed unions. See{" "}
          <Link href="/guides/flutter-json-serialization/">
            Flutter JSON serialization
          </Link>
          .
        </>
      ),
    },
  ],
  "json-to-json-schema": [
    {
      question: "Should I use draft 2020-12 or draft-07?",
      answer: (
        <>
          Draft 2020-12 is the default and the better choice for new schemas.
          Use draft-07 when a validator or tool in your stack only supports the
          older draft. Always validate with the same draft your consumer uses.
        </>
      ),
    },
    {
      question: "Why is a field not marked required?",
      answer: (
        <>
          A property is required only when it appears in every object you paste.
          A key missing from one sample becomes optional. Paste several real
          responses, including edge cases, before generating the schema.
        </>
      ),
    },
  ],
  "regex-tester": [
    {
      question: "Why does my regex only find one match?",
      answer: (
        <>
          The <code>g</code> flag is off. Without it, JavaScript stops at the
          first match, and <code>replace</code> changes only that one.
        </>
      ),
    },
    {
      question: "Why does my pattern work in Python or PHP but fail here?",
      answer: (
        <>
          Each language has its own regex flavor. Check the list of unsupported
          features above; named groups are the most common difference (
          <code>(?P&lt;name&gt;…)</code> in Python).
        </>
      ),
    },
    {
      question: "Why doesn&apos;t . match a new line?",
      answer: (
        <>
          By default <code>.</code> excludes line breaks. Turn on the{" "}
          <code>s</code> flag, or use <code>[\s\S]</code>.
        </>
      ),
    },
    {
      question: "Can I validate an email address with a regex?",
      answer: (
        <>
          Only its rough shape. The full address grammar is too loose to be
          useful, and a valid-looking address may not exist. Check the shape,
          then send a confirmation email.
        </>
      ),
    },
    {
      question: "Do the match positions count characters or bytes?",
      answer: (
        <>
          The index range is in UTF-16 code units, exactly as{" "}
          <code>match.index</code> reports it, so an emoji counts as 2. The line
          and column count each emoji as one character.
        </>
      ),
    },
    {
      question: "Is my text sent anywhere?",
      answer: (
        <>
          No. Matching happens on your device, and nothing is saved when you
          leave the page. The <Link href="/privacy/">privacy policy</Link>{" "}
          covers the rest of the site.
        </>
      ),
    },
  ],
};

/** Plain text of a JSX answer, for the FAQPage structured data. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return `${node}`;
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node))
    return textOf(node.props.children);
  return "";
}

export function ToolFaq({ slug }: { slug: string }) {
  const items = FAQS[slug];
  if (!items) return null;

  return (
    <section aria-labelledby={`${slug}-faq`} className="mt-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: textOf(item.answer).replace(/\s+/g, " ").trim(),
            },
          })),
        }}
      />
      <h2 id={`${slug}-faq`}>Common questions</h2>
      <dl className="mt-4 space-y-4">
        {items.map((item) => (
          <div key={item.question}>
            <dt className="font-medium">{item.question}</dt>
            <dd className="mt-1 text-fg-muted">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
