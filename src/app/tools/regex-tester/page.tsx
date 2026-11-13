import Link from "next/link";
import { RegexTester } from "@/components/tools/RegexTester";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { REGEX_EXAMPLES } from "@/lib/tools/regex";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("regex-tester");

const SYNTAX: [string, string][] = [
  [".", "Any character except a line break (any character with the s flag)"],
  [
    String.raw`\d  \w  \s`,
    "A digit, a word character [A-Za-z0-9_], whitespace",
  ],
  [String.raw`\D  \W  \S`, "The opposite of each of the above"],
  [
    "[abc]  [a-z]  [^0-9]",
    "One character from a set or range; ^ negates the set",
  ],
  [
    String.raw`\p{L}  \p{N}  \p{M}`,
    "A Unicode letter, number or mark (needs the u flag)",
  ],
  ["*  +  ?", "Zero or more, one or more, zero or one of the previous item"],
  ["{3}  {2,}  {2,5}", "Exactly 3, at least 2, between 2 and 5"],
  ["*?  +?  {2,5}?", "Lazy versions: match as little as possible"],
  ["^  $", "Start and end of the text (of each line with the m flag)"],
  [String.raw`\b  \B`, "A word boundary, and anything that is not one"],
  ["(…)", "A capture group, numbered from 1 by its opening parenthesis"],
  ["(?<name>…)", "A named capture group"],
  ["(?:…)", "A group that does not capture"],
  [String.raw`\1  \k<name>`, "A backreference: the same text a group matched"],
  ["a|b", "Either side of the bar"],
  ["(?=…)  (?!…)", "Lookahead: followed by, or not followed by"],
  ["(?<=…)  (?<!…)", "Lookbehind: preceded by, or not preceded by"],
];

