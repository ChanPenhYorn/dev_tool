import Link from "next/link";
import { Suspense } from "react";
import {
  JsonFormatter,
  JsonFormatterWithExample,
} from "@/components/tools/JsonFormatter";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("json-formatter");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("json-formatter")}
      intro={
        <p>
          Paste JSON to pretty-print, minify or validate it, or repair
          almost-JSON such as Flutter log output. Syntax errors are reported
          with the exact line and column, and the result updates as you type.
        </p>
      }
      privacy={
        <p>
          Formatting and validation run in JavaScript on your device. Your JSON
          is not uploaded, logged or stored by this site. Avoid pasting
          production secrets into any web page you do not control.
        </p>
      }
      docs={
        <>
          <h2>How to use the JSON formatter</h2>
          <ol>
            <li>
              Paste or type JSON into the input box, or press{" "}
              <strong>Example</strong>.
            </li>
            <li>
              Choose <strong>Pretty</strong> for indented output (2 spaces, 4
              spaces or tabs) or <strong>Minified</strong> to remove all
              insignificant whitespace.
            </li>
            <li>
              Turn on <strong>Sort keys A–Z</strong> to order object keys
              alphabetically at every level. Array order is never changed.
            </li>
            <li>
              Press <strong>Copy</strong> to copy the result.
            </li>
          </ol>

          <h2>What the validator checks</h2>
          <p>
            Input is validated against strict JSON as defined in RFC 8259 and
            ECMA-404. That means the following JavaScript-style conveniences are
            reported as errors:
          </p>
          <ul>
            <li>
              Trailing commas, such as <code>{`{"a": 1,}`}</code>
            </li>
            <li>
              Single-quoted strings or keys, such as <code>{`{'a': 1}`}</code>
            </li>
            <li>
              Unquoted keys, such as <code>{`{a: 1}`}</code>
            </li>
            <li>
              Comments (<code>{"// ..."}</code> or <code>{"/* ... */"}</code>)
            </li>
            <li>
              <code>undefined</code>, <code>NaN</code>, <code>Infinity</code>,
              leading zeros like <code>012</code> and hexadecimal numbers
            </li>
            <li>
              Raw line breaks or tabs inside strings (they must be escaped as{" "}
              <code>\n</code> and <code>\t</code>)
            </li>
          </ul>
          <p>
            For a longer explanation of each mistake and how to fix it, read{" "}
            <Link href="/guides/common-json-errors/">
              Common JSON syntax errors and how to fix them
            </Link>
            .
          </p>

          <h2>Repairing almost-JSON</h2>
          <p>
            When the input is not valid JSON, press{" "}
            <strong>Try to repair</strong>. The repair runs on your device and
            the result replaces the input so you can review it;{" "}
            <strong>Undo</strong> restores what you pasted. It handles two
            common sources of almost-JSON:
          </p>
          <h3>Dart and Flutter log output</h3>
          <p>
            Printing a <code>Map</code> in Dart or Flutter (<code>print</code>,{" "}
            <code>debugPrint</code>, or an HTTP logging interceptor) produces
            text that looks like JSON but has no quotes at all (see{" "}
            <Link href="/guides/print-dart-map-as-json/">
              how to print a Dart Map as real JSON
            </Link>
            ). The repair adds the quotes and keeps nested maps and lists:
          </p>
          <pre tabIndex={0}>
            <code>{`{userId: 1024, name: Ada Lovelace, roles: [admin, editor], verified: true, lastLogin: null}

→ {
  "userId": 1024,
  "name": "Ada Lovelace",
  "roles": ["admin", "editor"],
  "verified": true,
  "lastLogin": null
}`}</code>
          </pre>
          <ul>
            <li>
              Labels in front of the value, such as <code>Body:</code> or{" "}
              <code>Headers:</code>, are removed. If a log contains several
              values, they are returned as an array in their original order.
            </li>
            <li>
              Dart&apos;s output does not say whether a value was text or a
              number, so <code>1024</code>, <code>true</code> and{" "}
              <code>null</code> become those JSON types and everything else
              becomes a string. Check IDs, phone numbers and similar values.
              Numbers with leading zeros such as <code>007</code> stay strings.
            </li>
            <li>
              A comma inside a value is kept unless it is followed by something
              that looks like the next <code>key: </code>, so{" "}
              <code>{`{name: Doe, John, city: Phnom Penh}`}</code> becomes{" "}
              <code>{`{"name": "Doe, John", "city": "Phnom Penh"}`}</code>.
            </li>
          </ul>
          <p>
            If the JSON is valid but your Flutter code throws errors such as{" "}
            <code>
              &apos;List&lt;dynamic&gt;&apos; is not a subtype of type
              &apos;List&lt;String&gt;&apos;
            </code>
            , see{" "}
            <Link href="/guides/flutter-json-type-errors/">
              Flutter JSON type errors
            </Link>
            .
          </p>
          <h3>JavaScript and Python syntax</h3>
          <p>
            Single quotes, unquoted keys, trailing commas, comments,{" "}
            <code>undefined</code> and Python&apos;s <code>True</code>,{" "}
            <code>False</code> and <code>None</code> are fixed using the
            open-source{" "}
            <a href="https://github.com/josdejong/jsonrepair">jsonrepair</a>{" "}
            library (ISC licence), which also runs locally:
          </p>
          <pre tabIndex={0}>
            <code>{`{name: 'Ada', tags: ['a', 'b',], // comment
 active: True}

→ {"name": "Ada", "tags": ["a", "b"], "active": true}`}</code>
          </pre>
          <p>
            Repair is a best guess. It may close unterminated brackets or fill a
            missing value with <code>null</code>, and it lists what it changed.
            No AI service is involved and nothing is uploaded — useful when the
            text contains session IDs, signatures or cookies, as HTTP logs often
            do.
          </p>

          <h2>Formatting JSON in Flutter and Dart</h2>
          <p>
            Three situations come up often when debugging API calls in a Flutter
            app.
          </p>
          <h3>You printed a Map and got text without quotes</h3>
          <p>
            <code>print(map)</code> calls <code>Map.toString()</code>, which is
            not JSON. Paste that output here and press{" "}
            <strong>Try to repair</strong>, or encode the map before printing
            it:
          </p>
          <pre tabIndex={0}>
            <code>{`import 'dart:convert';

final user = {'id': 1024, 'name': 'Ada', 'roles': ['admin', 'editor']};

print(user);
// {id: 1024, name: Ada, roles: [admin, editor]}   <- not JSON

print(jsonEncode(user));
// {"id":1024,"name":"Ada","roles":["admin","editor"]}

print(const JsonEncoder.withIndent('  ').convert(user));
// pretty-printed with 2-space indentation`}</code>
          </pre>
          <h3>jsonDecode throws a FormatException</h3>
          <p>
            Dart&apos;s message gives a position but not the cause. Paste the
            response body here to see the error with its line and column and the
            surrounding text:
          </p>
          <pre tabIndex={0}>
            <code>{`jsonDecode("{'id': 1024}");
// FormatException: Unexpected character (at character 2)

jsonDecode('{"id": 1024,\\n "name": "Ada",\\n}');
// FormatException: Unexpected character (at line 3, character 1)`}</code>
          </pre>
          <p>
            The first is single quotes, which JSON does not allow; the second is
            a trailing comma. Both are common when a backend or a test fixture
            builds JSON by hand. Dart counts characters from 1, while{" "}
            <code>FormatException.offset</code> counts from 0.
          </p>
          <h3>The JSON is valid and you need a model class</h3>
          <p>
            Once the response formats cleanly, paste it into{" "}
            <Link href="/tools/json-to-dart/">JSON to Dart</Link> to generate a
            null-safe model with <code>fromJson</code> and <code>toJson</code>.
            For runtime errors after decoding, see{" "}
            <Link href="/guides/flutter-json-type-errors/">
              Flutter JSON type errors
            </Link>
            .
          </p>

          <h2>Large numbers and precision</h2>
          <p>
            JSON itself allows integers of any size, but JavaScript stores
            numbers as 64-bit floating point values. Integers larger than
            9,007,199,254,740,991 (<code>Number.MAX_SAFE_INTEGER</code>) are
            rounded when parsed. For example, <code>12345678901234567890</code>{" "}
            becomes <code>12345678901234567000</code>. The formatter detects
            these values and warns you, because reformatting would silently
            change them. APIs that use 64-bit IDs usually also send them as
            strings for this reason.
          </p>

          <h2>Other behaviour to know about</h2>
          <ul>
            <li>
              <strong>Duplicate keys:</strong> JSON does not forbid them, but
              when an object repeats a key only the last value is kept, as in{" "}
              <code>JSON.parse</code>.
            </li>
            <li>
              <strong>Unicode:</strong> characters are preserved as-is. Escapes
              like <code>{"\\u00e9"}</code> in the input are output as the
              character they represent (<code>é</code>).
            </li>
            <li>
              <strong>Large files:</strong> everything runs on your device, so
              speed depends on your hardware. Inputs above 5 MB trigger a
              warning; multi-hundred-megabyte files are better handled by
              command-line tools such as <code>jq</code>.
            </li>
          </ul>

          <h2>Formatting JSON from the command line</h2>
          <pre tabIndex={0}>
            <code>{`# jq (pretty-print, sort keys)
jq --sort-keys . data.json

# Python standard library
python3 -m json.tool --indent 2 data.json

# Node.js
node -e 'console.log(JSON.stringify(JSON.parse(require("fs").readFileSync(0, "utf8")), null, 2))' < data.json`}</code>
          </pre>
          <p>
            Need to see what changed between two versions of a document? Use the{" "}
            <Link href="/tools/json-diff/">JSON Diff</Link> tool.
          </p>
        </>
      }
    >
      <Suspense fallback={<JsonFormatter />}>
        <JsonFormatterWithExample />
      </Suspense>
    </ToolPage>
  );
}
