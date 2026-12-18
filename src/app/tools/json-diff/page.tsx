import Link from "next/link";
import { Suspense } from "react";
import { JsonDiffWithExample } from "@/components/tools/JsonDiff";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("json-diff");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("json-diff")}
      intro={
        <p>
          Paste two JSON documents to list every added, removed and changed
          value with its path. Unlike a text diff, formatting and key order do
          not matter. Options let you ignore array order, match list items by an
          ID, and skip noisy keys such as timestamps.
        </p>
      }
      privacy={
        <p>
          Both documents are parsed and compared in your browser. Nothing is
          uploaded, logged or stored by this site.
        </p>
      }
      docs={
        <>
          <h2>How to use the JSON diff</h2>
          <ol>
            <li>
              Paste the original document into the left box and the changed one
              into the right box. Either order works, and the{" "}
              <strong>Swap sides</strong> button reverses them.
            </li>
            <li>
              Choose how arrays are compared. <strong>By position</strong> is
              the default and is right when the order of a list is part of the
              data. <strong>Ignore order</strong> is right when it is not, and{" "}
              <strong>Match by key</strong> is right when each item has an
              identifier, such as <code>id</code>, that stays with it.
            </li>
            <li>
              List the keys that change on every request, such as{" "}
              <code>requestId</code> or <code>updatedAt</code>, in{" "}
              <strong>Ignore keys</strong>. They are then left out of the
              comparison instead of being reported as differences.
            </li>
            <li>
              Read the table. Every row gives the change, the path, the original
              value and the changed value. The chips above the table filter the
              rows by kind, and <strong>Copy report</strong> puts every
              difference on the clipboard as text.
            </li>
          </ol>
          <p>
            The <strong>Load example</strong> button fills in a pair that shows
            every kind of change at once: a number that became a string, a
            removed key, a changed and an added array element, and a changed and
            an added object value. The{" "}
            <strong>Load staging vs. production example</strong> button fills in
            a pair where the only real difference is one stock count, and sets
            the options to match by <code>id</code> and ignore the two volatile
            keys.
          </p>

          <h2>How the comparison works</h2>
          <p>
            Both inputs are parsed as JSON and compared structurally, value by
            value. Each difference is reported with a JSONPath-style location
            such as <code>$.settings.theme</code> or <code>$.roles[1]</code>.
            Keys that are not plain identifiers are quoted, for example{" "}
            <code>{`$["first name"]`}</code>.
          </p>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>Change</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Added</td>
                <td>
                  The key or array element exists only in the changed document.
                </td>
              </tr>
              <tr>
                <td>Removed</td>
                <td>
                  The key or array element exists only in the original document.
                </td>
              </tr>
              <tr>
                <td>Changed</td>
                <td>
                  Same type in both documents, different value (e.g.{" "}
                  <code>&quot;dark&quot;</code> → <code>&quot;light&quot;</code>
                  ).
                </td>
              </tr>
              <tr>
                <td>Type changed</td>
                <td>
                  The JSON type differs, e.g. the number <code>42</code> became
                  the string <code>&quot;42&quot;</code>, or <code>null</code>{" "}
                  became an object. These often indicate API contract changes.
                </td>
              </tr>
            </tbody>
          </table>

          <h2>Rules worth knowing</h2>
          <ul>
            <li>
              <strong>Object key order is ignored.</strong>{" "}
              <code>{`{"a":1,"b":2}`}</code> and <code>{`{"b":2,"a":1}`}</code>{" "}
              are equal.
            </li>
            <li>
              <strong>By default, arrays are compared by position.</strong>{" "}
              Element 0 is compared with element 0, and so on. If an item is
              inserted at the start of a list, every following position is
              reported as changed. Use the <strong>Arrays</strong> option below
              when order does not matter.
            </li>
            <li>
              <strong>
                A missing key is different from <code>null</code>.
              </strong>{" "}
              <code>{`{}`}</code> versus <code>{`{"a": null}`}</code> is
              reported as an added key.
            </li>
            <li>
              <strong>Numbers are compared by value.</strong> <code>1</code>,{" "}
              <code>1.0</code> and <code>1e0</code> are equal, because they
              parse to the same number. Integers beyond JavaScript&apos;s safe
              range (above 9,007,199,254,740,991) are rounded when parsed, so
              two different IDs such as <code>9007199254740993</code> and{" "}
              <code>9007199254740992</code> compare as equal. The tool shows a
              warning when either input contains such a number.
            </li>
          </ul>

          <h2>Comparison options</h2>
          <p>
            Whether array order matters is a decision about your data, not
            something the JSON itself can tell you. Pick the mode that matches
            how the API treats the list.
          </p>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>Option</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Arrays: By position</td>
                <td>
                  The default. Use it when order is meaningful, such as sorted
                  results, steps or coordinates.
                </td>
              </tr>
              <tr>
                <td>Arrays: Ignore order</td>
                <td>
                  Treats each array as an unordered collection.{" "}
                  <code>[1, 2, 2]</code> and <code>[2, 1, 2]</code> are equal,
                  but <code>[1, 2]</code> and <code>[1, 2, 2]</code> are not,
                  because duplicates are counted. Only unmatched items are
                  listed, so an item with one changed field appears as one
                  removed and one added item.
                </td>
              </tr>
              <tr>
                <td>Arrays: Match by key</td>
                <td>
                  Pairs objects that have the same value for a key such as{" "}
                  <code>id</code>, wherever they are in the list, then shows the
                  field-level changes inside each pair. Paths use JSONPath
                  filter syntax, for example{" "}
                  <code>{`$.users[?(@.id==7)].email`}</code>. Items without the
                  key, or with a repeated key value, are compared as in
                  &quot;Ignore order&quot;. The number <code>7</code> and the
                  string <code>&quot;7&quot;</code> are different keys.
                </td>
              </tr>
              <tr>
                <td>Ignore keys</td>
                <td>
                  A comma-separated list of key names, such as{" "}
                  <code>updatedAt, requestId</code>, that are skipped at every
                  depth. Use it for values that change on every request. Names
                  are matched exactly and are case-sensitive.
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            Each option applies to every array in the document, including nested
            ones.
          </p>

          <h2>Typical uses</h2>
          <ul>
            <li>
              Checking what changed in an API response between two releases or
              environments.
            </li>
            <li>
              Reviewing configuration changes (feature flags,{" "}
              <code>package.json</code>, infrastructure settings).
            </li>
            <li>
              Debugging snapshot test failures where the text diff is noisy
              because of formatting.
            </li>
          </ul>
          <p>
            For a repeatable staging-versus-production comparison, including
            removing volatile fields with <code>jq</code>, see{" "}
            <Link href="/guides/compare-api-responses-staging-production/">
              compare staging and production API responses
            </Link>
            .
          </p>
          <p>
            <strong>Copy report</strong> produces a plain-text summary (
            <code>+</code> added, <code>-</code> removed, <code>~</code>{" "}
            changed) suitable for pasting into a pull request or ticket. If one
            of the inputs is invalid, fix it first; the{" "}
            <Link href="/tools/json-formatter/">JSON Formatter</Link> shows the
            exact error location.
          </p>

          <h2>Comparing JSON on the command line</h2>
          <pre tabIndex={0}>
            <code>{`# Normalise both files with jq, then use a regular diff
diff <(jq --sort-keys . a.json) <(jq --sort-keys . b.json)`}</code>
          </pre>
        </>
      }
    >
      <Suspense fallback={<p role="status">Loading JSON Diff…</p>}>
        <JsonDiffWithExample />
      </Suspense>
    </ToolPage>
  );
}
