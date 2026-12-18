import { UrlEncoder } from "@/components/tools/UrlEncoder";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("url-encoder");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("url-encoder")}
      intro={
        <p>
          Percent-encode or decode text using the same rules as
          JavaScript&apos;s built-in functions, and break a URL into its parts
          with every query parameter decoded.
        </p>
      }
      privacy={
        <p>
          Encoding, decoding and URL parsing run in your browser using standard
          JavaScript APIs. Nothing you enter is uploaded, logged or stored by
          this site, and the URL parser never requests the URL.
        </p>
      }
      docs={
        <>
          <h2>How to use the URL encoder</h2>
          <ol>
            <li>
              Pick the direction: <strong>Encode</strong> turns text into its
              escaped form, <strong>Decode</strong> turns it back.
            </li>
            <li>
              Pick the mode. <strong>Component</strong> is for a single query
              value or path segment, <strong>Full URI</strong> is for a whole
              URL, and <strong>Form (+)</strong> matches what an HTML form
              submits. The table further down shows what each one does to the
              same text.
            </li>
            <li>
              Paste the text. The result appears as you type, and the
              <strong>Example</strong> button fills in a sample with a space, an
              ampersand and a non-ASCII character, which is where the three
              modes differ.
            </li>
            <li>
              To read a URL instead, paste it into the URL parser below. It
              splits the URL into its parts and shows every query parameter
              already decoded, including repeated ones such as{" "}
              <code>tags=food&amp;tags=coffee</code>.
            </li>
          </ol>
          <p>
            The rule that solves most bugs: encode each value separately with
            the component mode, then assemble the URL. Encoding a whole URL with
            the full-URI mode leaves <code>&amp;</code> and <code>=</code>{" "}
            alone, which breaks the query string.
          </p>

          <h2>What URL encoding is</h2>
          <p>
            URLs may only contain a limited set of ASCII characters, and some
            characters such as <code>?</code>, <code>&amp;</code>,{" "}
            <code>=</code> and <code>#</code> have structural meaning.
            Percent-encoding (RFC 3986) represents any other byte as{" "}
            <code>%</code> followed by two hexadecimal digits. Text is first
            converted to UTF-8, so a non-ASCII character becomes several
            escapes: <code>é</code> → <code>%C3%A9</code>.
          </p>

          <h2>Which mode should I use?</h2>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>Mode</th>
                <th>Use it for</th>
                <th>
                  Example: <code>a b&amp;c/é</code>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Component</td>
                <td>A single query value, path segment or fragment.</td>
                <td>
                  <code>a%20b%26c%2F%C3%A9</code>
                </td>
              </tr>
              <tr>
                <td>Full URI</td>
                <td>
                  A complete URL that already has the right structure but
                  contains spaces or non-ASCII text.
                </td>
                <td>
                  <code>a%20b&amp;c/%C3%A9</code>
                </td>
              </tr>
              <tr>
                <td>Form (+)</td>
                <td>
                  HTML form bodies and query strings built with{" "}
                  <code>URLSearchParams</code> (
                  <code>application/x-www-form-urlencoded</code>).
                </td>
                <td>
                  <code>a+b%26c%2F%C3%A9</code>
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            The most common bug is using the full-URI mode (or{" "}
            <code>encodeURI</code>) on a query value: characters like{" "}
            <code>&amp;</code> and <code>=</code> are left alone and break the
            query string. Encode each value separately with the component mode,
            then assemble the URL.
          </p>

          <h2>Plus signs and spaces</h2>
          <p>
            In form encoding a space is written as <code>+</code>, and a literal
            plus sign as <code>%2B</code>. In ordinary percent-encoding{" "}
            <code>+</code> is just a plus sign. If decoded text shows{" "}
            <code>+</code> where you expected spaces, switch to the Form mode;
            if real plus signs turn into spaces (a common problem with phone
            numbers and base64 values in query strings), the sender used the
            wrong encoding.
          </p>

          <h2>Decoding errors</h2>
          <p>
            Decoding fails when a <code>%</code> is not followed by two hex
            digits, or when the escaped bytes are not valid UTF-8 (for example a
            lone <code>%C3</code>). The tool shows where the first bad sequence
            is. Strings encoded in a legacy charset such as Latin-1 cannot be
            decoded as UTF-8.
          </p>

          <h2>Characters that must be escaped</h2>
          <p>
            Any character that has structural meaning in a URL breaks the URL
            when it appears inside a value, and has to be percent-encoded. The
            table lists the ones that cause the most bugs, with their escapes
            (all verified in this tool&apos;s component mode):
          </p>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>Character</th>
                <th>Meaning in a URL</th>
                <th>Escape</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>?</code>
                </td>
                <td>Starts the query string</td>
                <td>
                  <code>%3F</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>&amp;</code>
                </td>
                <td>Separates query parameters</td>
                <td>
                  <code>%26</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>=</code>
                </td>
                <td>Separates a parameter name from its value</td>
                <td>
                  <code>%3D</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>#</code>
                </td>
                <td>Starts the fragment; the rest never reaches a server</td>
                <td>
                  <code>%23</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>+</code>
                </td>
                <td>Space in form encoding; a literal plus elsewhere</td>
                <td>
                  <code>%2B</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>%</code>
                </td>
                <td>Introduces every escape above</td>
                <td>
                  <code>%25</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>/</code>
                </td>
                <td>Separates path segments</td>
                <td>
                  <code>%2F</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>space</code>
                </td>
                <td>Not allowed raw in a URL</td>
                <td>
                  <code>%20</code> (<code>+</code> in form mode)
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            Which characters JavaScript&apos;s two encoders leave alone is the
            other common trap: <code>encodeURI</code> keeps every reserved URL
            character (<code>:/?#[]@!$&amp;&apos;()*+,;=</code>) so a full URL
            stays a URL, while <code>encodeURIComponent</code> escapes all of
            them except <code>-_.!~*&apos;()</code>. The full-URI mode here
            behaves like <code>encodeURI</code> and the component mode like{" "}
            <code>encodeURIComponent</code>.
          </p>

          <h2>Encoding in code</h2>
          <pre tabIndex={0}>
            <code>{`// JavaScript
encodeURIComponent("a b&c");             // "a%20b%26c"
new URLSearchParams({ q: "a b&c" }).toString(); // "q=a+b%26c"

# Python
from urllib.parse import quote, urlencode
quote("a b&c", safe="")                  # 'a%20b%26c'
urlencode({"q": "a b&c"})                # 'q=a+b%26c'`}</code>
          </pre>
        </>
      }
    >
      <UrlEncoder />
    </ToolPage>
  );
}
