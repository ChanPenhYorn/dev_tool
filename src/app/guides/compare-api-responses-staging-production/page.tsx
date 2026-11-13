import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "compare-api-responses-staging-production";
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
        Staging and production can return different JSON for the same request
        even when the code is identical: timestamps, request IDs, array order
        and number formatting all change. A text diff then reports noise and
        hides the real difference. This workflow strips the noise first, then
        compares by JSON path.
      </p>
      <p>
        The <code>jq</code> and <code>diff</code> commands were checked with jq
        1.7.1. The JSON examples are intentionally small.
      </p>

      <h2>1. Capture both responses</h2>
      <p>
        Keep the raw responses. Do not compare a copied browser preview with a
        terminal output; whitespace and truncation differ.
      </p>
      <pre tabIndex={0}>
        <code>{`curl -sS -H "Authorization: Bearer $STAGING_TOKEN" \\
  "$STAGING_URL/api/orders/42" > staging.json

curl -sS -H "Authorization: Bearer $PROD_TOKEN" \\
  "$PRODUCTION_URL/api/orders/42" > production.json`}</code>
      </pre>
      <p>
        Check the status code and <code>Content-Type</code> before comparing. If
        one side returned an HTML error page, a JSON diff is meaningless; see{" "}
        <Link href="/guides/how-to-debug-api-responses/">
          how to debug API responses
        </Link>
        .
      </p>

      <h2>2. Remove fields that always change</h2>
      <p>
        Sort keys and delete request-specific fields at every depth with{" "}
        <code>jq</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`jq -S 'walk(if type == "object" then del(.requestId, .updatedAt) else . end)' \\
  staging.json > staging.norm.json

jq -S 'walk(if type == "object" then del(.requestId, .updatedAt) else . end)' \\
  production.json > production.norm.json`}</code>
      </pre>
      <p>
        Replace the field names with the ones your API actually changes on every
        request. Common examples are <code>requestId</code>,{" "}
        <code>traceId</code>, <code>serverTime</code> and <code>etag</code>. Do
        not remove a field just because it differs; keep anything that could be
        the bug.
      </p>

      <h2>3. A text diff finds noise, not structure</h2>
      <p>For these two normalized responses:</p>
      <pre tabIndex={0}>
        <code>{`{
  "data": [
    { "id": 1, "name": "Desk lamp", "price": 24.5, "stock": 3 },
    { "id": 2, "name": "USB-C cable", "price": 5, "stock": 0 }
  ]
}

{
  "data": [
    { "id": 2, "name": "USB-C cable", "price": 5.0, "stock": 0 },
    { "id": 1, "name": "Desk lamp", "price": 24.5, "stock": 4 }
  ]
}`}</code>
      </pre>
      <p>
        <code>diff -u staging.norm.json production.norm.json</code> exits with
        status 1 and marks the whole array because the order changed. The real
        change — <code>data[?(@.id==1)].stock</code> from 3 to 4 — is buried in
        the reordering.
      </p>

      <h2>4. Compare by path with the JSON Diff tool</h2>
      <p>
        <Link href="/tools/json-diff/?example=staging-production">
          Try the staging and production responses in JSON Diff
        </Link>
        . The example matches array items by <code>id</code> and ignores{" "}
        <code>requestId</code> and <code>updatedAt</code>. The only reported
        change is the desk lamp&apos;s stock, from <code>3</code> to{" "}
        <code>4</code>. Clear <strong>Ignore keys</strong> to see the request
        fields reappear.
      </p>
      <p>
        Paste the normalized responses into the{" "}
        <Link href="/tools/json-diff/">JSON Diff tool</Link>, then:
      </p>
      <ol>
        <li>
          Choose <strong>Arrays: Match by key</strong> and enter <code>id</code>{" "}
          for arrays of objects. This pairs the two <code>id: 1</code> items and
          shows the field-level change.
        </li>
        <li>
          Choose <strong>Ignore order</strong> for arrays that have no stable
          key.
        </li>
        <li>
          Add request-specific names to <strong>Ignore keys</strong> if you did
          not remove them with <code>jq</code>.
        </li>
      </ol>
      <p>
        The report lists paths such as <code>{`$.data[?(@.id==1)].stock`}</code>{" "}
        with the old and new values. It also distinguishes a value change (
        <code>3</code> → <code>4</code>) from a type change (<code>5</code> →{" "}
        <code>&quot;5&quot;</code>). See{" "}
        <Link href="/guides/compare-json-files/">
          how to compare two JSON files
        </Link>{" "}
        for the comparison rules.
      </p>

      <h2>5. Interpret the result</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Report</th>
            <th>Likely cause</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Added or removed key</td>
            <td>
              Different API version, feature flag or database row. Check the
              deploy history and migrations.
            </td>
          </tr>
          <tr>
            <td>Changed value</td>
            <td>
              Configuration, seed data, user data or a real logic difference.
            </td>
          </tr>
          <tr>
            <td>Type changed</td>
            <td>
              Serializer or schema change, such as a number becoming a string.
              Search the client code for casts.
            </td>
          </tr>
          <tr>
            <td>Only array order changed</td>
            <td>
              Missing <code>ORDER BY</code>, or a different query plan. Use
              Match by key if the API treats the list as a set.
            </td>
          </tr>
        </tbody>
      </table>

      <h2>6. Keep a response pair as a regression test</h2>
      <p>
        Save the normalized staging and production responses next to the test
        that exercises the endpoint. When the backend changes, a failing diff is
        easier to review than a screenshot. If the API returns large responses,
        keep one fixture per meaningful case rather than one giant snapshot.
      </p>

      <h2>Do not paste secrets into a public diff</h2>
      <p>
        Remove access tokens, cookies, email addresses and other personal data
        before sharing a response. The{" "}
        <Link href="/tools/json-diff/">JSON Diff tool</Link> and the{" "}
        <Link href="/tools/json-formatter/">JSON Formatter</Link> run in your
        browser, but a screenshot or copied report is still a disclosure. Use
        redacted fixtures for tickets and pull requests.
      </p>
    </GuideLayout>
  );
}
