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
    {
      question: "Why do my large integer IDs change when I format the JSON?",
      answer: (
        <>
          JSON allows integers of any size, but JavaScript stores numbers as
          64-bit floating point values. Integers above{" "}
          <code>Number.MAX_SAFE_INTEGER</code> (9,007,199,254,740,991) are
          rounded when parsed, so <code>12345678901234567890</code> becomes{" "}
          <code>12345678901234567000</code>. The tool warns you when it finds
          such a value, because reformatting would silently change it. APIs that
          use 64-bit IDs usually send them as strings for this reason.
        </>
      ),
    },
    {
      question: "What happens to duplicate keys in my JSON?",
      answer: (
        <>
          JSON does not forbid them, but when an object repeats a key only the
          last value is kept, exactly as <code>JSON.parse</code> does. The
          repair path reports it explicitly, adding a note that JSON parsers
          keep only the last value, so you can catch it before it hides a field.
        </>
      ),
    },
    {
      question: "Can the repair fix print() output from Flutter?",
      answer: (
        <>
          Yes. Press <strong>Try to repair</strong> and the quotes are added
          while nested maps and lists are kept, so{" "}
          <code>{`{userId: 1024, name: Ada Lovelace}`}</code> becomes real JSON.
          Labels in front of the value, such as <code>Body:</code> or{" "}
          <code>Headers:</code>, are removed, and a log with several values
          becomes an array in their original order. The repaired result replaces
          the input so you can review it, and <strong>Undo</strong> restores
          what you pasted.
        </>
      ),
    },
    {
      question: "Does Sort keys A–Z change the order of my arrays?",
      answer: (
        <>
          No. <strong>Sort keys A–Z</strong> orders object keys alphabetically
          at every level, and array order is never changed.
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
    {
      question: "What is the difference between Changed and Type changed?",
      answer: (
        <>
          <strong>Changed</strong> means the same type in both documents but a
          different value, such as <code>&quot;dark&quot;</code> becoming{" "}
          <code>&quot;light&quot;</code>. <strong>Type changed</strong> means
          the JSON type itself differs, for example the number <code>42</code>{" "}
          became the string <code>&quot;42&quot;</code>, or <code>null</code>{" "}
          became an object. The page notes that type changes often indicate an
          API contract change, and the comparison stops there, so the fields
          inside a changed object are not listed separately.
        </>
      ),
    },
    {
      question: "Is a missing key the same as null?",
      answer: (
        <>
          No. <code>{"{}"}</code> and <code>{`{"a": null}`}</code> are reported
          as an added key, because a key that exists on one side only is added
          or removed. <code>null</code> is a value, and a value that changed is
          reported as a change.
        </>
      ),
    },
    {
      question: "Are Ignore keys case-sensitive?",
      answer: (
        <>
          Yes, and they apply at every depth. <strong>Ignore keys</strong> takes
          a comma-separated list such as <code>updatedAt, requestId</code>, and
          names are matched exactly, so
          <code>updatedAt</code> and <code>updatedat</code> are different keys.
          The same list is split on commas or newlines, and every occurrence of
          a listed key is skipped, including inside arrays.
        </>
      ),
    },
    {
      question: "How are the paths in the difference report written?",
      answer: (
        <>
          Each difference is reported with a JSONPath-style location such as{" "}
          <code>$.settings.theme</code> or <code>$.roles[1]</code>. Keys that
          are not plain identifiers are quoted, for example{" "}
          <code>{`$["first name"]`}</code>.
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
    {
      question: "Is a POSIX timestamp the same as a Unix timestamp?",
      answer: (
        <>
          It is the same number: seconds since 1970-01-01 00:00:00 UTC. POSIX
          time comes from the POSIX standard (IEEE Std 1003.1), Unix time is the
          everyday name, and epoch time refers to the starting point. The names
          are interchangeable, but the unit is not: POSIX time counts seconds,
          while JavaScript and many APIs use milliseconds. POSIX time also
          ignores leap seconds, so every day is exactly 86,400 seconds.
        </>
      ),
    },
    {
      question: "Which date formats can I enter?",
      answer: (
        <>
          Only ISO 8601-style input, because other formats such as{" "}
          <code>03/04/2024</code> are ambiguous and parsed differently by
          different browsers. An explicit offset (<code>Z</code>,{" "}
          <code>+07:00</code>, <code>-0530</code>) always wins; if you leave it
          out, choose whether the date should be read as UTC or as local time.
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
    {
      question: "How much larger is the encoded text?",
      answer: (
        <>
          Every 3 bytes become 4 characters, so the result is about a third
          larger than the input. The exact length is{" "}
          <code>4 × ceil(bytes / 3)</code>, so 1,000 bytes encode to 1,336
          characters.
        </>
      ),
    },
    {
      question: "Why does btoa give the wrong result for non-English text?",
      answer: (
        <>
          <code>btoa</code> is not UTF-8 aware. In JavaScript,{" "}
          <code>btoa(&quot;café&quot;)</code> returns <code>Y2Fm6Q==</code>,
          which is Latin-1, not UTF-8, and <code>btoa(&quot;✓&quot;)</code>{" "}
          throws <code>InvalidCharacterError</code>. Encode the text to UTF-8
          bytes first. This tool always uses UTF-8, so <code>café ✓</code>{" "}
          becomes <code>Y2Fmw6kg4pyT</code>.
        </>
      ),
    },
    {
      question: "Why is my decoded text unreadable?",
      answer: (
        <>
          The data is probably binary, such as an image or compressed or
          encrypted data, rather than text. The tool shows the bytes as hex
          instead of garbled characters, so you can tell the two apart.
        </>
      ),
    },
    {
      question: "Does the decoder accept both Base64 and Base64URL?",
      answer: (
        <>
          Yes. It accepts both alphabets, with or without padding, and ignores
          line breaks.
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
    {
      question: "Why did my widget disappear when I used Color(0x1E88E5)?",
      answer: (
        <>
          <code>Color(0x1E88E5)</code> compiles, but its alpha is{" "}
          <code>0x00</code>, so the colour is fully transparent. Always write
          all eight digits, as in <code>Color(0xFF1E88E5)</code>. The converter
          warns when it sees a six-digit Flutter literal.
        </>
      ),
    },
    {
      question: "Is an 8-digit hex code read as CSS order or Flutter order?",
      answer: (
        <>
          An 8-digit code starting with <code>#</code> is read as the CSS and
          Figma order <code>#RRGGBBAA</code>, so <code>#1E88E580</code> is 50%
          blue. Type the same value with <code>0x</code> to have it read in the
          Flutter order <code>0xAARRGGBB</code> instead, where{" "}
          <code>0x801E88E5</code> is the same colour.
        </>
      ),
    },
    {
      question: "How do I set opacity in Flutter 3.27 and later?",
      answer: (
        <>
          <code>withOpacity</code>, <code>.value</code>, <code>.alpha</code>,{" "}
          <code>.red</code> and <code>.opacity</code> are deprecated. Use{" "}
          <code>c.withValues(alpha: 0.5)</code> for an alpha from 0 to 1,{" "}
          <code>c.withAlpha(128)</code> for an alpha from 0 to 255, and{" "}
          <code>c.toARGB32()</code> where the old <code>.value</code> was used.
          Flutter turns an opacity into alpha with{" "}
          <code>round(opacity × 255)</code>, so 50% becomes 128 (
          <code>0x80</code>) and 10% becomes 26 (<code>0x1A</code>).
        </>
      ),
    },
    {
      question: "Why is withValues(alpha: 0.5) not equal to Color(0x801E88E5)?",
      answer: (
        <>
          <code>withValues(alpha: 0.5)</code> stores the exact value{" "}
          <code>0.5</code>, so it is not <code>==</code> to a colour built from
          the integer alpha <code>0x80</code>, even though both have the same{" "}
          <code>toARGB32()</code>. Compare <code>toARGB32()</code> values, or
          use <code>withAlpha(128)</code>, when equality matters.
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
    {
      question: "How is the SVG scaled to the size I give the painter?",
      answer: (
        <>
          The painter scales the SVG&apos;s <code>viewBox</code> to the size you
          give it and centres it, the way a browser does by default with{" "}
          <code>preserveAspectRatio=&quot;xMidYMid meet&quot;</code>. Without a{" "}
          <code>viewBox</code>, the <code>width</code> and <code>height</code>{" "}
          attributes are used, and for bare path data the path&apos;s own
          bounds.
        </>
      ),
    },
    {
      question: "How are relative path commands converted?",
      answer: (
        <>
          They become absolute calls. A relative command such as{" "}
          <code>l-5 6</code> turns into a <code>lineTo</code> call, and the SVG
          attributes become the paint settings: <code>stroke</code> becomes the{" "}
          <code>Paint</code> colour, <code>stroke-width</code> becomes{" "}
          <code>strokeWidth</code>, and <code>stroke-linecap</code> and{" "}
          <code>stroke-linejoin</code> become <code>strokeCap</code> and{" "}
          <code>strokeJoin</code>.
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
    {
      question: "What does a CSS box-shadow become in Flutter?",
      answer: (
        <>
          The CSS numbers are an offset, a blur and a colour; Flutter needs a{" "}
          <code>BoxShadow</code>, and its blur is a radius, not a blur length.
          The offset and the spread carry over unchanged, the blur is converted,
          and the alpha is rounded: <code>0.15 × 255</code> is{" "}
          <code>38.25</code>, which becomes <code>38</code> (<code>0x26</code>).
          A CSS shadow of <code>0 2px 8px rgba(0, 0, 0, 0.15)</code> becomes{" "}
          <code>
            BoxShadow(color: Color(0x26000000), offset: Offset(0, 2),
            blurRadius: 6.06, spreadRadius: 0)
          </code>
          .
        </>
      ),
    },
    {
      question: "Why do the corners of my shadow look different in Flutter?",
      answer: (
        <>
          CSS grows the corner radius of a shadow by its spread. Flutter does
          not: <code>BoxDecoration</code> inflates the shadow rectangle by{" "}
          <code>spreadRadius</code> but draws it with the box&apos;s own{" "}
          <code>borderRadius</code>. With a large spread on a rounded box, the
          shadow&apos;s corners are therefore tighter in Flutter.
        </>
      ),
    },
    {
      question: "What happens to an inset shadow?",
      answer: (
        <>
          It is skipped, because <code>BoxShadow</code> has no inset option.
          Only <code>px</code> lengths are read from CSS, and a layer without a
          colour is drawn black, where CSS would use the text colour.
        </>
      ),
    },
    {
      question: "Which elevation presets are available?",
      answer: (
        <>
          The presets are Flutter&apos;s own <code>kElevationToShadow</code>{" "}
          values for elevations 1, 2, 3, 4, 6, 8, 9, 12, 16 and 24, each made of
          three layers.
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
    {
      question: "Can I paste an array of JSON and get one model for all items?",
      answer: (
        <>
          Yes, and it gives a more accurate model than a single item. Every item
          of an array is used, so for a list of objects the keys of all items
          are merged into one class. A key that is missing from some items, or
          is <code>null</code> in any of them, becomes nullable, such as{" "}
          <code>String?</code>.
        </>
      ),
    },
    {
      question: "Why is my int field a double?",
      answer: (
        <>
          The number is read from the text you paste, not from a parsed value,
          so <code>1.0</code> is a <code>double</code>, just as it is for
          Dart&apos;s <code>jsonDecode</code>. If one field holds <code>1</code>{" "}
          and <code>1.5</code> across samples, the merged type is{" "}
          <code>double</code>, and it is read with{" "}
          <code>(json[&apos;x&apos;] as num).toDouble()</code>. Integers that do
          not fit in 64 bits are read as <code>double</code> as well, matching{" "}
          <code>jsonDecode</code>.
        </>
      ),
    },
    {
      question: "Does the generator create a DateTime or an enum for me?",
      answer: (
        <>
          No. Dates stay <code>String</code>, and the tool does not guess{" "}
          <code>DateTime</code> or enums, so you change them by hand if you want
          them parsed. Hex colour strings stay <code>String</code> too, and two
          keys with the same structure in different places produce two separate
          classes, which you merge by hand if they are the same model.
        </>
      ),
    },
    {
      question: "What happens when two classes get the same name?",
      answer: (
        <>
          Two classes with the same name get a number, such as{" "}
          <code>Page2</code>. The generator walks the JSON breadth-first, so a
          shallower key gets the plain name <code>Page</code> and a deeper key
          with the same name gets the suffix.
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
    {
      question: "Why does the schema not use anyOf for mixed values?",
      answer: (
        <>
          Mixed values get a list of types instead. If one location holds a
          string in one sample and an object in another, the schema says{" "}
          <code>{`"type": ["object", "string"]`}</code> and keeps the
          object&apos;s <code>properties</code> next to it. The object keywords
          only apply to objects, so strings still pass. The tool does not use{" "}
          <code>anyOf</code>.
        </>
      ),
    },
    {
      question: "What does the No extra keys option do?",
      answer: (
        <>
          It adds <code>additionalProperties: false</code> to every object that
          has keys, so a key outside the sample is rejected. Objects that are
          always empty are left open, because an empty sample says nothing about
          which keys are allowed. The option is off by default.
        </>
      ),
    },
    {
      question: "Which string formats does Detect string formats recognise?",
      answer: (
        <>
          <code>date-time</code> (RFC 3339 with a <code>T</code> and an offset),{" "}
          <code>date</code> (a real calendar date), <code>uuid</code>,{" "}
          <code>email</code> (a domain with at least one dot) and{" "}
          <code>uri</code> (absolute <code>http</code> or <code>https</code>{" "}
          URLs only). A format is added only if every string at that location
          matches it, so <code>2026-11-04 09:30:00</code> with a space gets no
          format. The option is off by default, and <code>uuid</code> is not
          emitted for draft-07, which does not define it.
        </>
      ),
    },
    {
      question: "What does the generated schema say about an empty array?",
      answer: (
        <>
          An empty array becomes <code>{`{"type": "array", "items": {}}`}</code>
          , which allows any item. Arrays always get a single <code>items</code>{" "}
          schema, and tuples, meaning fixed positions with different types, are
          not detected.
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