export default function Page() {
  return (
    <ToolPage
      tool={getTool("regex-tester")}
      intro={
        <p>
          Test a regular expression against your own text and see every match
          highlighted, with its position and capture groups. Preview a replace
          before you put it in code. Patterns run on your browser&apos;s
          JavaScript engine, so the results match what <code>RegExp</code>,{" "}
          <code>match</code> and <code>replace</code> do in your app.
        </p>
      }
      privacy={
        <p>
          The pattern and text are matched in your browser, in a background
          worker on this page. Nothing is uploaded, logged, stored or put in the
          URL, so you can test against real log lines or data.
        </p>
      }
      docs={
        <>
          <h2>How to use the regex tester</h2>
          <ol>
            <li>
              Type the pattern without the surrounding slashes, for example{" "}
              <code>\d+</code>, not <code>/\d+/</code>.
            </li>
            <li>
              Tick the flags you need. <code>g</code> is on by default so you
              see every match.
            </li>
            <li>
              Paste the test text. Matches are highlighted and listed with their
              line, column, index range and capture groups.
            </li>
            <li>
              Type a replacement to preview the result of{" "}
              <code>text.replace(regex, replacement)</code>.
            </li>
          </ol>
          <p>
            <strong>Copy as /regex/</strong> gives a literal you can paste into
            JavaScript or TypeScript, with any <code>/</code> escaped. Use{" "}
            <strong>Copy pattern</strong> when you need the bare pattern, and
            remember that inside a normal string every backslash must be
            doubled: <code>new RegExp(&quot;\\d+&quot;, &quot;g&quot;)</code>.
          </p>

          <h2>Regex syntax quick reference</h2>
          <p>
            This tester uses JavaScript (ECMAScript) regular expressions. The
            table covers the parts you will use most often.
          </p>
          <div className="overflow-x-auto">
            <table tabIndex={0}>
              <thead>
                <tr>
                  <th>Syntax</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                {SYNTAX.map(([syntax, meaning]) => (
                  <tr key={syntax}>
                    <td className="whitespace-nowrap">
                      <code>{syntax}</code>
                    </td>
                    <td>{meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            To match a character that has a special meaning, such as{" "}
            <code>. * + ? ( ) [ ] {"{ }"} ^ $ | \ /</code>, put a backslash in
            front of it: <code>\.</code> matches a literal full stop.
          </p>

          <h2>Flags</h2>
          <ul>
            <li>
              <strong>
                <code>g</code> global
              </strong>{" "}
              finds every match. Without it, only the first match is found and{" "}
              <code>replace</code> changes only the first one.
            </li>
            <li>
              <strong>
                <code>i</code> ignore case
              </strong>{" "}
              makes <code>a</code> and <code>A</code> equal.
            </li>
            <li>
              <strong>
                <code>m</code> multiline
              </strong>{" "}
              makes <code>^</code> and <code>$</code> match at every line, not
              only at the start and end of the whole text.
            </li>
            <li>
              <strong>
                <code>s</code> dotAll
              </strong>{" "}
              lets <code>.</code> match line breaks too.
            </li>
            <li>
              <strong>
                <code>u</code> unicode
              </strong>{" "}
              treats emoji and other characters outside the Basic Multilingual
              Plane as one character, enables <code>\p{"{…}"}</code> classes,
              and turns unknown escapes such as <code>\-</code> outside a class
              into errors.
            </li>
            <li>
              <strong>
                <code>y</code> sticky
              </strong>{" "}
              only matches where the previous match ended, which is useful for
              tokenizers.
            </li>
          </ul>
          <p>
            JavaScript also has <code>d</code> (match indices) and{" "}
            <code>v</code> (an extended form of <code>u</code>). The tester does
            not offer them as checkboxes: <code>d</code> does not change what
            matches, and <code>v</code> was only added to browsers in 2023, so
            older ones reject it. Every flag, with tested examples, is covered
            in{" "}
            <Link href="/guides/javascript-regex-flags/">
              JavaScript regex flags explained
            </Link>
            .
          </p>

          <h2>Practical examples</h2>
          <p>
            Each example can be loaded into the tester with{" "}
            <strong>Load an example</strong>. The matches shown here are checked
            by the site&apos;s automated tests.
          </p>
          {REGEX_EXAMPLES.map((ex) => (
            <div key={ex.id}>
              <h3>{ex.title}</h3>
              <pre tabIndex={0}>
                <code>{`/${ex.pattern}/${ex.flags}`}</code>
              </pre>
              <p>
                Matches:{" "}
                {ex.expected.map((m, i) => (
                  <span key={i}>
                    {i > 0 && ", "}
                    <code>{JSON.stringify(m)}</code>
                  </span>
                ))}
                {ex.replacement !== undefined && (
                  <>
                    . Replacing with{" "}
                    <code>{JSON.stringify(ex.replacement)}</code> gives{" "}
                    <code>{JSON.stringify(ex.expectedReplaced)}</code>
                  </>
                )}
                .
              </p>
              <p>{ex.note}</p>
            </div>
          ))}

          <h3>When a regex is not enough</h3>
          <p>
            A regex checks the shape of text, not its meaning. It cannot tell
            whether an email inbox exists, whether 2027-02-31 is a real date or
            whether a URL responds. Use a parser for structured formats:{" "}
            <code>new URL()</code> for URLs, <code>JSON.parse</code> for JSON
            (the <Link href="/tools/json-formatter/">JSON Formatter</Link> shows
            exactly where it fails), and a date library or <code>Date</code>{" "}
            round-trip for dates. Never parse HTML with a regex.
          </p>

          <h2>Using the result in JavaScript</h2>
          <pre tabIndex={0}>
            <code>{`const re = /(?<year>\\d{4})-(?<month>\\d{2})/g;
const text = "2026-10 and 2027-01";

for (const m of text.matchAll(re)) {
  console.log(m.index, m[0], m.groups.year);
}
// 0 2026-10 2026
// 12 2027-01 2027

text.replace(re, "$<month>/$<year>"); // "10/2026 and 01/2027"`}</code>
          </pre>
          <p>
            <code>matchAll</code> requires the <code>g</code> flag and throws a{" "}
            <code>TypeError</code> without it. In the replacement string,{" "}
            <code>$1</code> or <code>$&lt;name&gt;</code> inserts a group,{" "}
            <code>$&amp;</code> the whole match, and <code>$$</code> a literal
            dollar sign.
          </p>

          <h2>Common mistakes</h2>
          <ul>
            <li>
              <strong>Forgetting anchors.</strong> <code>\d{"{4}"}</code>{" "}
              matches inside <code>123456</code>. Use <code>^\d{"{4}"}$</code>{" "}
              to require the whole input, or <code>\b</code> for whole words.
            </li>
            <li>
              <strong>Greedy quantifiers.</strong> <code>&lt;.+&gt;</code> on{" "}
              <code>&lt;b&gt;x&lt;/b&gt;</code> matches the whole string. Use
              the lazy <code>&lt;.+?&gt;</code> or a negated class{" "}
              <code>&lt;[^&gt;]+&gt;</code>.
            </li>
            <li>
              <strong>An unescaped dot.</strong> <code>example.com</code> also
              matches <code>exampleXcom</code>. Write <code>example\.com</code>.
            </li>
            <li>
              <strong>Reusing a global regex with test().</strong> A regex with{" "}
              <code>g</code> or <code>y</code> remembers <code>lastIndex</code>,
              so calling <code>re.test()</code> twice on the same string can
              return <code>true</code> then <code>false</code>. Drop the flag
              for <code>test()</code> or reset <code>lastIndex</code> to 0.
            </li>
            <li>
              <strong>Single backslashes in strings.</strong>{" "}
              <code>new RegExp(&quot;\d&quot;)</code> is the pattern{" "}
              <code>d</code>, because the string drops the backslash. Write{" "}
              <code>&quot;\\d&quot;</code> or use a literal.
            </li>
            <li>
              <strong>
                <code>\w</code> and <code>\b</code> are ASCII only.
              </strong>{" "}
              They do not treat <code>é</code> or Khmer letters as word
              characters, even with the <code>u</code> flag. Use{" "}
              <code>
                [\p{"{L}"}\p{"{M}"}]
              </code>{" "}
              with <code>u</code>.
            </li>
          </ul>

          <h2>Troubleshooting error messages</h2>
          <p>
            Errors come from your browser, so the wording differs a little
            between Chrome, Firefox and Safari. These are Chrome&apos;s.
          </p>
          <ul>
            <li>
              <strong>Unterminated group</strong>: a <code>(</code> has no
              matching <code>)</code>. Escape it as <code>\(</code> if you meant
              a literal bracket.
            </li>
            <li>
              <strong>Nothing to repeat</strong>: a quantifier has nothing
              before it, as in <code>*abc</code> or <code>a**</code>. It also
              appears for possessive quantifiers like <code>a++</code>, which
              JavaScript does not support.
            </li>
            <li>
              <strong>Invalid group</strong>: usually syntax from another
              flavor, such as atomic groups <code>(?&gt;…)</code>, or{" "}
              <code>(?P&lt;name&gt;…)</code> from Python. JavaScript uses{" "}
              <code>(?&lt;name&gt;…)</code>.
            </li>
            <li>
              <strong>Invalid escape</strong>: with the <code>u</code> flag,
              escapes that mean nothing (like <code>\-</code> outside a
              character class) are errors. Remove the backslash or the flag.
            </li>
            <li>
              <strong>Range out of order in character class</strong>: a range
              such as <code>[z-a]</code> goes backwards. To include a literal{" "}
              <code>-</code>, put it first or last: <code>[a-z-]</code>.
            </li>
            <li>
              <strong>Duplicate capture group name</strong>: two groups have the
              same <code>(?&lt;name&gt;…)</code>. Rename one.
            </li>
            <li>
              <strong>Stopped after 2 seconds</strong>: this tester&apos;s own
              message, explained below.
            </li>
          </ul>

          <h2>Slow patterns and limits</h2>
          <p>
            Some patterns take exponential time when the text almost matches.
            The classic case is a repeated group that contains a repeat, such as{" "}
            <code>(a+)+$</code> against thirty <code>a</code> characters
            followed by a <code>b</code>, which takes several seconds even on a
            fast computer. This is called catastrophic backtracking, and on a
            server it can be used for a denial-of-service attack (ReDoS).
          </p>
          <p>
            A running JavaScript regex cannot be interrupted, so this tester
            runs it in a Web Worker and stops the worker after 2 seconds. The
            page stays usable, and you see a message instead of a frozen tab.
            The tester also warns when a pattern has the nested-repeat shape.
            That warning is a heuristic: it can miss slow patterns, such as
            overlapping alternatives like <code>(a|a)*</code>, and finishing
            within 2 seconds on your sample does not prove a pattern is safe on
            longer input.
          </p>
          <p>
            Test text is limited to 200,000 characters. The first 1,000 matches
            are highlighted and listed (the table shows the first 200), while
            the replacement preview always covers every match.
          </p>

          <h2>What JavaScript regex does not support</h2>
          <p>
            Patterns copied from PCRE (PHP), Python, Java or .NET may need
            changes. JavaScript has no possessive quantifiers (<code>a++</code>
            ), atomic groups (<code>(?&gt;…)</code>), recursion, conditionals,{" "}
            <code>\A</code> / <code>\Z</code> anchors or the <code>x</code>{" "}
            (free-spacing) flag. Lookbehind, named groups, Unicode property
            escapes and inline modifiers such as <code>(?i:…)</code> are part of
            current JavaScript, but older browsers may lack the newest of them.
            Use <code>^</code> and <code>$</code> without the <code>m</code>{" "}
            flag in place of <code>\A</code> and <code>\z</code>.
          </p>

          <h2>FAQ</h2>
          <h3>Why does my regex only find one match?</h3>
          <p>
            The <code>g</code> flag is off. Without it, JavaScript stops at the
            first match, and <code>replace</code> changes only that one.
          </p>
          <h3>Why does my pattern work in Python or PHP but fail here?</h3>
          <p>
            Each language has its own regex flavor. Check the list of
            unsupported features above; named groups are the most common
            difference (<code>(?P&lt;name&gt;…)</code> in Python).
          </p>
          <h3>Why doesn&apos;t . match a new line?</h3>
          <p>
            By default <code>.</code> excludes line breaks. Turn on the{" "}
            <code>s</code> flag, or use <code>[\s\S]</code>.
          </p>
          <h3>Can I validate an email address with a regex?</h3>
          <p>
            Only its rough shape. The full address grammar is too loose to be
            useful, and a valid-looking address may not exist. Check the shape,
            then send a confirmation email.
          </p>
          <h3>Do the match positions count characters or bytes?</h3>
          <p>
            The index range is in UTF-16 code units, exactly as{" "}
            <code>match.index</code> reports it, so an emoji counts as 2. The
            line and column count each emoji as one character.
          </p>
          <h3>Is my text sent anywhere?</h3>
          <p>
            No. Matching happens on your device, and nothing is saved when you
            leave the page. The <Link href="/privacy/">privacy policy</Link>{" "}
            covers the rest of the site.
          </p>

          <h2>Related tools</h2>
          <p>
            Escape a value for a query string with the{" "}
            <Link href="/tools/url-encoder/">URL encoder</Link> before matching
            it in a URL, and use the{" "}
            <Link href="/tools/json-formatter/">JSON formatter</Link> to read
            structured log lines instead of picking them apart with a regex.
            Epoch numbers you find in logs can be read with the{" "}
            <Link href="/tools/timestamp-converter/">
              Unix timestamp converter
            </Link>
            .
          </p>
        </>
      }
    >
      <RegexTester />
    </ToolPage>
  );
}
