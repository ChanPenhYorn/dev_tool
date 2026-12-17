import Link from "next/link";
import { GuideFaq } from "@/components/GuideFaq";
import { GuideLayout } from "@/components/GuideLayout";
import { guideMetadata } from "@/lib/metadata";

const SLUG = "common-json-errors";

export const metadata = guideMetadata(SLUG);

export default function Page() {
  return (
    <GuideLayout slug={SLUG}>
      <h2>Short answer: the error points at the mistake, or just after it</h2>
      <p>
        A <code>JSON.parse</code> error reports the position where the parser
        gave up. That is the offending character itself for a single quote, an
        unquoted key, a comment or a second document, and the character{" "}
        <em>after</em> the mistake for a trailing comma or a bad escape
        sequence. So look at the reported column and the one before it. In
        practice the cause is one of about eight habits, and the fix is one
        character or one line:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Message (V8 / Chrome)</th>
            <th>Cause</th>
            <th>Fix</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>Expected double-quoted property name in JSON</code>
            </td>
            <td>A trailing comma</td>
            <td>Remove the comma before the closing brace</td>
          </tr>
          <tr>
            <td>
              <code>{"Expected property name or '}'"}</code>
            </td>
            <td>Single quotes or an unquoted key</td>
            <td>Use double quotes around keys and strings</td>
          </tr>
          <tr>
            <td>
              <code>{"Expected ',' or '}' after property value"}</code>
            </td>
            <td>A comment</td>
            <td>Remove the comment</td>
          </tr>
          <tr>
            <td>
              <code>Unexpected token &apos;u&apos;</code>
            </td>
            <td>
              <code>undefined</code>, <code>NaN</code> or <code>Infinity</code>
            </td>
            <td>
              Use <code>null</code>, or omit the key
            </td>
          </tr>
          <tr>
            <td>
              <code>Unexpected token &apos;&lt;&apos;</code>
            </td>
            <td>The server returned HTML, not JSON</td>
            <td>
              Check the HTTP status and <code>Content-Type</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>Unexpected end of JSON input</code>
            </td>
            <td>The body was empty or truncated</td>
            <td>
              Handle an empty body and a <code>204</code> response
            </td>
          </tr>
          <tr>
            <td>
              <code>Bad escaped character</code>
            </td>
            <td>An invalid escape sequence</td>
            <td>Double every backslash</td>
          </tr>
          <tr>
            <td>
              <code>Unexpected non-whitespace character after JSON</code>
            </td>
            <td>Two documents in one body</td>
            <td>Wrap them in an array, or parse JSON Lines</td>
          </tr>
        </tbody>
      </table>
      <p>
        The fastest way to see which one you have is to paste the document into
        the <Link href="/tools/json-formatter/">JSON formatter</Link>: it
        reports the exact line and column of the first problem and can repair
        the common cases (trailing commas, single quotes, unquoted keys,
        comments). Nothing you paste is uploaded — it is parsed in your browser.
      </p>

      <h2>Reading the error message</h2>
      <p>
        Each JavaScript engine words errors differently. For the input{" "}
        <code>{`{"a": 1,}`}</code>:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Environment</th>
            <th>Message</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Chrome / Node.js (V8)</td>
            <td>
              <code>
                Expected double-quoted property name in JSON at position 8 (line
                1 column 9)
              </code>
            </td>
          </tr>
          <tr>
            <td>Safari (JavaScriptCore)</td>
            <td>
              <code>
                JSON Parse error: Property name must be a string literal
              </code>
            </td>
          </tr>
          <tr>
            <td>Firefox (SpiderMonkey)</td>
            <td>
              <code>
                JSON.parse: unexpected character at line 1 column N of the JSON
                data
              </code>{" "}
              [wording from MDN; not run here]
            </td>
          </tr>
          <tr>
            <td>
              Python 3.9 (<code>json</code> module)
            </td>
            <td>
              <code>
                Expecting property name enclosed in double quotes: line 1 column
                9 (char 8)
              </code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        The V8 line is from Node.js 24.21.0 and the Safari line from the
        JavaScriptCore engine on macOS 27.2. Newer Python versions word it
        differently. The position points at where the parser gave up, which is
        often just <em>after</em> the real mistake. Look at the character before
        the reported column as well.
      </p>

      <h2>&quot;Unexpected character at line 1 column 1&quot;</h2>
      <p>
        Firefox reports{" "}
        <code>
          SyntaxError: JSON.parse: unexpected character at line 1 column 1 of
          the JSON data
        </code>{" "}
        when the very first character is not valid JSON. Chrome and Safari say
        the same thing in other words. The text you parsed is usually not JSON
        at all:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>What was parsed</th>
            <th>Chrome / Node.js (V8)</th>
            <th>Safari (JavaScriptCore)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>An HTML page (error page, login redirect)</td>
            <td>
              <code>{`Unexpected token '<', "<!DOCTYPE "... is not valid JSON`}</code>
            </td>
            <td>
              <code>JSON Parse error: Unrecognized token &apos;&lt;&apos;</code>
            </td>
          </tr>
          <tr>
            <td>An empty response body</td>
            <td>
              <code>Unexpected end of JSON input</code>
            </td>
            <td>
              <code>JSON Parse error: Unexpected EOF</code>
            </td>
          </tr>
          <tr>
            <td>
              The text <code>undefined</code>
            </td>
            <td>
              <code>&quot;undefined&quot; is not valid JSON</code>
            </td>
            <td>
              <code>
                JSON Parse error: Unexpected identifier &quot;undefined&quot;
              </code>
            </td>
          </tr>
          <tr>
            <td>A byte order mark before the JSON</td>
            <td>
              <code>Unexpected token &apos;&apos;</code> (the quoted character
              is invisible)
            </td>
            <td>
              <code>JSON Parse error: Unrecognized token &apos;&apos;</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Messages checked with Node.js 24.21.0 and JavaScriptCore on macOS 27.2.
        To fix it, look at the raw text before parsing: log{" "}
        <code>await res.text()</code> instead of calling <code>res.json()</code>
        , check the HTTP status and <code>Content-Type</code> (section 10
        below), handle an empty body (for example a <code>204 No Content</code>{" "}
        response) before parsing, and strip a byte order mark with{" "}
        <code>{`text.replace(/^\\uFEFF/, "")`}</code>. Pasting the text into the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link> shows at once
        whether it is HTML, empty or JSON.
      </p>
      <p>
        If the message mentions <code>[object Object]</code>,{" "}
        <code>Unexpected token o in JSON at position 1</code> or (in Safari){" "}
        <code>JSON Parse error: Unexpected identifier &quot;object&quot;</code>,
        the input was not text at all but an object that was already parsed. See{" "}
        <Link href="/guides/json-parse-object-object-not-valid-json/">
          &quot;[object Object]&quot; is not valid JSON
        </Link>
        .
      </p>

      <h2>Exact JSON.parse errors and fixes</h2>
      <p>
        These are the messages from V8, checked with Node.js 20.20.0. Chrome
        uses the same engine and recent versions add{" "}
        <code>(line 1 column 9)</code>; the wording can change between versions,
        so match the pattern and position, not only the exact text.
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Input</th>
            <th>V8 message</th>
            <th>Fix</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>{`{"a": 1,}`}</code>
            </td>
            <td>
              <code>
                Expected double-quoted property name in JSON at position 8
              </code>
            </td>
            <td>Remove the trailing comma.</td>
          </tr>
          <tr>
            <td>
              <code>{`{'a': 1}`}</code> or <code>{`{a: 1}`}</code>
            </td>
            <td>
              <code>
                {`Expected property name or '}' in JSON at position 1`}
              </code>
            </td>
            <td>Use a double-quoted key.</td>
          </tr>
          <tr>
            <td>
              <code>{`{ "a": 1 /* comment */ }`}</code>
            </td>
            <td>
              <code>
                {`Expected ',' or '}' after property value in JSON at position 9`}
              </code>
            </td>
            <td>Remove the comment.</td>
          </tr>
          <tr>
            <td>
              <code>{`{"a": undefined}`}</code>
            </td>
            <td>
              <code>
                {`Unexpected token 'u', "{"a": undefined}" is not valid JSON`}
              </code>
            </td>
            <td>
              Use <code>null</code>, or omit the key.
            </td>
          </tr>
          <tr>
            <td>
              <code>{`{"a": 1}{"a": 2}`}</code>
            </td>
            <td>
              <code>
                Unexpected non-whitespace character after JSON at position 8
              </code>
            </td>
            <td>Wrap the objects in an array, or parse JSON Lines.</td>
          </tr>
          <tr>
            <td>
              <code>{`<html>`}</code>
            </td>
            <td>
              <code>{`Unexpected token '<', "<html>" is not valid JSON`}</code>
            </td>
            <td>
              Check the HTTP status and <code>Content-Type</code>.
            </td>
          </tr>
          <tr>
            <td>Empty body</td>
            <td>
              <code>Unexpected end of JSON input</code>
            </td>
            <td>
              Check for a <code>204</code> or failed request.
            </td>
          </tr>
        </tbody>
      </table>

      <h2>1. Trailing commas</h2>
      <pre tabIndex={0}>
        <code>{`{ "name": "Ada", "active": true, }   ✗
[1, 2, 3,]                           ✗
{ "name": "Ada", "active": true }    ✓`}</code>
      </pre>
      <p>
        JavaScript and Python allow a comma after the last item; JSON does not.
        These usually appear after deleting the last property of an object or
        when JSON is generated by string concatenation. Build JSON with a
        serializer such as <code>JSON.stringify</code> or{" "}
        <code>json.dumps</code> instead of joining strings.
      </p>

      <h2>2. Single quotes</h2>
      <pre tabIndex={0}>
        <code>{`{ 'name': 'Ada' }    ✗
{ "name": "Ada" }    ✓`}</code>
      </pre>
      <p>
        JSON strings and keys must use double quotes. A frequent source is
        printing a Python dictionary with <code>print(data)</code> or{" "}
        <code>str(data)</code>, which produces Python syntax, not JSON. Use{" "}
        <code>json.dumps(data)</code>.
      </p>

      <h2>3. Unquoted keys</h2>
      <pre tabIndex={0}>
        <code>{`{ name: "Ada" }      ✗
{ "name": "Ada" }    ✓`}</code>
      </pre>
      <p>
        Valid in a JavaScript object literal, invalid in JSON. Every key must be
        a double-quoted string.
      </p>

      <h2>4. Comments</h2>
      <pre tabIndex={0}>
        <code>{`{
  // the user's display name   ✗
  "name": "Ada"
}`}</code>
      </pre>
      <p>
        Standard JSON has no comments. Some tools accept &quot;JSON with
        comments&quot; (for example VS Code settings and{" "}
        <code>tsconfig.json</code>), but a strict parser such as{" "}
        <code>JSON.parse</code> rejects them. Remove comments, or move the
        information into a field like <code>&quot;_comment&quot;</code> if you
        control the schema.
      </p>

      <h2>5. Raw line breaks and tabs inside strings</h2>
      <pre tabIndex={0}>
        <code>{`{ "address": "1 Main St
Springfield" }                       ✗
{ "address": "1 Main St\\nSpringfield" }  ✓`}</code>
      </pre>
      <p>
        Control characters (U+0000 to U+001F) must be escaped. Multi-line text
        needs <code>\n</code>, and tabs need <code>\t</code>. This error often
        appears when JSON is assembled by hand in a shell script or template.
      </p>

      <h2>6. Invalid escape sequences</h2>
      <pre tabIndex={0}>
        <code>{`{ "path": "C:\\Users\\ada" }      ✗  (\\U is not a valid escape)
{ "path": "C:\\\\Users\\\\ada" }  ✓`}</code>
      </pre>
      <p>
        Only <code>{`\\" \\\\ \\/ \\b \\f \\n \\r \\t`}</code> and{" "}
        <code>\uXXXX</code> are valid escapes. Windows paths and regular
        expressions need every backslash doubled.
      </p>

      <h2>7. Values JavaScript allows but JSON does not</h2>
      <pre tabIndex={0}>
        <code>{`{ "a": undefined, "b": NaN, "c": Infinity, "d": 0x1F, "e": 012, "f": .5 }   ✗
{ "a": null,      "b": null, "c": null,     "d": 31,   "e": 12,  "f": 0.5 }  ✓`}</code>
      </pre>
      <p>
        Note that <code>JSON.stringify</code> converts <code>NaN</code> and{" "}
        <code>Infinity</code> to <code>null</code> and drops properties whose
        value is <code>undefined</code>, while Python&apos;s{" "}
        <code>json.dumps</code> writes <code>NaN</code> and{" "}
        <code>Infinity</code> by default, producing output that other parsers
        reject. Pass <code>allow_nan=False</code> to catch this early.
      </p>

      <h2>8. Multiple top-level values</h2>
      <pre tabIndex={0}>
        <code>{`{"id": 1}
{"id": 2}          ✗ as a single JSON document`}</code>
      </pre>
      <p>
        This is <em>JSON Lines</em> (NDJSON), common in logs and data exports.
        Parse it one line at a time, or wrap the objects in an array:{" "}
        <code>{`[{"id": 1}, {"id": 2}]`}</code>.
      </p>

      <h2>9. A byte order mark or invisible characters</h2>
      <p>
        Files saved by some Windows editors begin with a UTF-8 byte order mark
        (U+FEFF). <code>JSON.parse</code> rejects it as an unexpected character
        at position 0, even though the file looks fine. Non-breaking spaces
        copied from web pages or chat apps cause the same kind of error in the
        middle of a document. Re-save the file as UTF-8 without BOM, or strip
        the character before parsing:
      </p>
      <pre tabIndex={0}>
        <code>{`const data = JSON.parse(text.replace(/^\\uFEFF/, ""));`}</code>
      </pre>

      <h2>10. The response was not JSON at all</h2>
      <p>
        <code>Unexpected token &apos;&lt;&apos;</code> at position 0 almost
        always means the server returned HTML — an error page, a login redirect
        or a proxy message — instead of JSON. Check the HTTP status code and the{" "}
        <code>Content-Type</code> header before parsing:
      </p>
      <pre tabIndex={0}>
        <code>{`const res = await fetch(url);
if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) {
  throw new Error(\`Expected JSON, got \${res.status}: \${(await res.text()).slice(0, 200)}\`);
}
const data = await res.json();`}</code>
      </pre>

      <h2>Preventing JSON errors</h2>
      <ul>
        <li>
          Always generate JSON with a serializer, never with string
          concatenation or templates.
        </li>
        <li>
          Validate configuration files in CI, for example with{" "}
          <code>jq empty file.json</code>, which fails on invalid input.
        </li>
        <li>
          Use a JSON Schema validator when the structure matters, not only the
          syntax. The{" "}
          <Link href="/guides/validate-json-schema-ajv/">
            Ajv validation guide
          </Link>{" "}
          shows how to validate a document against a schema.
        </li>
        <li>
          When a document parses but behaves differently than expected, compare
          it with a known-good version using the{" "}
          <Link href="/tools/json-diff/">JSON diff</Link> tool.
        </li>
      </ul>
      <GuideFaq slug={SLUG} />
    </GuideLayout>
  );
}
