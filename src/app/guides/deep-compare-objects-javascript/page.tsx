import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "deep-compare-objects-javascript";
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
        JavaScript has no built-in <code>deepEqual</code> operator, so comparing
        two objects or two parsed JSON responses takes a deliberate choice. This
        guide shows why the quick tricks fail, which built-in and library
        functions answer &quot;are these equal?&quot;, and a short function that
        answers the more useful question: &quot;what changed?&quot;
      </p>
      <p>
        Every output below was produced on Node.js 24.21.0, with Vitest 3.2.4
        and lodash 4.17.21 where they are used.
      </p>

      <h2>Why === and JSON.stringify do not work</h2>
      <p>
        <code>===</code> compares object identity, not content, so two separate
        objects are never equal. Comparing <code>JSON.stringify</code> output
        looks like a fix, but it depends on key order:
      </p>
      <pre tabIndex={0}>
        <code>{`const a = { id: 1, name: "Ada" };
const b = { name: "Ada", id: 1 };

a === b;                                   // false
JSON.stringify(a) === JSON.stringify(b);   // false: same data, different key order`}</code>
      </pre>
      <p>
        It also loses information. <code>undefined</code> properties disappear,{" "}
        <code>NaN</code> becomes <code>null</code> and dates become strings:
      </p>
      <pre tabIndex={0}>
        <code>{`JSON.stringify({ x: undefined, y: NaN, d: new Date(0) });
// '{"y":null,"d":"1970-01-01T00:00:00.000Z"}'`}</code>
      </pre>
      <p>
        So two different values can produce the same string, and two equal
        values can produce different strings.
      </p>

      <h2>Built-in deep equality in Node.js</h2>
      <p>
        Node ships a correct deep comparison in <code>node:util</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`import { isDeepStrictEqual } from "node:util";

isDeepStrictEqual({ id: 1, name: "Ada" }, { name: "Ada", id: 1 }); // true
isDeepStrictEqual({ n: 1 }, { n: "1" });                         // false
isDeepStrictEqual({ a: 1, b: undefined }, { a: 1 });             // false
isDeepStrictEqual([1, 2], [2, 1]);                               // false
isDeepStrictEqual({ v: NaN }, { v: NaN });                       // true`}</code>
      </pre>
      <p>
        Key order does not matter, types do, an explicit <code>undefined</code>{" "}
        property counts as a difference, and array order matters. That is
        usually what you want for JSON. Avoid the non-strict{" "}
        <code>assert.deepEqual</code>: it uses loose equality, so{" "}
        <code>{`{ n: 1 }`}</code> and <code>{`{ n: "1" }`}</code> pass.
      </p>
      <p>
        When you want to see the difference rather than a boolean,{" "}
        <code>assert.deepStrictEqual</code> throws with a readable diff:
      </p>
      <pre tabIndex={0}>
        <code>{`import assert from "node:assert";

assert.deepStrictEqual(
  { id: 1, user: { name: "Ada", roles: ["admin"] } },
  { id: 1, user: { name: "Ada", roles: ["viewer"] } },
);
// AssertionError: Expected values to be strictly deep-equal:
// + actual - expected
//
//   {
//     id: 1,
//     user: {
//       name: 'Ada',
//       roles: [
// +       'admin'
// -       'viewer'
//       ]
//     }
//   }`}</code>
      </pre>

      <h2>In the browser: lodash isEqual</h2>
      <p>
        Browsers have no equivalent of <code>isDeepStrictEqual</code>. The most
        common choice is <code>isEqual</code> from lodash (MIT licence), which
        gives the same answers for the cases above:
      </p>
      <pre tabIndex={0}>
        <code>{`import { isEqual } from "lodash";

isEqual({ id: 1, name: "Ada" }, { name: "Ada", id: 1 }); // true
isEqual({ n: 1 }, { n: "1" });                         // false
isEqual({ a: 1, b: undefined }, { a: 1 });             // false
isEqual([1, 2], [2, 1]);                               // false`}</code>
      </pre>

      <h2>In tests: toEqual vs toStrictEqual</h2>
      <p>
        Vitest and Jest print a structural diff when an object assertion fails.
        The two matchers differ in one way that often surprises people:
      </p>
      <pre tabIndex={0}>
        <code>{`expect({ a: 1, b: undefined }).toEqual({ a: 1 });       // passes
expect({ a: 1, b: undefined }).toStrictEqual({ a: 1 }); // fails

expect({ id: 1, plan: { seats: 5 } }).toEqual({ id: 1, plan: { seats: "5" } });
// - Expected
// + Received
// -     "seats": "5",
// +     "seats": 5,`}</code>
      </pre>
      <p>
        <code>toEqual</code> ignores properties whose value is{" "}
        <code>undefined</code>; <code>toStrictEqual</code> does not. Use{" "}
        <code>toStrictEqual</code> when a property being present matters, for
        example in an API contract test.
      </p>

      <h2>List the differences by path</h2>
      <p>
        Equality functions answer yes or no. To review a change, such as a
        staging response against production, you want a list: which path was
        added, removed or changed, with the old and new values. For parsed JSON
        (objects, arrays, strings, numbers, booleans and <code>null</code>), a
        recursive function is enough:
      </p>
      <pre tabIndex={0}>
        <code>{`function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function jsonDiff(before, after, path = "$", changes = []) {
  if (Object.is(before, after)) return changes;

  if (Array.isArray(before) && Array.isArray(after)) {
    const length = Math.max(before.length, after.length);
    for (let i = 0; i < length; i++) {
      const p = \`\${path}[\${i}]\`;
      if (i >= before.length) changes.push({ op: "added", path: p, after: after[i] });
      else if (i >= after.length) changes.push({ op: "removed", path: p, before: before[i] });
      else jsonDiff(before[i], after[i], p, changes);
    }
    return changes;
  }

  if (isObject(before) && isObject(after)) {
    const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
    for (const key of keys) {
      const p = \`\${path}.\${key}\`;
      if (!Object.hasOwn(after, key)) changes.push({ op: "removed", path: p, before: before[key] });
      else if (!Object.hasOwn(before, key)) changes.push({ op: "added", path: p, after: after[key] });
      else jsonDiff(before[key], after[key], p, changes);
    }
    return changes;
  }

  changes.push({ op: "changed", path, before, after });
  return changes;
}`}</code>
      </pre>
      <p>Run it on two versions of an API response:</p>
      <pre tabIndex={0}>
        <code>{`const staging = {
  id: 42,
  status: "active",
  plan: { name: "pro", seats: 5 },
  tags: ["beta", "eu"],
  trialEndsAt: "2026-12-01",
};
const production = {
  id: 42,
  status: "active",
  plan: { name: "pro", seats: "5" },
  tags: ["beta"],
  region: "eu-west-1",
};

jsonDiff(staging, production);
// [
//   { op: 'changed', path: '$.plan.seats', before: 5, after: '5' },
//   { op: 'removed', path: '$.tags[1]', before: 'eu' },
//   { op: 'removed', path: '$.trialEndsAt', before: '2026-12-01' },
//   { op: 'added', path: '$.region', after: 'eu-west-1' }
// ]`}</code>
      </pre>
      <p>
        The number that became a string is reported as a change, which a text
        diff of pretty-printed JSON would show only as a pair of quotes.
      </p>
      <h3>Why Object.hasOwn and not the in operator</h3>
      <p>
        The first version of this function used <code>key in after</code>. That
        also finds inherited properties, so a JSON key named{" "}
        <code>toString</code> that was removed was reported as changed to{" "}
        <code>[Function: toString]</code> instead of removed.{" "}
        <code>Object.hasOwn</code> checks only the object&apos;s own keys and
        reports{" "}
        <code>{`{ op: 'removed', path: '$.toString', before: 'x' }`}</code> as
        expected.
      </p>
      <h3>Limits of this function</h3>
      <ul>
        <li>
          It is for JSON data. Dates, maps, sets and class instances need extra
          cases.
        </li>
        <li>
          Paths use dot notation, so a key that contains a dot or a space makes
          the path ambiguous. Use bracket notation such as{" "}
          <code>$[&quot;a.b&quot;]</code> if your keys can contain them.
        </li>
        <li>Arrays are compared by position, covered next.</li>
      </ul>

      <h2>Arrays where order does not matter</h2>
      <p>
        Comparing by position works for ordered lists, but a list of records
        that only changed order produces noise. Two items swapped, one quantity
        changed:
      </p>
      <pre tabIndex={0}>
        <code>{`const v1 = [{ id: "a", qty: 1 }, { id: "b", qty: 2 }];
const v2 = [{ id: "b", qty: 3 }, { id: "a", qty: 1 }];

jsonDiff(v1, v2);
// [
//   { op: 'changed', path: '$[0].id', before: 'a', after: 'b' },
//   { op: 'changed', path: '$[0].qty', before: 1, after: 3 },
//   { op: 'changed', path: '$[1].id', before: 'b', after: 'a' },
//   { op: 'changed', path: '$[1].qty', before: 2, after: 1 }
// ]`}</code>
      </pre>
      <p>
        Index the items by a stable key first, and only the real change is left:
      </p>
      <pre tabIndex={0}>
        <code>{`function indexBy(items, key) {
  return Object.fromEntries(items.map((item) => [item[key], item]));
}

jsonDiff(indexBy(v1, "id"), indexBy(v2, "id"));
// [ { op: 'changed', path: '$.b.qty', before: 2, after: 3 } ]`}</code>
      </pre>

      <h2>Without writing code</h2>
      <p>
        The <Link href="/tools/json-diff/">JSON diff tool</Link> does the same
        path-by-path comparison in your browser, with options to ignore array
        order or match array items by a key such as <code>id</code>. Nothing you
        paste is uploaded. If one side does not parse, the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link> shows the line
        and column of the error. For the reasoning behind each rule, see{" "}
        <Link href="/guides/compare-json-files/">
          how to compare two JSON files
        </Link>
        , and for a full workflow with real responses,{" "}
        <Link href="/guides/compare-api-responses-staging-production/">
          compare staging and production API responses
        </Link>
        .
      </p>
    </GuideLayout>
  );
}
