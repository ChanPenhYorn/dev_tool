import Link from "next/link";
import { GuideFaq } from "@/components/GuideFaq";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "validate-json-schema-ajv";
const guide = getGuide(SLUG);

export const metadata = pageMetadata({
  title: guide.title,
  description: guide.description,
  path: `/guides/${SLUG}/`,
});

export default function Page() {
  return (
    <GuideLayout slug={SLUG}>
      <h2>Short answer: the five lines that work</h2>
      <p>
        <code>JSON.parse</code> tells you whether text is JSON. It does not tell
        you whether the JSON has the fields your code expects. A JSON Schema
        describes that shape, and <strong>Ajv</strong> is a JavaScript library
        that checks data against one. This is the whole setup:
      </p>
      <pre tabIndex={0}>
        <code>{`import Ajv2020 from "ajv/dist/2020.js";   // draft 2020-12; "ajv" is draft-07
import addFormats from "ajv-formats";           // adds the "format" checks

const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);          // compile once, at startup

if (!validate(data)) {
  console.log(validate.errors);                // why it failed
}`}</code>
      </pre>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Problem</th>
            <th>Fix</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>
                no schema with key or ref &quot;…/draft/2020-12/schema&quot;
              </code>
            </td>
            <td>
              Import <code>ajv/dist/2020.js</code>, not <code>ajv</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>unknown format &quot;email&quot; ignored in schema</code>
            </td>
            <td>
              Call <code>addFormats(ajv)</code> before <code>compile</code>
            </td>
          </tr>
          <tr>
            <td>Only one error reported</td>
            <td>
              <code>
                new Ajv2020({"{"} allErrors: true {"}"})
              </code>
            </td>
          </tr>
          <tr>
            <td>
              <code>use allowUnionTypes to allow union type keyword</code>
            </td>
            <td>
              <code>allowUnionTypes: true</code>, or use one type in the schema
            </td>
          </tr>
          <tr>
            <td>Slow validation in a request handler</td>
            <td>
              Call <code>compile</code> once at startup, not per request
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Every snippet, output and error message below was run on Node.js 24.21.0
        with <code>ajv</code> 8.20.0, <code>ajv-formats</code> 3.0.1 and{" "}
        <code>express</code> 5.3.0. The example schemas were made by the{" "}
        <Link href="/tools/json-to-json-schema/">JSON to JSON Schema</Link>{" "}
        generator from sample JSON, so you can make your own the same way and
        follow along. If your JSON does not parse at all, fix that first; the{" "}
        <Link href="/guides/format-validate-json/">
          format and validate JSON
        </Link>{" "}
        guide covers syntax checks.
      </p>

      <h2>The example schema</h2>
      <p>This sample is two users from an API response:</p>
      <pre tabIndex={0}>
        <code>{`[
  {
    "id": 1024,
    "email": "ada@example.com",
    "name": "Ada Lovelace",
    "nickname": null,
    "createdAt": "2026-11-04T09:30:00Z",
    "roles": ["admin", "editor"]
  },
  {
    "id": 1025,
    "email": "grace@example.com",
    "name": "Grace Hopper",
    "nickname": "Amazing Grace",
    "createdAt": "2026-11-03T14:05:00Z",
    "roles": [],
    "team": "compilers"
  }
]`}</code>
      </pre>
      <p>
        Pasted into the{" "}
        <Link href="/tools/json-to-json-schema/">schema generator</Link> with
        the default draft 2020-12 and <em>Detect string formats</em> turned on,
        it gives this schema, saved as <code>users.schema.json</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": { "type": "integer" },
      "email": { "type": "string", "format": "email" },
      "name": { "type": "string" },
      "nickname": { "type": ["string", "null"] },
      "createdAt": { "type": "string", "format": "date-time" },
      "roles": { "type": "array", "items": { "type": "string" } },
      "team": { "type": "string" }
    },
    "required": ["id", "email", "name", "nickname", "createdAt", "roles"]
  }
}`}</code>
      </pre>
      <p>
        The generator writes one keyword per line; it is condensed here to save
        space. Three things in it matter for Ajv:
      </p>
      <ul>
        <li>
          <code>required</code> lists the keys found in <em>every</em> sample.{" "}
          <code>team</code> appears in only one, so it is optional.
        </li>
        <li>
          <code>nickname</code> was <code>null</code> in one sample and a string
          in the other, so its type is the union{" "}
          <code>[&quot;string&quot;, &quot;null&quot;]</code>.
        </li>
        <li>
          <code>format</code> is only a name. Ajv needs the{" "}
          <code>ajv-formats</code> plugin to check it.
        </li>
      </ul>

      <h2>Install</h2>
      <pre tabIndex={0}>
        <code>{`npm install ajv ajv-formats`}</code>
      </pre>
      <p>
        That installed <code>ajv@8.20.0</code> and{" "}
        <code>ajv-formats@3.0.1</code>. Both are MIT licensed.
      </p>

      <h2>Draft 2020-12 or draft-07: pick the right class</h2>
      <p>
        The default export of <code>ajv</code> supports draft-07 (Ajv&apos;s
        docs label draft-07 as the default). A draft 2020-12 schema needs the
        class from <code>ajv/dist/2020</code>. If you use the wrong one, Ajv
        cannot find the meta-schema named in <code>$schema</code> and{" "}
        <code>compile</code> throws:
      </p>
      <pre tabIndex={0}>
        <code>{`import Ajv from "ajv";
