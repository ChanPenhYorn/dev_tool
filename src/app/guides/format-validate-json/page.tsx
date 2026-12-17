import Link from "next/link";
import { GuideFaq } from "@/components/GuideFaq";
import { GuideLayout } from "@/components/GuideLayout";
import { guideMetadata } from "@/lib/metadata";

const SLUG = "format-validate-json";

export const metadata = guideMetadata(SLUG);

export default function Page() {
  return (
    <GuideLayout slug={SLUG}>
      <p>
        Formatting and validating JSON are two different jobs that most tools do
        at once. <strong>Formatting</strong> changes only whitespace, so the
        document is easier to read or smaller to send.{" "}
        <strong>Validation</strong> checks that the text is JSON at all. A
        formatter has to parse the input first, so it can only format JSON that
        is valid.
      </p>
      <p>
        The quickest way to do both is to paste the document into the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link>, which runs in
        your browser and shows the line and column of the first error. The rest
        of this guide explains the options and shows how to do the same in the
        terminal, in code and in CI. The commands were run with jq 1.7.1, Python
        3.9 and Node.js 24.
      </p>

      <h2>Pretty-print or minify</h2>
      <p>
        The same data can be written with indentation for people or without any
        whitespace for machines:
      </p>
      <pre tabIndex={0}>
        <code>{`{
  "id": 1024,
  "name": "Ada Lovelace",
  "roles": [
    "admin",
    "editor"
  ],
  "settings": {
    "theme": "dark",
    "beta": false
  }
}

{"id":1024,"name":"Ada Lovelace","roles":["admin","editor"],"settings":{"theme":"dark","beta":false}}`}</code>
      </pre>
      <p>For this small document, the size in bytes is:</p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Style</th>
            <th>Bytes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Minified</td>
            <td>101</td>
          </tr>
          <tr>
            <td>Tabs</td>
            <td>132</td>
          </tr>
          <tr>
            <td>2 spaces</td>
            <td>146</td>
          </tr>
          <tr>
            <td>4 spaces</td>
            <td>174</td>
          </tr>
        </tbody>
      </table>
      <p>
        Use 2 spaces for files people read and review, such as configuration and
        fixtures; it is the default in most tools. Minify JSON that machines
        send to each other. Over HTTP, gzip or Brotli compression removes much
        of the difference anyway, so minifying matters most for storage and for
        responses that are not compressed.
      </p>

      <h2>Sort keys for stable diffs</h2>
      <p>
        Object keys have no meaningful order in JSON, but different serializers
        write them in different orders. Sorting keys before you save or compare
        documents keeps diffs small and reviewable. Arrays must not be sorted,
        because their order is part of the data. The formatter&apos;s{" "}
        <strong>Sort keys A–Z</strong> option sorts object keys at every level
        and leaves arrays alone, and so do <code>jq --sort-keys</code> and{" "}
        <code>python3 -m json.tool --sort-keys</code>. To see what actually
        changed between two versions, the{" "}
        <Link href="/tools/json-diff/">JSON diff</Link> tool ignores key order
        for you.
      </p>

      <h2>Formatting can change numbers</h2>
      <p>
        A formatter rewrites the document from the parsed data, so anything the
        parser does not keep is lost. Numbers are where this shows. The same
        input gives three different results:
      </p>
      <pre tabIndex={0}>
        <code>{`Input:   {"score": 1.0, "big": 1e2, "id": 12345678901234567890}

jq:      {"score":1.0,"big":1E+2,"id":12345678901234567890}
Python:  {"score":1.0,"big":100.0,"id":12345678901234567890}
Node.js: {"score":1,"big":100,"id":12345678901234567000}`}</code>
      </pre>
      <p>
        All of these are valid JSON, and for small numbers they mean the same
        value. The last one is not: JavaScript stores numbers as 64-bit floats,
        so integers above 9,007,199,254,740,991 are rounded. Browser-based
        formatters use JavaScript too; this site&apos;s formatter warns when the
        input contains such integers instead of changing them silently. If you
        control the API, send 64-bit IDs as strings.
      </p>
      <p>
        Two other things change when JSON is re-serialized. Escapes such as{" "}
        <code>{"\\u00e9"}</code> may be written as the character itself, and
        when an object repeats a key, only the last value is kept:{" "}
        <code>{`{"a":1,"a":2}`}</code> becomes <code>{`{"a":2}`}</code> in jq,
        Python and Node.js alike.
      </p>

      <h2>What &quot;valid JSON&quot; means</h2>
      <p>
        JSON is defined by RFC 8259 and ECMA-404, and it is stricter than
        JavaScript. Trailing commas, single quotes, unquoted keys, comments,{" "}
        <code>NaN</code> and <code>undefined</code> are all errors. The{" "}
        <Link href="/guides/common-json-errors/">
          common JSON syntax errors
        </Link>{" "}
        guide lists each one with its fix. Valid JSON can still be the wrong
        data, though: a missing field or a number sent as a string parses fine.
        Checking the structure is a separate step, covered below.
      </p>

      <h2>Format and validate in the terminal</h2>
      <pre tabIndex={0}>
        <code>{`# jq: pretty-print (default 2 spaces), sort keys, or minify
jq . data.json
jq --sort-keys --indent 4 . data.json
jq -c . data.json

# Python standard library (--indent needs Python 3.9 or later)
python3 -m json.tool --indent 2 data.json
python3 -m json.tool --sort-keys --compact data.json

# Node.js
node -e 'console.log(JSON.stringify(JSON.parse(require("fs").readFileSync(0, "utf8")), null, 2))' < data.json`}</code>
      </pre>
      <p>
        All three fail with a non-zero exit code when the input is invalid, and
        print where the parser stopped. For{" "}
        <code>{`{"name": "Ada", "active": true,}`}</code>:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Tool</th>
            <th>Message</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>jq 1.7.1</td>
            <td>
              <code>
                jq: parse error: Expected another key-value pair at line 1,
                column 32
              </code>
            </td>
          </tr>
          <tr>
            <td>Python 3.9</td>
            <td>
              <code>
                Expecting property name enclosed in double quotes: line 1 column
                32 (char 31)
              </code>
            </td>
          </tr>
          <tr>
            <td>Node.js 24</td>
            <td>
              <code>
                SyntaxError: Expected double-quoted property name in JSON at
                position 31 (line 1 column 32)
              </code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        To validate without printing anything, use <code>jq empty</code>. It
        exits with <code>0</code> for valid input and a non-zero code otherwise.
      </p>

      <h2>Validate JSON in code</h2>
      <p>
        Parse inside a <code>try</code> block and report the error message,
        which already includes the position. In JavaScript or TypeScript:
      </p>
      <pre tabIndex={0}>
        <code>{`function parseJsonSafely(text) {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}`}</code>
      </pre>
      <p>In Python:</p>
      <pre tabIndex={0}>
        <code>{`import json

try:
    data = json.loads(text)
except json.JSONDecodeError as e:
    print(f"Invalid JSON at line {e.lineno}, column {e.colno}: {e.msg}")`}</code>
      </pre>
      <p>
        In Dart and Flutter, <code>jsonDecode</code> throws a{" "}
        <code>FormatException</code>; see{" "}
        <Link href="/guides/flutter-json-type-errors/">
          Flutter JSON errors
        </Link>{" "}
        for that and for the type errors that come after a successful parse.
      </p>

      <h2>Validate JSON files in CI</h2>
      <p>
        Broken configuration files are cheap to catch before they are deployed.
        This shell loop stops at the first invalid file and names it:
      </p>
      <pre tabIndex={0}>
        <code>{`for f in config/*.json; do
  jq empty "$f" || { echo "Invalid JSON: $f"; exit 1; }
done`}</code>
      </pre>
      <p>
        To check structure as well as syntax, describe the expected shape in a{" "}
        <a href="https://json-schema.org/">JSON Schema</a> and run a schema
        validator in the same step. A schema can require fields, restrict types
        and reject unknown keys, which catches the &quot;valid but wrong&quot;
        cases that a parser accepts. The{" "}
        <Link href="/guides/validate-json-schema-ajv/">
          Ajv validation guide
        </Link>{" "}
        shows how to do this with the Ajv package, and the{" "}
        <Link href="/tools/json-to-json-schema/">JSON Schema generator</Link>{" "}
        writes the schema for you from a sample response.
      </p>

      <h2>Large files</h2>
      <p>
        A browser formatter keeps the whole document in memory several times
        over: the text, the parsed data and the formatted output. Files of a few
        megabytes are fine; this site&apos;s formatter warns above 5 MB. For
        hundreds of megabytes, use <code>jq</code> in a terminal. Logs and
        exports that contain one JSON object per line are <em>JSON Lines</em>,
        not a single JSON document; format them one line at a time, for example
        with <code>jq -c . events.jsonl</code>.
      </p>
      <GuideFaq slug={SLUG} />
    </GuideLayout>
  );
}
