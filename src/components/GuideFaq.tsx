import Link from "next/link";
import { isValidElement, type ReactNode } from "react";
import { JsonLd } from "./JsonLd";

interface FaqItem {
  question: string;
  answer: ReactNode;
}

/**
 * Questions a guide answers that are not already covered by its main body,
 * phrased the way people search for them. The same list is published as
 * FAQPage structured data, so a guide can qualify for question-shaped
 * results the way every tool page already does.
 *
 * Keep answers factual: no invented search volumes, limits or benchmark
 * numbers. A question that repeats the body adds nothing.
 */
const FAQS: Record<string, FaqItem[]> = {
  "common-json-errors": [
    {
      question: "How do I fix JSON parse error unexpected character?",
      answer: (
        <>
          Look at the character <em>before</em> the reported column: V8 points
          at where the parser gave up, which is often one character after the
          real mistake. The most common causes are a trailing comma, single
          quotes, an unquoted key, a comment, a raw line break inside a string
          and an HTML error page returned instead of JSON. Paste the document
          into the <Link href="/tools/json-formatter/">JSON formatter</Link> to
          get the exact line and column of the first problem.
        </>
      ),
    },
    {
      question: "Why do I get Unexpected token 'o' in JSON at position 1?",
      answer: (
        <>
          The input was not text. It was an object that had already been parsed,
          and JavaScript stringified it as <code>[object Object]</code>. Pass
          the object through <code>JSON.stringify</code> before sending it, or
          keep the original string. See{" "}
          <Link href="/guides/json-parse-object-object-not-valid-json/">
            &quot;[object Object]&quot; is not valid JSON
          </Link>
          .
        </>
      ),
    },
    {
      question: "What causes Unexpected end of JSON input?",
      answer: (
        <>
          The parser reached the end of the text before the document was
          complete. The body was empty, the request failed, or the server
          answered <code>204 No Content</code>. Check <code>res.ok</code> and
          the <code>Content-Type</code> header before parsing, and handle an
          empty body explicitly.
        </>
      ),
    },
    {
      question: "How do I remove a trailing comma in one line?",
      answer: (
        <>
          There is no JSON option for it. <code>JSON.parse</code> rejects
          trailing commas in every engine. Remove the comma before the closing{" "}
          <code>{"}"}</code> or <code>]</code>, and build JSON with a serializer
          such as <code>JSON.stringify</code> or <code>json.dumps</code> instead
          of joining strings by hand.
        </>
      ),
    },
  ],
  "validate-json-schema-ajv": [
    {
      question: "How do I install Ajv for JSON Schema validation?",
      answer: (
        <>
          <code>npm install ajv ajv-formats</code>. The default export of{" "}
          <code>ajv</code> handles draft-07; a draft 2020-12 schema needs{" "}
          <code>ajv/dist/2020.js</code>. <code>ajv-formats</code> adds the{" "}
          <code>format</code> checks such as <code>email</code> and{" "}
          <code>date-time</code>, which Ajv ignores without it.
        </>
      ),
    },
    {
      question: "Why does Ajv ignore my format keyword?",
      answer: (
        <>
          Ajv knows the name <code>email</code> but not how to check it. The
          plugin <code>ajv-formats</code> does, and it must be registered before{" "}
          <code>compile</code>: <code>addFormats(ajv)</code>. Without it, strict
          mode logs{" "}
          <code>unknown format &quot;email&quot; ignored in schema</code>.
        </>
      ),
    },
    {
      question: "How do I get all validation errors instead of the first one?",
      answer: (
        <>
          Construct Ajv with <code>allErrors: true</code>. The errors are then
          in <code>validate.errors</code> as an array;{" "}
          <code>ajv.errorsText(validate.errors)</code> joins them into one line.
          Ajv&apos;s own security docs advise against <code>allErrors</code> for
          untrusted public input, because validation continues after the first
          failure.
        </>
      ),
    },
    {
      question: "What is the difference between Ajv and JSON Schema itself?",
      answer: (
        <>
          JSON Schema is the specification that describes the shape of a
          document; Ajv is one implementation of it for JavaScript. The{" "}
          <Link href="/tools/json-to-json-schema/">JSON to JSON Schema</Link>{" "}
          generator writes schemas, and Ajv checks data against them. Ajv adds
          the compiled validator function and the structured error list.
        </>
      ),
    },
  ],
  "url-encoding-explained": [
    {
      question: "Should a space be %20 or +?",
      answer: (
        <>
          Use <code>%20</code> in a path, a path segment or a URL component.{" "}
          <code>+</code> means a space only in{" "}
          <code>application/x-www-form-urlencoded</code> data, such as an HTML
          form body. A literal plus sign must be sent as <code>%2B</code>,
          because most servers decode query strings the form way. The{" "}
          <Link href="/tools/url-encoder/">URL encoder</Link> shows both forms
          side by side.
        </>
      ),
    },
    {
      question: "Does a dash (-) need URL encoding?",
      answer: (
        <>
          No. The dash, underscore, dot and tilde (<code>- _ . ~</code>) are
          unreserved characters, so no standard encoder touches them:{" "}
          <code>encodeURIComponent(&quot;my-file_name.v2&quot;)</code> returns
          the input unchanged. A dash written as <code>%2D</code> still decodes
          to <code>-</code>, but no encoder produces it.
        </>
      ),
    },
    {
      question: "When should I use encodeURIComponent and when encodeURI?",
      answer: (
        <>
          <code>encodeURIComponent</code> for a single value — one query
          parameter or one path segment. <code>encodeURI</code> for a whole URL
          whose structure is already correct; it leaves <code>= &amp; / ?</code>{" "}
          alone, so using it on a value silently breaks the query string.
        </>
      ),
    },
    {
      question: "How do I URL encode in Python?",
      answer: (
        <>
          <code>urllib.parse.quote(value, safe=&quot;&quot;)</code> for a single
          value, <code>quote_plus</code> for form-style output, and{" "}
          <code>urlencode(dict)</code> for a whole query string. Without{" "}
          <code>safe=&quot;&quot;</code>, <code>quote</code> leaves{" "}
          <code>/</code> unencoded.
        </>
      ),
    },
  ],
  "jwt-expiration-exp-iat-nbf": [
    {
      question: "How do I get a JWT's expiration time?",
      answer: (
        <>
          Read the <code>exp</code> claim from the payload and multiply it by
          1000 to get a JavaScript date:{" "}
          <code>new Date(payload.exp * 1000)</code>. The{" "}
          <Link href="/tools/jwt-decoder/">JWT decoder</Link> shows it in UTC
          and local time without sending the token anywhere.
        </>
      ),
    },
    {
      question: "Is there a default JWT expiration time?",
      answer: (
        <>
          No. The JWT standard defines no default, and neither{" "}
          <code>jsonwebtoken</code> nor <code>jose</code> adds an{" "}
          <code>exp</code> claim unless you ask for one with{" "}
          <code>expiresIn</code>. A token signed without a lifetime never
          expires on its own.
        </>
      ),
    },
    {
      question: "How do I check if a JWT is expired in the browser?",
      answer: (
        <>
          Decode the payload, read <code>exp</code> and compare it with{" "}
          <code>Math.floor(Date.now() / 1000)</code>. <code>exp</code> is in
          seconds, not milliseconds. This tells a client when to refresh; it
          proves nothing about the signature, so the server must still call{" "}
          <code>verify</code>.
        </>
      ),
    },
    {
      question: "Why does my token say jwt expired immediately after login?",
      answer: (
        <>
          Four usual causes: the lifetime is genuinely short, the value is in
          milliseconds where seconds were expected, the verifier&apos;s clock is
          wrong, or <code>expiresIn</code> was given a unitless string such as{" "}
          <code>&quot;15&quot;</code>, which <code>jsonwebtoken</code> reads as
          15 milliseconds. Check <code>exp - iat</code> on a real token first.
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

export function GuideFaq({ slug }: { slug: string }) {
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