import { readFileSync } from "node:fs";

const schema = JSON.parse(readFileSync("users.schema.json", "utf8"));
const ajv = new Ajv();
ajv.compile(schema);
// Error: no schema with key or ref "https://json-schema.org/draft/2020-12/schema"`}</code>
      </pre>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>
              Schema&apos;s <code>$schema</code>
            </th>
            <th>ES module import</th>
            <th>CommonJS</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>https://json-schema.org/draft/2020-12/schema</code>
            </td>
            <td>
              <code>import Ajv2020 from &quot;ajv/dist/2020.js&quot;</code>
            </td>
            <td>
              <code>require(&quot;ajv/dist/2020&quot;)</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>http://json-schema.org/draft-07/schema#</code>
            </td>
            <td>
              <code>import Ajv from &quot;ajv&quot;</code>
            </td>
            <td>
              <code>require(&quot;ajv&quot;)</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Ajv&apos;s docs write the import as <code>ajv/dist/2020</code>. In a
        plain Node.js ES module (<code>.mjs</code>) that path fails with{" "}
        <code>ERR_MODULE_NOT_FOUND</code>, because <code>ajv</code> 8.20.0 has
        no <code>exports</code> map and Node does not add the extension; write{" "}
        <code>ajv/dist/2020.js</code> there. CommonJS <code>require</code> works
        without it. The docs also warn that draft 2020-12 is not backwards
        compatible, so you cannot mix 2020-12 and older schemas in one Ajv
        instance.
      </p>
      <p>
        If your project already uses draft-07, choose <em>Draft-07</em> in the{" "}
        <Link href="/tools/json-to-json-schema/">generator</Link>. For this
        sample the only change is the <code>$schema</code> line, and the default{" "}
        <code>Ajv</code> class with <code>ajv-formats</code> accepts the sample
        data. The generator leaves out{" "}
        <code>&quot;format&quot;: &quot;uuid&quot;</code> for draft-07, because
        that format was added in draft 2019-09.
      </p>

      <h2>Compile once, validate many times</h2>
      <pre tabIndex={0}>
        <code>{`import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { readFileSync } from "node:fs";

const schema = JSON.parse(readFileSync("users.schema.json", "utf8"));

const ajv = new Ajv2020();
addFormats(ajv);
const validate = ajv.compile(schema); // compile once, at startup

const sample = JSON.parse(readFileSync("sample.json", "utf8"));
console.log(validate(sample));  // true
console.log(validate.errors);   // null`}</code>
      </pre>
      <p>
        <code>compile</code> turns the schema into a JavaScript function.
        Ajv&apos;s{" "}
        <a
          href="https://ajv.js.org/guide/getting-started.html"
          rel="noopener noreferrer"
        >
          getting-started guide
        </a>{" "}
        says compilation is &quot;relatively slow, so you need to make sure that
        you compile schemas only once and re-use compiled validation
        functions&quot;. Ajv caches compiled functions with the schema object as
        the key, so a schema object you parse again on every request is compiled
        again on every request. Create the Ajv instance and the{" "}
        <code>validate</code> function at module level, not inside a request
        handler.
      </p>

      <h2>Read validate.errors</h2>
      <p>
        <code>validate(data)</code> returns <code>true</code> or{" "}
        <code>false</code>. On failure the details are in{" "}
        <code>validate.errors</code>, which is overwritten by the next call.
        This user has five problems:
      </p>
      <pre tabIndex={0}>
        <code>{`const bad = [
  {
    id: "1026",
    email: "not-an-email",
    name: "Alan Turing",
    createdAt: "2026-11-04",
    roles: ["admin", 7],
  },
];
console.log(validate(bad)); // false
console.log(validate.errors);`}</code>
      </pre>
      <p>By default Ajv stops at the first error:</p>
      <pre tabIndex={0}>
        <code>{`[
  {
    instancePath: '/0',
    schemaPath: '#/items/required',
    keyword: 'required',
    params: { missingProperty: 'nickname' },
    message: "must have required property 'nickname'"
  }
]`}</code>
      </pre>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Field</th>
            <th>What it tells you</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>instancePath</code>
            </td>
            <td>
              Where in the data, as a JSON Pointer. <code>&apos;/0&apos;</code>{" "}
              is the first array item; <code>&apos;&apos;</code> is the root.
            </td>
          </tr>
          <tr>
            <td>
              <code>keyword</code>
            </td>
            <td>
              The schema keyword that failed: <code>required</code>,{" "}
              <code>type</code>, <code>format</code> and so on.
            </td>
          </tr>
          <tr>
            <td>
              <code>params</code>
            </td>
            <td>
              Details for that keyword, such as <code>missingProperty</code> or
              the expected <code>type</code>. Use these in code, not the message
              text.
            </td>
          </tr>
          <tr>
            <td>
              <code>message</code>
            </td>
            <td>A short English message for logs and API responses.</td>
          </tr>
          <tr>
            <td>
              <code>schemaPath</code>
            </td>
            <td>Where in the schema the failing keyword is.</td>
          </tr>
        </tbody>
      </table>
      <p>
        Note what failed: <code>nickname</code> is required because it was in
        every sample, even though one sample had <code>null</code>. The key must
        be present; <code>null</code> is allowed as its value. If an API leaves
        the key out instead of sending <code>null</code>, include a sample like
        that before generating the schema, or remove the key from{" "}
        <code>required</code>.
      </p>

      <h2>allErrors: report every problem</h2>
      <p>
        Pass <code>allErrors: true</code> to collect all errors, which is what
        you want for a form or an API error response:
      </p>
      <pre tabIndex={0}>
        <code>{`const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);

if (!validate(bad)) {
  for (const e of validate.errors) {
    console.log(\`\${e.instancePath || "(root)"} \${e.message}\`);
  }
}
console.log(ajv.errorsText(validate.errors));`}</code>
      </pre>
      <pre tabIndex={0}>
        <code>{`/0 must have required property 'nickname'
/0/id must be integer
/0/email must match format "email"
/0/createdAt must match format "date-time"
/0/roles/1 must be string
data/0 must have required property 'nickname', data/0/id must be integer, data/0/email must match format "email", data/0/createdAt must match format "date-time", data/0/roles/1 must be string`}</code>
      </pre>
      <p>
        <code>&quot;1026&quot;</code> fails <code>integer</code> because Ajv
        does not convert types unless you ask it to. <code>2026-11-04</code>{" "}
        fails <code>date-time</code> because it has no time. The optional{" "}
        <code>team</code> key is missing and causes no error.
      </p>
      <p>
        There is a cost. Ajv&apos;s{" "}
        <a href="https://ajv.js.org/security.html" rel="noopener noreferrer">
          security docs
        </a>{" "}
        have a warning headed &quot;Do NOT use allErrors in production&quot;:
        their advice against slow validation of untrusted data only works when{" "}
        <code>allErrors</code> is off, because with it on, validation continues
        after the first error. Weigh friendlier error lists against that for
        public endpoints.
      </p>

      <h2>Formats need ajv-formats</h2>
      <p>
        Without the plugin, a schema with <code>format</code> does not compile
        in Ajv&apos;s default strict mode:
      </p>
      <pre tabIndex={0}>
        <code>{`const ajv = new Ajv2020();
ajv.compile(schema);
// Error: unknown format "email" ignored in schema at path "#/items/properties/email"`}</code>
      </pre>
      <p>
        Call <code>addFormats(ajv)</code> before <code>compile</code>, as in the
        examples above. The{" "}
        <Link href="/tools/json-to-json-schema/">generator</Link> only adds{" "}
        <code>format</code> when you turn on <em>Detect string formats</em> and
        every string at that place matches; it can add <code>date-time</code>,{" "}
        <code>date</code>, <code>uuid</code>, <code>email</code> and{" "}
        <code>uri</code>, which are all formats <code>ajv-formats</code> checks.
      </p>

      <h2>Strict mode and union types</h2>
      <p>
        Ajv&apos;s strict mode is on by default. One of its rules,{" "}
        <code>strictTypes</code>, objects to a <code>type</code> array with more
        than one non-null type. A type plus <code>null</code>, like{" "}
        <code>nickname</code> above, is allowed, so the users schema compiles
        without warnings. The generator makes a real union when samples
        disagree, for example a postcode sent as a string in one order and a
        number in another:
      </p>
      <pre tabIndex={0}>
        <code>{`[
  { "orderId": 501, "postcode": "12000", "note": null },
  { "orderId": 502, "postcode": 12000, "note": "Leave at the door" }
]`}</code>
      </pre>
      <p>
        The generated schema has{" "}
        <code>
          &quot;postcode&quot;: {"{"} &quot;type&quot;: [&quot;string&quot;,
          &quot;integer&quot;] {"}"}
        </code>
        . With default options, <code>compile</code> succeeds and prints this
        warning to stderr:
      </p>
      <pre tabIndex={0}>
        <code>{`strict mode: use allowUnionTypes to allow union type keyword at "#/items/properties/postcode" (strictTypes)`}</code>
      </pre>
      <p>
        The default for <code>strictTypes</code> is to log. With{" "}
        <code>{"new Ajv2020({ strict: true })"}</code> the same text is thrown
        as an error instead:
      </p>
      <pre tabIndex={0}>
        <code>{`Error: strict mode: use allowUnionTypes to allow union type keyword at "#/items/properties/postcode" (strictTypes)`}</code>
      </pre>
      <p>
        If the union is what you mean, allow it. The option only silences the
        check: with or without it, the compiled function accepted{" "}
        <code>12000</code> and <code>&quot;12000&quot;</code> and rejected{" "}
        <code>true</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`const ajv = new Ajv2020({ strict: true, allowUnionTypes: true });
const validate = ajv.compile(schema);
console.log(validate([{ orderId: 503, postcode: 12000, note: null }])); // true`}</code>
      </pre>
      <p>
        Often the better fix is the data: a postcode should probably always be a
        string. Change the schema to{" "}
        <code>&quot;type&quot;: &quot;string&quot;</code> and the warning goes
        away.
      </p>

      <h2>Extra keys and additionalProperties</h2>
      <p>
        A generated schema accepts keys it has never seen, because JSON Schema
        allows extra properties unless the schema says otherwise. A user with an
        extra <code>isAdmin: true</code> passes the schema above. Turn on{" "}
        <em>No extra keys (additionalProperties: false)</em> in the generator
        and the same data fails:
      </p>
      <pre tabIndex={0}>
        <code>{`[
  {
    instancePath: '/0',
    schemaPath: '#/items/additionalProperties',
    keyword: 'additionalProperties',
    params: { additionalProperty: 'isAdmin' },
    message: 'must NOT have additional properties'
  }
]`}</code>
      </pre>

      <h2>Validate a request body in Express</h2>
      <p>
        The generated schema describes an array of users, so its{" "}
        <code>items</code> is the schema for one user. This server compiles it
        once and returns a 400 with every error. It uses <code>allErrors</code>{" "}
        for a complete error list; see the warning above before doing the same
        on a public endpoint:
      </p>
      <pre tabIndex={0}>
        <code>{`import express from "express";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { readFileSync } from "node:fs";

const usersSchema = JSON.parse(readFileSync("users.schema.json", "utf8"));

const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);
// The generated schema describes an array of users; "items" is one user.
const validateUser = ajv.compile(usersSchema.items);

const app = express();
app.use(express.json());

app.post("/users", (req, res) => {
  if (!validateUser(req.body)) {
    return res.status(400).json({
      error: "Invalid request body",
      details: validateUser.errors.map((e) => ({
        path: e.instancePath,
        message: e.message,
      })),
    });
  }
  res.status(201).json({ ok: true });
});

app.listen(3000);`}</code>
      </pre>
      <p>A request with a bad body (response headers left out):</p>
      <pre tabIndex={0}>
        <code>{`curl -i -X POST localhost:3000/users -H 'Content-Type: application/json' \\
  -d '{"id":"1026","email":"alan@example","name":"Alan Turing","roles":[]}'

HTTP/1.1 400 Bad Request
{"error":"Invalid request body","details":[{"path":"","message":"must have required property 'nickname'"},{"path":"","message":"must have required property 'createdAt'"},{"path":"/id","message":"must be integer"},{"path":"/email","message":"must match format \\"email\\""}]}`}</code>
      </pre>
      <p>
        A complete, valid user gets <code>HTTP/1.1 201 Created</code>. Read the{" "}
        <code>errors</code> right after the call: the next request to the same
        function replaces them. Returning Ajv&apos;s messages tells clients
        exactly what to fix; if your schema is private, map them to your own
        messages first.
      </p>

      <h2>Ajv in the browser and Content-Security-Policy</h2>
      <p>
        Ajv compiles a schema by generating JavaScript source and running it
        with the <code>Function</code> constructor (in{" "}
        <code>lib/compile/index.ts</code>:{" "}
        <code>
          new Function(`${"{"}N.self{"}"}`, `${"{"}N.scope{"}"}`, sourceCode)
        </code>
        ). That is a form of <code>eval</code>, and Ajv&apos;s{" "}
        <a
          href="https://ajv.js.org/security.html#content-security-policy"
          rel="noopener noreferrer"
        >
          security docs
        </a>{" "}
        say so directly:
      </p>
      <blockquote>
        <p>
          When using Ajv in a browser page with enabled Content Security Policy
          (CSP), <code>script-src</code> directive must include{" "}
          <code>&apos;unsafe-eval&apos;</code>.
        </p>
      </blockquote>
      <p>
        The same page says <code>unsafe-eval</code> is not recommended in a
        secure CSP, because it can open the page to cross-site scripting. So if
        your site has a CSP without <code>&apos;unsafe-eval&apos;</code>, Ajv
        cannot compile schemas in that page. The browser case was not tested for
        this guide, but you can see the same kind of failure in Node.js, which
        can switch off code generation from strings. The{" "}
        <code>validate-users.mjs</code> script from the &quot;Compile once&quot;
        section then fails:
      </p>
      <pre tabIndex={0}>
        <code>{`node --disallow-code-generation-from-strings validate-users.mjs
# Ajv first logs "Error compiling schema, function code: ..." with the
# generated source, then throws:
EvalError: Code generation from strings disallowed for this context`}</code>
      </pre>
      <p>
        Ajv&apos;s answer is{" "}
        <a href="https://ajv.js.org/standalone.html" rel="noopener noreferrer">
          standalone validation code
        </a>
        : compile the schema at build time and ship the generated function, so
        the page never needs the <code>Function</code> constructor. A build
        script for the users schema:
      </p>
      <pre tabIndex={0}>
        <code>{`import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import standaloneCode from "ajv/dist/standalone/index.js";
import { readFileSync, writeFileSync } from "node:fs";

const schema = JSON.parse(readFileSync("users.schema.json", "utf8"));
const ajv = new Ajv2020({ code: { source: true } });
addFormats(ajv);
const validate = ajv.compile(schema);
writeFileSync("validate-users.generated.cjs", standaloneCode(ajv, validate));`}</code>
      </pre>
      <p>
        The generated CommonJS file still loads{" "}
        <code>require(&quot;ajv-formats/dist/formats&quot;)</code> for the
        format checks, but not Ajv itself. Imported into an ES module and run
        with <code>--disallow-code-generation-from-strings</code>, it returned{" "}
        <code>true</code> for the sample and <code>false</code> with{" "}
        <code>must match format &quot;email&quot;</code> for a bad email. Ajv
        also has a <code>code.esm</code> option for ES module output, but with
        this formats schema the generated file still contained that{" "}
        <code>require</code> call, and importing it failed with{" "}
        <code>
          ReferenceError: require is not defined in ES module scope, you can use
          import instead
        </code>
        . For a browser you would pass the generated file through your bundler;
        that step was not tested here.
      </p>
      <p>
        On the server none of this applies: Node.js allows the{" "}
        <code>Function</code> constructor by default, and Ajv&apos;s docs say
        its validation model &quot;is optimized for server side execution&quot;.
      </p>

      <h2>Quick reference</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Problem</th>
            <th>Fix</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>no schema with key or ref</code>{" "}
              &quot;…/draft/2020-12/schema&quot;
            </td>
            <td>
              Use <code>Ajv2020</code> from <code>ajv/dist/2020.js</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>unknown format &quot;email&quot; ignored in schema</code>
            </td>
            <td>
              <code>addFormats(ajv)</code> from <code>ajv-formats</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>use allowUnionTypes to allow union type keyword</code>
            </td>
            <td>
              <code>allowUnionTypes: true</code>, or one type in the schema
            </td>
          </tr>
          <tr>
            <td>Only one error reported</td>
            <td>
              <code>allErrors: true</code>
            </td>
          </tr>
          <tr>
            <td>Slow validation in a request handler</td>
            <td>
              Call <code>compile</code> once at startup
            </td>
          </tr>
          <tr>
            <td>Page CSP blocks Ajv</td>
            <td>Standalone code generated at build time</td>
          </tr>
        </tbody>
      </table>
      <p>
        To get a starting schema, paste a few real responses into the{" "}
        <Link href="/tools/json-to-json-schema/">JSON to JSON Schema</Link>{" "}
        generator, then tighten it by hand: required keys, formats and{" "}
        <code>additionalProperties</code>. To tidy or check the sample JSON
        first, use the <Link href="/tools/json-formatter/">JSON formatter</Link>
        .
      </p>
      <GuideFaq slug={SLUG} />
    </GuideLayout>
  );
}
