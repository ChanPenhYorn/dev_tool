import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "compare-json-files";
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
        Comparing two JSON documents sounds like a job for <code>diff</code>,
        until the output is full of changes that are not changes at all. JSON is
        data, not text: two files can differ on every line and still hold
        exactly the same values. This guide shows why text diffs mislead, what a
        meaningful JSON comparison should report, and how to compare JSON in the
        browser, on the command line and in code.
      </p>
      <p className="text-sm">
        Examples were run with diff (macOS), jq 1.7.1, Node.js 24.21 and Python
        3.9.6, and the <Link href="/tools/json-diff/">JSON diff tool</Link> on
        this site.
      </p>

      <h2>Why a text diff is the wrong tool</h2>
      <p>
        These two files contain identical data. Only the formatting and key
        order differ:
      </p>
      <pre tabIndex={0}>
        <code>{`// a.json
{"id": 42, "name": "Ada", "roles": ["admin", "editor"], "active": true}

// b.json
{
  "name": "Ada",
  "id": 42,
  "active": true,
  "roles": ["admin", "editor"]
}`}</code>
      </pre>
      <p>A line-based diff reports that everything changed:</p>
      <pre tabIndex={0}>
        <code>{`$ diff a.json b.json
1c1,6
< {"id": 42, "name": "Ada", "roles": ["admin", "editor"], "active": true}
---
> {
>   "name": "Ada",
>   "id": 42,
>   "active": true,
>   "roles": ["admin", "editor"]
> }`}</code>
      </pre>
      <p>
        A structural comparison parses both documents first and compares values,
        so it reports no differences at all. That is the behaviour you want for
        API responses, configuration files and test fixtures, where serializers
        are free to change whitespace and key order.
      </p>

      <h2>What should count as a difference</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Situation</th>
            <th>Different?</th>
            <th>Why</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Whitespace, indentation, line breaks</td>
            <td>No</td>
            <td>Not part of the data.</td>
          </tr>
          <tr>
            <td>Object key order</td>
            <td>No</td>
            <td>JSON objects are unordered (RFC 8259).</td>
          </tr>
          <tr>
            <td>
              <code>1</code> vs <code>1.0</code>
            </td>
            <td>Usually no</td>
            <td>Same number once parsed in JavaScript and Python.</td>
          </tr>
          <tr>
            <td>Array element order</td>
            <td>Yes, by default</td>
            <td>
              Arrays are ordered. Whether order matters is up to your API (see
              below).
            </td>
          </tr>
          <tr>
            <td>
              Missing key vs <code>null</code>
            </td>
            <td>Yes</td>
            <td>
              Many APIs treat an absent field as &quot;unchanged&quot; and{" "}
              <code>null</code> as &quot;cleared&quot;.
            </td>
          </tr>
          <tr>
            <td>
              <code>42</code> vs <code>&quot;42&quot;</code>
            </td>
            <td>Yes</td>
            <td>
              A type change. Typed clients and strict validators break on it.
            </td>
          </tr>
          <tr>
            <td>
              <code>true</code> vs <code>1</code>
            </td>
            <td>Yes</td>
            <td>Different JSON types — but see the Python gotcha below.</td>
          </tr>
        </tbody>
      </table>

      <h2>A realistic example</h2>
      <p>Here is an order from an API before and after a change:</p>
      <pre tabIndex={0}>
        <code>{`// old.json
{"order": {"id": 9001, "status": "paid", "total": 42.5,
  "items": [{"sku": "A1", "qty": 2}, {"sku": "B7", "qty": 1}],
  "coupon": null, "updatedAt": "2026-10-20T08:00:00Z"}}

// new.json
{"order": {"id": "9001", "status": "shipped", "total": 42.5,
  "items": [{"sku": "C3", "qty": 1}, {"sku": "A1", "qty": 2}, {"sku": "B7", "qty": 1}],
  "updatedAt": "2026-10-23T10:15:00Z", "tracking": "1Z999"}}`}</code>
      </pre>
      <p>
        Paste them into the <Link href="/tools/json-diff/">JSON diff tool</Link>{" "}
        and its copyable report lists every change by path:
      </p>
      <pre tabIndex={0}>
        <code>{`~ $.order.id: 9001 -> "9001"
~ $.order.status: "paid" -> "shipped"
~ $.order.items[0].sku: "A1" -> "C3"
~ $.order.items[0].qty: 2 -> 1
~ $.order.items[1].sku: "B7" -> "A1"
~ $.order.items[1].qty: 1 -> 2
+ $.order.items[2]: {"sku":"B7","qty":1}
- $.order.coupon: null
~ $.order.updatedAt: "2026-10-20T08:00:00Z" -> "2026-10-23T10:15:00Z"
+ $.order.tracking: "1Z999"`}</code>
      </pre>
      <p>Reading it top to bottom:</p>
      <ul>
        <li>
          <code>$.order.id</code> changed from a number to a string. The table
          view labels this <em>Type changed</em>. This is the most likely cause
          of client breakage in the whole diff.
        </li>
        <li>
          <code>coupon</code> was <code>null</code> and is now absent — reported
          as removed, not as unchanged.
        </li>
        <li>
          The <code>items</code> lines look alarming, but only one item was{" "}
          <em>added at the front</em>. Because arrays are compared position by
          position, every following element appears changed.
        </li>
        <li>
          <code>updatedAt</code> changed, as it does on every write. That is
          noise for most comparisons.
        </li>
      </ul>

      <h2>When array order does not matter</h2>
      <p>
        If an array is really a set — tags, permissions, line items identified
        by a SKU — sort it by a stable key before comparing. In JavaScript:
      </p>
      <pre tabIndex={0}>
        <code>{`const sortItems = (o) => ({
  ...o,
  order: { ...o.order, items: [...o.order.items].sort((a, b) => a.sku.localeCompare(b.sku)) },
});`}</code>
      </pre>
      <p>
        Running the same comparison on the sorted documents shrinks the six
        misleading item changes to the one real change:
      </p>
      <pre tabIndex={0}>
        <code>{`~ $.order.id: 9001 -> "9001"
~ $.order.status: "paid" -> "shipped"
+ $.order.items[2]: {"sku":"C3","qty":1}
- $.order.coupon: null
~ $.order.updatedAt: "2026-10-20T08:00:00Z" -> "2026-10-23T10:15:00Z"
+ $.order.tracking: "1Z999"`}</code>
      </pre>
      <p>
        Only sort arrays whose order genuinely carries no meaning. For ordered
        data such as steps, ranked results or coordinates, a reorder is a real
        change and should be reported.
      </p>
      <p>
        The <Link href="/tools/json-diff/">JSON diff tool</Link> can do both
        steps without editing the documents. Set <strong>Arrays</strong> to{" "}
        <strong>Match by key</strong> with the key <code>sku</code>, and enter{" "}
        <code>updatedAt</code> under <strong>Ignore keys</strong>. The report
        then contains only the real changes, and the added item is named by its
        SKU instead of its position:
      </p>
      <pre tabIndex={0}>
        <code>{`~ $.order.id: 9001 -> "9001"
~ $.order.status: "paid" -> "shipped"
+ $.order.items[?(@.sku=="C3")]: {"sku":"C3","qty":1}
- $.order.coupon: null
+ $.order.tracking: "1Z999"`}</code>
      </pre>

      <h2>Comparing JSON on the command line</h2>
      <p>
        <code>jq -S</code> sorts keys and pretty-prints, which turns any JSON
        into a canonical text form. A normal diff of the canonical forms then
        shows only real differences. For the two files at the top of this guide
        it prints nothing and exits with status 0:
      </p>
      <pre tabIndex={0}>
        <code>{`$ diff <(jq -S . a.json) <(jq -S . b.json)
$ echo $?
0`}</code>
      </pre>
      <p>jq can also sort arrays and drop volatile fields before comparing:</p>
      <pre tabIndex={0}>
        <code>{`diff <(jq -S '.order.items |= sort_by(.sku) | del(.order.updatedAt)' old.json) \\
     <(jq -S '.order.items |= sort_by(.sku) | del(.order.updatedAt)' new.json)`}</code>
      </pre>
      <p>
        The output is still line-based, so changes appear as lines rather than
        paths, but it works in any shell script or CI job. <code>diff</code>{" "}
        exits with status 1 when the inputs differ, which makes it easy to fail
        a build.
      </p>

      <h2>Comparing JSON in code</h2>
      <h3>JavaScript (Node.js)</h3>
      <pre tabIndex={0}>
        <code>{`import { isDeepStrictEqual } from "node:util";

isDeepStrictEqual(JSON.parse(a), JSON.parse(b)); // true for a.json and b.json
isDeepStrictEqual({ a: true }, { a: 1 });        // false
isDeepStrictEqual(JSON.parse('{"n":1.0}'), JSON.parse('{"n":1}')); // true`}</code>
      </pre>
      <p>
        <code>isDeepStrictEqual</code> ignores key order and distinguishes
        types. It answers only &quot;equal or not&quot;; for a list of changes,
        use a diff library, the tool, or the short function in{" "}
        <Link href="/guides/deep-compare-objects-javascript/">
          deep compare objects in JavaScript
        </Link>
        . In tests, <code>expect(actual).toEqual(expected)</code> in Vitest or
        Jest prints a structural diff on failure.
      </p>

      <h3>Python</h3>
      <pre tabIndex={0}>
        <code>{`import json

json.load(open("a.json")) == json.load(open("b.json"))   # True
json.loads('{"a": true}') == json.loads('{"a": 1}')      # True  (!)
json.loads('{"n": 1.0}') == json.loads('{"n": 1}')       # True`}</code>
      </pre>
      <p>
        Comparing parsed dictionaries with <code>==</code> ignores key order,
        which is what you want. But in Python <code>True == 1</code>, so a
        boolean that became the number <code>1</code> (or <code>false</code>{" "}
        that became <code>0</code>) compares as equal. If that matters — and in
        API contracts it often does — check types explicitly or compare{" "}
        <code>json.dumps(obj, sort_keys=True)</code> strings, which render{" "}
        <code>true</code> and <code>1</code> differently.
      </p>

      <h2>Ignoring fields that always change</h2>
      <p>
        Timestamps, request IDs, ETags and generated IDs differ on every
        response and drown out real changes. Remove them before comparing — with{" "}
        <code>del(...)</code> in jq as shown above, or by deleting the keys in
        code — rather than training yourself to skim past them. Keep the list of
        ignored fields short and explicit, so a real change to one of them is
        not hidden forever.
      </p>

      <h2>Common uses</h2>
      <ul>
        <li>
          <strong>API regressions:</strong> save a known-good response and diff
          new responses against it after each deploy.{" "}
          <Link href="/guides/how-to-debug-api-responses/">
            How to debug API responses
          </Link>{" "}
          covers the rest of that workflow.
        </li>
        <li>
          <strong>Staging vs production:</strong> the same request against both
          environments often reveals config or feature-flag differences.
        </li>
        <li>
          <strong>Configuration review:</strong> compare{" "}
          <code>package.json</code>, infrastructure or feature-flag files
          without formatting noise.
        </li>
        <li>
          <strong>Snapshot tests:</strong> when a snapshot fails, a structural
          diff shows the one field that changed.
        </li>
      </ul>
      <p>
        If either document fails to parse, fix it first: the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link> shows the
        exact line and column of the error.
      </p>
    </GuideLayout>
  );
}
