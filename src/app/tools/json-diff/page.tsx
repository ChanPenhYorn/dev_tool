import Link from "next/link";
import { JsonDiff } from "@/components/tools/JsonDiff";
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
          not matter, and you can ignore array order, match list items by an ID
          or skip keys that always change.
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
          <h2>How the comparison works</h2>
          <p>
            Both inputs are parsed as JSON and compared structurally, value by
            value. Each difference is reported with a JSONPath-style location
            such as <code>$.settings.theme</code> or <code>$.roles[1]</code>.
            Keys that are not plain identifiers are quoted, for example{" "}
            <code>{`$["first name"]`}</code>.
          </p>
          <table>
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
              reported as changed. Use the <strong>Arrays</strong> setting to
              change this; see below.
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
              range may compare as equal after rounding.
            </li>
          </ul>

          <h2>Ignoring array order</h2>
          <p>
            Whether order matters is a decision about your data, not something
            the tool can detect. A list of steps or search results is ordered; a
            list of tags, permissions or users often is not. The{" "}
            <strong>Arrays</strong> setting has three modes:
          </p>
          <table>
            <thead>
              <tr>
                <th>Mode</th>
                <th>How items are paired</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>By position</td>
                <td>Item 0 with item 0, item 1 with item 1, and so on.</td>
              </tr>
              <tr>
                <td>Ignore order</td>
                <td>
                  Each item is matched with an equal item anywhere in the other
                  array, and duplicates are counted, so <code>[1, 1, 2]</code>{" "}
                  and <code>[1, 2, 2]</code> differ. Items without an exact
                  match are listed as removed or added in full, at their own
                  index. This applies to nested arrays too.
                </td>
              </tr>
              <tr>
                <td>Match by key</td>
                <td>
                  Objects are paired by the value of a key such as{" "}
                  <code>id</code>, so a reordered list of users still lines up
                  and you see exactly which field changed. The path uses a
                  JSONPath filter (RFC 9535), for example{" "}
                  <code>{`$.users[?@.id==2].name`}</code>. Items without that
                  key, or with a <code>null</code>, object or array value for
                  it, are compared by position among themselves. Repeated key
                  values are paired in order.
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            Key values are compared with their type, so <code>2</code> and{" "}
            <code>&quot;2&quot;</code> are different IDs.
          </p>

          <h2>Ignoring keys</h2>
          <p>
            Enter key names separated by commas, such as{" "}
            <code>updatedAt, requestId, etag</code>, to leave them out of the
            comparison. A name is ignored at every depth, wherever it appears.
            This is useful for API responses where timestamps, trace IDs or
            cache tokens change on every request and hide the real changes.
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
            <strong>Copy report</strong> produces a plain-text summary (
            <code>+</code> added, <code>-</code> removed, <code>~</code>{" "}
            changed) suitable for pasting into a pull request or ticket. If one
            of the inputs is invalid, fix it first; the{" "}
            <Link href="/tools/json-formatter/">JSON Formatter</Link> shows the
            exact error location.
          </p>

          <h2>Comparing JSON on the command line</h2>
          <pre>
            <code>{`# Normalise both files with jq, then use a regular diff
diff <(jq --sort-keys . a.json) <(jq --sort-keys . b.json)

# Ignore array order too: sort every array (equal items still count)
diff <(jq --sort-keys 'walk(if type == "array" then sort else . end)' a.json) \\
     <(jq --sort-keys 'walk(if type == "array" then sort else . end)' b.json)`}</code>
          </pre>
        </>
      }
    >
      <JsonDiff />
    </ToolPage>
  );
}
