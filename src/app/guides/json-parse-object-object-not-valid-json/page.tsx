import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "json-parse-object-object-not-valid-json";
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
        This error almost never means the server sent broken JSON. It means{" "}
        <code>JSON.parse</code> was given something that is{" "}
        <strong>not a string</strong>, usually an object that was already
        parsed. <code>JSON.parse</code> converts its argument to a string first,
        and every plain object turns into the text <code>[object Object]</code>.
        That text is not JSON, so parsing fails at the <code>o</code>.
      </p>
      <p>
        Every message and example below was run on Chrome 151, Node.js 24.21.0
        and 18.20.8, and JavaScriptCore (the engine in Safari) on macOS 27.2,
        with axios 1.21.1 and Express 5.3.0.
      </p>

      <h2>The same mistake, three messages</h2>
      <pre tabIndex={0}>
        <code>{`JSON.parse({ id: 1 });`}</code>
      </pre>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Runtime</th>
            <th>Message</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Chrome 151, Node.js 24</td>
            <td>
              <code>
                SyntaxError: &quot;[object Object]&quot; is not valid JSON
              </code>
            </td>
          </tr>
          <tr>
            <td>Node.js 18 (and older Chrome)</td>
            <td>
              <code>SyntaxError: Unexpected token o in JSON at position 1</code>
            </td>
          </tr>
          <tr>
            <td>Safari (JavaScriptCore)</td>
            <td>
              <code>
                SyntaxError: JSON Parse error: Unexpected identifier
                &quot;object&quot;
              </code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Position 1 is the <code>o</code> in <code>[object Object]</code>: the{" "}
        <code>[</code> at position 0 is a valid start of a JSON array, and the
        next character is not. Firefox reports the same failure as an
        &quot;unexpected character&quot; with a line and column; it was not
        tested here.
      </p>
      <p>The related messages come from the same kind of mistake:</p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Argument</th>
            <th>Chrome 151 / Node 24</th>
            <th>Node 18</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>undefined</code>
            </td>
            <td>
              <code>&quot;undefined&quot; is not valid JSON</code>
            </td>
            <td>
              <code>Unexpected token u in JSON at position 0</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>&quot;&quot;</code> (empty string)
            </td>
            <td>
              <code>Unexpected end of JSON input</code>
            </td>
            <td>
              <code>Unexpected end of JSON input</code>
            </td>
          </tr>
          <tr>
            <td>
              a <code>Map</code> or a <code>Promise</code>
            </td>
            <td>
              <code>
                Unexpected token &apos;o&apos;, &quot;[object Map]&quot; is not
                valid JSON
              </code>{" "}
              (or <code>[object Promise]</code>)
            </td>
            <td>
              <code>Unexpected token o in JSON at position 1</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        <code>JSON.parse(null)</code> and <code>JSON.parse(42)</code> do{" "}
        <em>not</em> throw: they become the strings{" "}
        <code>&quot;null&quot;</code> and <code>&quot;42&quot;</code>, which are
        valid JSON. A missing value can therefore slip through as{" "}
        <code>null</code> instead of failing.
      </p>

      <h2>Cause 1: fetch, after res.json()</h2>
      <p>
        <code>res.json()</code> already parses the body. Parsing its result
        again fails:
      </p>
      <pre tabIndex={0}>
        <code>{`const res = await fetch('/api/user');
const data = await res.json();
JSON.parse(data);
// SyntaxError: "[object Object]" is not valid JSON`}</code>
      </pre>
      <p>
        Use <code>data</code> directly. If you need the raw text first, for
        logging or a better error message, read it once with{" "}
        <code>res.text()</code> and parse that:
      </p>
      <pre tabIndex={0}>
        <code>{`const res = await fetch('/api/user');
const text = await res.text();
const data = JSON.parse(text); // { id: 1, name: 'Ada' }`}</code>
      </pre>
      <p>
        You cannot call both: a second read of the same response throws{" "}
        <code>TypeError: Body is unusable: Body has already been read</code> in
        Node.js 24.
      </p>

      <h2>Cause 2: axios response.data</h2>
      <p>
        axios parses JSON responses for you, so <code>response.data</code> is
        already an object:
      </p>
      <pre tabIndex={0}>
        <code>{`const response = await axios.get('/api/user');
typeof response.data;      // 'object'
JSON.parse(response.data); // SyntaxError: "[object Object]" is not valid JSON`}</code>
      </pre>
      <p>
        Drop the <code>JSON.parse</code>. axios 1.21.1 also parsed a body that
        the server labelled <code>text/plain</code>, as long as the body was
        valid JSON, so checking the <code>Content-Type</code> header does not
        tell you whether <code>data</code> is a string. If you really want the
        raw text, ask for it:
      </p>
      <pre tabIndex={0}>
        <code>{`const response = await axios.get('/api/user', {
  responseType: 'text',
  transformResponse: (data) => data,
});
typeof response.data; // 'string'`}</code>
      </pre>

      <h2>Cause 3: Express req.body</h2>
      <p>
        With <code>express.json()</code> middleware, <code>req.body</code> is
        already an object when your route runs:
      </p>
      <pre tabIndex={0}>
        <code>{`app.use(express.json());

app.post('/echo', (req, res) => {
  typeof req.body;     // 'object'
  JSON.parse(req.body); // SyntaxError: "[object Object]" is not valid JSON
});`}</code>
      </pre>
      <p>
        Read the fields from <code>req.body</code> directly. If the request body
        itself is malformed, <code>express.json()</code> rejects it before your
        handler runs, so a <code>try</code>/<code>catch</code> around{" "}
        <code>JSON.parse</code> in the handler would never see that case anyway.
      </p>

      <h2>Cause 4: localStorage without JSON.stringify</h2>
      <p>
        <code>localStorage</code> stores strings only. Passing an object stores
        the text <code>[object Object]</code>, and the data is lost at that
        moment, not when you read it:
      </p>
      <pre tabIndex={0}>
        <code>{`localStorage.setItem('user', { id: 1 });
localStorage.getItem('user');             // '[object Object]'
JSON.parse(localStorage.getItem('user')); // SyntaxError`}</code>
      </pre>
      <p>Stringify on the way in and parse on the way out:</p>
      <pre tabIndex={0}>
        <code>{`localStorage.setItem('user', JSON.stringify({ id: 1 }));
JSON.parse(localStorage.getItem('user')); // { id: 1 }`}</code>
      </pre>
      <p>
        Fixing the write does not repair values already stored as{" "}
        <code>[object Object]</code>. Remove them or catch the error once and
        reset the key. A key that does not exist returns <code>null</code>, and{" "}
        <code>JSON.parse(null)</code> returns <code>null</code> without an
        error.
      </p>

      <h2>Cause 5: an object inside a template string</h2>
      <p>
        Building a string with <code>{"`${obj}`"}</code> or{" "}
        <code>&apos;&apos; + obj</code> has the same effect:
      </p>
      <pre tabIndex={0}>
        <code>{`const payload = \`\${{ id: 1 }}\`; // '[object Object]'
JSON.parse(payload);           // SyntaxError`}</code>
      </pre>
      <p>
        Use <code>JSON.stringify(obj)</code> to put an object into a string.
      </p>

      <h2>Find out what you actually have</h2>
      <p>Log the type and the value just before the parse:</p>
      <pre tabIndex={0}>
        <code>{`console.log(typeof value, value);`}</code>
      </pre>
      <ul>
        <li>
          <code>object</code>: it is already parsed. Remove{" "}
          <code>JSON.parse</code>.
        </li>
        <li>
          <code>string</code> starting with <code>[object</code>: something
          called <code>String()</code> on an object earlier. Fix that place,
          usually a missing <code>JSON.stringify</code>.
        </li>
        <li>
          <code>undefined</code>: the property or variable is not set. Check the
          name and whether the request finished.
        </li>
        <li>
          <code>string</code> starting with <code>&lt;</code>: the server
          returned HTML, often an error page. See{" "}
          <Link href="/guides/common-json-errors/">common JSON errors</Link>.
        </li>
      </ul>
      <p>
        If the value is a real JSON string and still fails, paste it into the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link>. It runs in
        your browser and shows the line and column of the first problem.
      </p>

      <h2>A parse helper for mixed inputs</h2>
      <p>
        When a value can arrive either as a JSON string or as an object, for
        example from a message queue or an older API client, parse only strings:
      </p>
      <pre tabIndex={0}>
        <code>{`function parseMaybe(value) {
  return typeof value === 'string' ? JSON.parse(value) : value;
}

parseMaybe('{"id":1}'); // { id: 1 }
parseMaybe({ id: 1 });   // { id: 1 }`}</code>
      </pre>
      <p>
        Prefer fixing the source, though: a function that sometimes gets a
        string and sometimes an object usually hides the real bug further up.
      </p>

      <h2>Related</h2>
      <ul>
        <li>
          <Link href="/guides/common-json-errors/">
            Common JSON errors and how to fix them
          </Link>{" "}
          covers errors in the JSON text itself: trailing commas, single quotes,
          comments and HTML responses.
        </li>
        <li>
          <Link href="/guides/how-to-debug-api-responses/">
            How to debug API responses
          </Link>{" "}
          walks through status codes, headers and bodies step by step.
        </li>
      </ul>
    </GuideLayout>
  );
}
