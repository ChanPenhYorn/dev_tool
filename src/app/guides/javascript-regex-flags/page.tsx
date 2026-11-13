import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "javascript-regex-flags";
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
        Flags are the letters after the closing slash of a JavaScript regular
        expression, as in <code>/cat/gi</code>. They do not change the pattern;
        they change how it is applied: how many matches are found, what{" "}
        <code>^</code>, <code>$</code> and <code>.</code> mean, and how Unicode
        text is read. This guide covers all eight flags with examples whose
        output was checked on Node.js 24.21.0. Browsers use the same rules.
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Flag</th>
            <th>Name</th>
            <th>Property</th>
            <th>What it changes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>g</code>
            </td>
            <td>global</td>
            <td>
              <code>global</code>
            </td>
            <td>Find every match, not just the first</td>
          </tr>
          <tr>
            <td>
              <code>i</code>
            </td>
            <td>ignore case</td>
            <td>
              <code>ignoreCase</code>
            </td>
            <td>
              <code>a</code> matches <code>A</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>m</code>
            </td>
            <td>multiline</td>
            <td>
              <code>multiline</code>
            </td>
            <td>
              <code>^</code> and <code>$</code> match at every line
            </td>
          </tr>
          <tr>
            <td>
              <code>s</code>
            </td>
            <td>dotAll</td>
            <td>
              <code>dotAll</code>
            </td>
            <td>
              <code>.</code> also matches line breaks
            </td>
          </tr>
          <tr>
            <td>
              <code>u</code>
            </td>
            <td>unicode</td>
            <td>
              <code>unicode</code>
            </td>
            <td>Read the text as code points; strict syntax</td>
          </tr>
          <tr>
            <td>
              <code>v</code>
            </td>
            <td>unicodeSets</td>
            <td>
              <code>unicodeSets</code>
            </td>
            <td>
              Everything <code>u</code> does, plus set operations
            </td>
          </tr>
          <tr>
            <td>
              <code>y</code>
            </td>
            <td>sticky</td>
            <td>
              <code>sticky</code>
            </td>
            <td>
              Match only at <code>lastIndex</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>d</code>
            </td>
            <td>hasIndices</td>
            <td>
              <code>hasIndices</code>
            </td>
            <td>Report start and end positions of groups</td>
          </tr>
        </tbody>
      </table>
      <p>
        You can try any combination in the{" "}
        <Link href="/tools/regex-tester/">regex tester</Link>, which highlights
        every match in your browser as you type.
      </p>

      <h2>g: global</h2>
      <p>
        Without <code>g</code>, matching stops at the first match. With it,
        string methods work on every match:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`"a-b-c".replace(/-/, "+");   // "a+b-c"
"a-b-c".replace(/-/g, "+");  // "a+b+c"

"a1b22".match(/\d+/);   // [ '1', index: 1, input: 'a1b22', groups: undefined ]
"a1b22".match(/\d+/g);  // [ '1', '22' ]`}</code>
      </pre>
      <p>
        Note the different return shapes: without <code>g</code>,{" "}
        <code>match</code> returns one match with its groups and position; with{" "}
        <code>g</code>, it returns only the matched strings. To get every match{" "}
        <em>and</em> its groups, use <code>matchAll</code>, which requires{" "}
        <code>g</code>:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`[..."a1b22".matchAll(/(\d+)/g)].map((m) => [m[0], m.index]);
// [ [ '1', 1 ], [ '22', 3 ] ]

"a1b22".matchAll(/\d+/);
// TypeError: String.prototype.matchAll called with a non-global RegExp argument

"a-b".replaceAll(/-/, "+");
// TypeError: String.prototype.replaceAll called with a non-global RegExp argument`}</code>
      </pre>
      <p>
        <code>split</code> always splits on every match, so <code>g</code> makes
        no difference there.
      </p>
      <h3>The lastIndex trap</h3>
      <p>
        A regex with <code>g</code> (or <code>y</code>) is stateful. After a
        successful <code>test</code> or <code>exec</code>, it stores where the
        match ended in <code>lastIndex</code> and starts the next search from
        there:
      </p>
      <pre tabIndex={0}>
        <code>{`const re = /a/g;
re.test("a"); // true
re.test("a"); // false: the search started at index 1
re.lastIndex; // 0: reset after the failed search`}</code>
      </pre>
      <p>
        This bites when one global regex is reused to validate many strings, for
        example inside <code>array.filter</code>. Drop <code>g</code> when you
        only need a yes or no, or set <code>re.lastIndex = 0</code> before each
        call.
      </p>

      <h2>i: ignore case</h2>
      <pre tabIndex={0}>
        <code>{`"cat Cat\\ncar".match(/cat/gi); // [ 'cat', 'Cat' ]`}</code>
      </pre>
      <p>
        Case folding depends on <code>u</code> for some characters. The Kelvin
        sign (U+212A), which looks like a capital K, folds to the letter{" "}
        <code>k</code> only in Unicode mode:
      </p>
      <pre tabIndex={0}>
        <code>{`/\\u212A/i.test("k");  // false
/\\u212A/iu.test("k"); // true`}</code>
      </pre>

      <h2>m vs s: the two flags people mix up</h2>
      <p>
        <code>m</code> and <code>s</code> both concern line breaks, but they
        change different things. <code>m</code> changes the anchors{" "}
        <code>^</code> and <code>$</code>; <code>s</code> changes the dot.
      </p>
      <h3>m: multiline</h3>
      <pre tabIndex={0}>
        <code>{String.raw`const text = "cat Cat\ncar";

text.match(/^ca\w/g);   // [ 'cat' ]          ^ is the start of the whole text
text.match(/^ca\w/gm);  // [ 'cat', 'car' ]   ^ is the start of each line

/t$/.test("cat\ncar");  // false
/t$/m.test("cat\ncar"); // true: "cat" ends a line`}</code>
      </pre>
      <p>
        <code>gm</code> is the usual pair for processing a file or log line by
        line.
      </p>
      <h3>s: dotAll</h3>
      <p>
        By default <code>.</code> matches any character <em>except</em> line
        terminators. <code>s</code> removes that exception:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`/a.b/.test("a\nb");      // false
/a.b/s.test("a\nb");     // true
/a[\s\S]b/.test("a\nb"); // true: the pre-2018 workaround

"<p>one\ntwo</p>".match(/<p>(.*)<\/p>/s)[1]; // "one\ntwo"
"<p>one\ntwo</p>".match(/<p>(.*)<\/p>/m);    // null: m does not help the dot`}</code>
      </pre>
      <p>
        If a pattern that spans lines returns <code>null</code>, you probably
        need <code>s</code>, not <code>m</code>.
      </p>

      <h2>u: Unicode</h2>
      <p>
        JavaScript strings are UTF-16. Without <code>u</code>, a regex sees an
        emoji as two separate code units; with <code>u</code>, it sees one
        character:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`"😀".length;        // 2
/^.$/.test("😀");   // false
/^.$/u.test("😀");  // true`}</code>
      </pre>
      <p>
        <code>u</code> is also required for Unicode property escapes. Without
        it, <code>{String.raw`\p{L}`}</code> is not a property at all:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`/\p{L}/.test("é");  // false
/\p{L}/u.test("é"); // true`}</code>
      </pre>
      <p>
        Matching words in scripts such as Khmer needs marks as well as letters,
        because vowel signs and the coeng are combining marks, not letters:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`"សួស្តី hello".match(/\p{L}+/gu);         // [ 'ស', 'ស', 'ត', 'hello' ]
"សួស្តី hello".match(/[\p{L}\p{M}]+/gu);  // [ 'សួស្តី', 'hello' ]`}</code>
      </pre>
      <p>
        Finally, <code>u</code> makes the syntax strict. Escapes that mean
        nothing are errors instead of being silently ignored:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`new RegExp("\\-").test("-"); // true
new RegExp("\\-", "u");      // SyntaxError: Invalid regular expression: /\-/u: Invalid escape`}</code>
      </pre>
      <p>
        That strictness catches typos, so <code>u</code> is a good default for
        new patterns.
      </p>

      <h2>v: Unicode sets</h2>
      <p>
        <code>v</code> is an upgraded <code>u</code>. It adds set operations
        inside character classes, such as difference (<code>--</code>) and
        intersection (<code>&amp;&amp;</code>), and properties of strings such
        as <code>RGI_Emoji</code>, which match multi-code-point emoji:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`"abcdef".match(/[\p{L}--[aeiou]]/gv); // [ 'b', 'c', 'd', 'f' ]: letters minus vowels

/^\p{RGI_Emoji}$/v.test("👍🏽");          // true: thumbs up + skin tone
new RegExp("^\\p{RGI_Emoji}$", "u");    // SyntaxError: ... Invalid property name

new RegExp("a", "uv");                  // SyntaxError: Invalid flags supplied to RegExp constructor 'uv'`}</code>
      </pre>
      <p>
        <code>u</code> and <code>v</code> cannot be combined; pick one.{" "}
        <code>v</code> was added to browsers in 2023, so use <code>u</code> if
        you support older ones.
      </p>

      <h2>y: sticky</h2>
      <p>
        <code>y</code> matches only at exactly <code>lastIndex</code>; it never
        skips ahead to search. That makes it the right tool for tokenizers,
        where any unexpected character must be an error rather than silently
        skipped:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`function tokenize(src) {
  const token = /\s*(?:(\d+)|([-+*/()]))/y;
  const out = [];
  while (token.lastIndex < src.length) {
    const start = token.lastIndex;
    const m = token.exec(src);
    if (!m) throw new SyntaxError("Unexpected character at " + start);
    out.push(m[1] ?? m[2]);
  }
  return out;
}

tokenize("12 + 3*(4-1)"); // [ '12', '+', '3', '*', '(', '4', '-', '1', ')' ]
tokenize("12 + x");       // SyntaxError: Unexpected character at 4`}</code>
      </pre>
      <p>
        Two details matter. A failed sticky match resets <code>lastIndex</code>{" "}
        to 0, which is why the function saves <code>start</code> before calling{" "}
        <code>exec</code>. And the same pattern with <code>g</code> instead of{" "}
        <code>y</code> silently jumps over the <code>x</code>:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`[..."12 x 3".matchAll(/\s*(?:(\d+)|([-+*/()]))/g)].map((m) => m[0]);
// [ '12', ' 3' ]: the "x" was skipped without an error`}</code>
      </pre>

      <h2>d: match indices</h2>
      <p>
        <code>d</code> adds an <code>indices</code> array to each match with the{" "}
        <code>[start, end]</code> position of the whole match and of every
        group, including named groups. It does not change what matches. Use it
        to highlight or replace parts of a string by position:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`const m = /(?<year>\d{4})-(?<month>\d{2})/d.exec("on 2026-11 ok");

m.indices;        // [ [ 3, 10 ], [ 3, 7 ], [ 8, 10 ], groups: { ... } ]
m.indices.groups; // { year: [ 3, 7 ], month: [ 8, 10 ] }`}</code>
      </pre>

      <h2>Reading and setting flags in code</h2>
      <p>
        A regex&apos;s flags are read-only. The <code>flags</code> property
        lists them in a fixed order, and each flag also has a boolean property:
      </p>
      <pre tabIndex={0}>
        <code>{`/x/gmi.flags; // "gim"

const r = /x/dgimsuy;
r.flags;      // "dgimsuy"
r.global;     // true
r.hasIndices; // true`}</code>
      </pre>
      <p>
        To change them, build a new regex. Passing a regex to the{" "}
        <code>RegExp</code> constructor with new flags replaces the old ones
        rather than adding to them:
      </p>
      <pre tabIndex={0}>
        <code>{`new RegExp(/x/g, "i").flags; // "i": g is gone
new RegExp(/x/g, "gi").flags; // "gi"

new RegExp("x", "gg"); // SyntaxError: Invalid flags supplied to RegExp constructor 'gg'
new RegExp("x", "x");  // SyntaxError: Invalid flags supplied to RegExp constructor 'x'`}</code>
      </pre>
      <p>
        The last line matters if you port patterns from other languages:
        JavaScript has no <code>x</code> (free-spacing) flag.
      </p>

      <h2>The same flags in Python</h2>
      <p>
        Python has no <code>g</code>: whether you get one match or all of them
        depends on the function (<code>re.search</code> vs{" "}
        <code>re.findall</code>, and <code>re.sub</code> replaces all unless you
        pass <code>count</code>). The others map directly. Checked with Python
        3.9.6:
      </p>
      <pre tabIndex={0}>
        <code>{String.raw`import re
text = "cat Cat\ncar"

re.findall(r"cat", text, re.IGNORECASE)    # ['cat', 'Cat']        like /cat/gi
re.findall(r"^ca\w", text, re.MULTILINE)   # ['cat', 'car']        like /^ca\w/gm
re.search(r"a.b", "a\nb", re.DOTALL)       # a match               like /a.b/s
re.sub(r"-", "+", "a-b-c")                 # 'a+b+c'               like replace(/-/g, "+")
re.sub(r"-", "+", "a-b-c", count=1)        # 'a+b-c'               like replace(/-/, "+")`}</code>
      </pre>

      <h2>Which flags to use</h2>
      <ul>
        <li>
          <strong>Finding or replacing all matches:</strong> <code>g</code>, and
          use <code>matchAll</code> when you need groups.
        </li>
        <li>
          <strong>Validating one value with test:</strong> no <code>g</code>,
          anchored with <code>^…$</code>.
        </li>
        <li>
          <strong>Line-by-line text:</strong> <code>gm</code>.
        </li>
        <li>
          <strong>A pattern that spans lines:</strong> <code>s</code>.
        </li>
        <li>
          <strong>Any non-ASCII text or new code:</strong> <code>u</code> (or{" "}
          <code>v</code> where supported).
        </li>
        <li>
          <strong>A tokenizer or parser:</strong> <code>y</code>.
        </li>
      </ul>
      <p>
        Paste your pattern and sample text into the{" "}
        <Link href="/tools/regex-tester/">regex tester</Link> to see the effect
        of each flag. It runs on your browser&apos;s own regex engine, so the
        result matches what your JavaScript code will do, and nothing you type
        is sent anywhere.
      </p>
    </GuideLayout>
  );
}
