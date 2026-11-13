import Link from "next/link";
import { JsonSchema } from "@/components/tools/JsonSchema";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("json-to-json-schema");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("json-to-json-schema")}
      intro={
        <p>
          Paste sample JSON to get a JSON Schema that describes it: the type of
          every value, which keys are required, which can be <code>null</code>,
          and one merged schema for the items of each array. The output uses
          draft 2020-12 by default, or draft-07 for older validators. Then check
          another document against the generated schema, or against a schema you
          paste, and see each error with its path.
        </p>
      }
      privacy={
        <p>
          The JSON is read, the schema is generated and documents are validated
          in your browser. Nothing is uploaded, logged or stored by this site.
          Only the option settings are remembered on this device, never the
          JSON, the title, the document you validate or a schema you paste.
        </p>
      }
      docs={
        <>
          <h2>How to use it</h2>
          <ol>
            <li>
              Paste a JSON document, such as an API response. For a list
              endpoint, paste an array with several items: the more variety the
              sample has, the better the schema.
            </li>
            <li>
              Pick the draft your validator supports and the options you need.
              The schema updates as you type.
            </li>
            <li>
              Copy the schema, then review it. It describes the sample, not the
              API&apos;s contract, so tighten or loosen it where you know
              better.
            </li>
            <li>
              To check another response, paste it into{" "}
              <strong>Document to validate</strong>. Choose{" "}
              <strong>My schema</strong> to edit the generated schema or paste
              your own before validating.
            </li>
          </ol>

          <h2>How types are chosen</h2>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>JSON value</th>
                <th>Schema</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>&quot;text&quot;</code>
                </td>
                <td>
                  <code>{`{"type": "string"}`}</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>42</code>, <code>-7</code>
                </td>
                <td>
                  <code>{`{"type": "integer"}`}</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>4.5</code>, <code>1.0</code>, <code>1e3</code>
                </td>
                <td>
                  <code>{`{"type": "number"}`}</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>true</code> / <code>false</code>
                </td>
                <td>
                  <code>{`{"type": "boolean"}`}</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>null</code> only
                </td>
                <td>
                  <code>{`{"type": "null"}`}</code>
                </td>
              </tr>
              <tr>
                <td>An object</td>
                <td>
                  <code>&quot;type&quot;: &quot;object&quot;</code> with{" "}
                  <code>properties</code> and <code>required</code>
                </td>
              </tr>
              <tr>
                <td>An array</td>
                <td>
                  <code>&quot;type&quot;: &quot;array&quot;</code> with one{" "}
                  <code>items</code> schema built from all of its items
                </td>
              </tr>
              <tr>
                <td>
                  <code>[]</code>
                </td>
                <td>
                  <code>{`{"type": "array", "items": {}}`}</code>, which allows
                  any item
                </td>
              </tr>
            </tbody>
          </table>

          <h2>Inference rules</h2>
          <ul>
            <li>
              <strong>Numbers are read from the text.</strong> <code>1</code> is
              an <code>integer</code>; <code>1.0</code> and <code>1e3</code> are
              a <code>number</code>, even though JavaScript parses both to the
              same value as <code>1</code>. If one location holds both, the
              schema says <code>number</code>, which accepts integers too.
            </li>
            <li>
              <strong>Every array item is used.</strong> For an array of
              objects, the keys of all items are merged into one{" "}
              <code>properties</code> list, in the order they first appear.
            </li>
            <li>
              <strong>
                <code>required</code> lists the keys present in every sample
                object.
              </strong>{" "}
              A key that some items leave out is optional. A key that is present
              but <code>null</code> is still required, and its type includes{" "}
              <code>&quot;null&quot;</code>, for example{" "}
              <code>{`"type": ["string", "null"]`}</code>. Choose{" "}
              <strong>Required: None</strong> to leave <code>required</code>{" "}
              out.
            </li>
            <li>
              <strong>Mixed values get a list of types.</strong> If one location
              holds a string in one sample and an object in another, the schema
              says <code>{`"type": ["object", "string"]`}</code> and keeps the
              object&apos;s <code>properties</code> next to it. The object
              keywords only apply to objects, so strings still pass. The tool
              does not use <code>anyOf</code>.
            </li>
            <li>
              <strong>No extra keys</strong> adds{" "}
              <code>&quot;additionalProperties&quot;: false</code> to every
              object that has keys, so a key outside the sample is rejected.
              Objects that are always empty (<code>{`{}`}</code>) are left open,
              because an empty sample says nothing about which keys are allowed.
            </li>
            <li>
              <strong>Detect string formats</strong> is off by default. When it
              is on, <code>format</code> is added only if every string at that
              location matches the same strict pattern: <code>date-time</code>{" "}
              (RFC 3339 with <code>T</code> and an offset, such as{" "}
              <code>2026-11-04T09:30:00Z</code>), <code>date</code> (a real
              calendar date, <code>2024-02-29</code>), <code>uuid</code>,{" "}
              <code>email</code> (a domain with at least one dot) or{" "}
              <code>uri</code> (absolute <code>http</code> or <code>https</code>{" "}
              URLs only). Anything else, including{" "}
              <code>2026-11-04 09:30:00</code> with a space, gets no format.{" "}
              <code>uuid</code> is not emitted for draft-07, which does not
              define it.
            </li>
            <li>
              <strong>Include examples</strong> copies up to three distinct
              values per field into <code>examples</code>. Leave it off if the
              sample contains real customer data you do not want in a schema
              file.
            </li>
          </ul>

          <h2>Validating a document on this page</h2>
          <p>
            The validation panel uses{" "}
            <a href="https://github.com/cfworker/cfworker/tree/main/packages/json-schema">
              @cfworker/json-schema
            </a>{" "}
            4.1.4 (MIT). It reads the schema directly instead of compiling it to
            JavaScript code, so it runs under this site&apos;s strict Content
            Security Policy. It supports drafts 4, 7, 2019-09 and 2020-12; the
            draft is taken from the schema&apos;s <code>$schema</code>, and a
            schema without one is read as 2020-12 (draft-06 is read as
            draft-07). Every problem is listed, up to 100, with the path of the
            failing value (such as <code>$[0].tags[1]</code>), the keyword that
            failed and a short message. A rejected extra key is shown at the key
            itself; for <code>anyOf</code>, <code>oneOf</code> and{" "}
            <code>not</code> only the combined failure is shown.
          </p>
          <ul>
            <li>
              <strong>
                <code>format</code> is always checked
              </strong>{" "}
              for the formats the library knows, including{" "}
              <code>date-time</code>, <code>date</code>, <code>time</code>,{" "}
              <code>email</code>, <code>uri</code>, <code>uuid</code>,{" "}
              <code>ipv4</code>, <code>ipv6</code> and <code>hostname</code>.
              Draft 2020-12 treats <code>format</code> as an annotation by
              default, so a strict 2020-12 validator may accept a value this
              panel rejects. Unknown formats are ignored. The library&apos;s
              patterns are its own, so they can accept values the generator
              would not label (it allows a space in <code>date-time</code>, for
              example).
            </li>
            <li>
              <strong>
                <code>$ref</code> must point inside the schema.
              </strong>{" "}
              Remote schemas are never downloaded, so a <code>$ref</code> to
              another URL is reported as an error.
            </li>
            <li>
              The library documents a few unsupported parts of the official test
              suite, including <code>$dynamicRef</code>,{" "}
              <code>$vocabulary</code>, some <code>unevaluatedProperties</code>{" "}
              and <code>unevaluatedItems</code> edge cases, and
              internationalised email and host-name formats.
            </li>
            <li>
              Before validating, the schema gets a basic structure check (for
              example, <code>&quot;type&quot;: &quot;strin&quot;</code> or a{" "}
              <code>pattern</code> that is not a valid regular expression). It
              is not a full check against the draft&apos;s meta-schema.
            </li>
            <li>
              Validation runs on the page as you type. A very slow{" "}
              <code>pattern</code> in a schema you paste can freeze the tab, and
              extremely deep documents are reported as too deeply nested rather
              than validated.
            </li>
          </ul>

          <h2>Validating with the schema in Node.js</h2>
          <p>
            In Node.js, <a href="https://ajv.js.org/">Ajv</a> validates draft
            2020-12 schemas with its <code>ajv/dist/2020</code> build, and the{" "}
            <code>ajv-formats</code> package adds the <code>format</code>{" "}
            checks. Save the schema as <code>schema.json</code> and run:
          </p>
          <pre tabIndex={0}>
            <code>{`import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import schema from "./schema.json" with { type: "json" };

const ajv = new Ajv2020({ allowUnionTypes: true });
addFormats(ajv);
const validate = ajv.compile(schema);

const data = [{ id: 1, email: "not-an-email", v: [] }];
if (!validate(data)) console.log(validate.errors);`}</code>
          </pre>
          <p>
            Ajv&apos;s strict mode prints a warning for a list of types such as{" "}
            <code>{`["integer", "string"]`}</code> unless{" "}
            <code>allowUnionTypes</code> is set; a type plus{" "}
            <code>&quot;null&quot;</code> needs no option. For a draft-07
            schema, import <code>Ajv</code> from <code>ajv</code> instead. This
            snippet was run on Node.js 24.21 with Ajv 8.20.0 and ajv-formats
            3.0.1. To find what changed between two responses rather than
            whether one is valid, use{" "}
            <Link href="/tools/json-diff/">JSON Diff</Link>.
          </p>

          <h2>Limitations</h2>
          <ul>
            <li>
              The schema can only describe what the sample shows. A field that
              is never <code>null</code> or never missing in your sample becomes
              required and non-nullable, even if the API sometimes omits it.
            </li>
            <li>
              No value constraints are guessed: no <code>enum</code>,{" "}
              <code>minimum</code>, <code>maxLength</code>, <code>pattern</code>{" "}
              or <code>minItems</code>. Add them by hand where you know the
              rules.
            </li>
            <li>
              Arrays always get a single <code>items</code> schema. Tuples
              (fixed positions with different types) are not detected.
            </li>
            <li>
              Objects with the same structure in different places are written
              out in full each time; the tool does not create <code>$defs</code>{" "}
              or <code>$ref</code>.
            </li>
            <li>
              A key repeated inside one object keeps its last value, as{" "}
              <code>JSON.parse</code> does.
            </li>
          </ul>
          <p>
            Checked on 2026-11-04: schemas generated from 22 test documents
            (nested objects, arrays of objects with missing keys, nulls, mixed
            integers and decimals, empty arrays, top-level arrays and
            primitives, Unicode keys, 60 levels of nesting) with all 32
            combinations of the options compiled in Ajv 8.20.0 strict mode, each
            document validated against its own schema, and documents with a
            wrong type, a missing required key, an extra key or a broken format
            were rejected.
          </p>

          <h2>Pasting a Flutter log or invalid JSON</h2>
          <p>
            A map printed by Dart&apos;s <code>print</code>, such as{" "}
            <code>{`{id: 1, name: Ada}`}</code>, is not JSON. Use{" "}
            <strong>Try to repair</strong> to convert it first, then check the
            guessed types. The{" "}
            <Link href="/tools/json-formatter/">JSON Formatter</Link> shows the
            exact position of other errors, and{" "}
            <Link href="/guides/common-json-errors/">common JSON errors</Link>{" "}
            explains how to fix them. To get Dart classes from the same JSON
            instead, use <Link href="/tools/json-to-dart/">JSON to Dart</Link>.
          </p>
        </>
      }
    >
      <JsonSchema />
    </ToolPage>
  );
}
