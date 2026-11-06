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
