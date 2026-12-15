import Link from "next/link";
import { GuideFaq } from "@/components/GuideFaq";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "url-encoding-explained";
const guide = getGuide(SLUG);

export const metadata = pageMetadata({
  title: guide.title,
  description: guide.description,
  path: `/guides/${SLUG}/`,
});

export default function Page() {
  return (
    <GuideLayout slug={SLUG}>
      <h2>Short answer: which function to use</h2>
      <p>
        For one query value or one path segment, use{" "}
        <code>encodeURIComponent(value)</code> in JavaScript, or{" "}
        <code>quote(value, safe=&quot;&quot;)</code> in Python. Never build a
        URL by concatenating a raw value into a query string, and never encode a
        value twice. Those two rules fix most URL encoding bugs.
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>You want to</th>
            <th>Use</th>
            <th>Produces</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Encode one query value</td>
            <td>
              <code>encodeURIComponent(v)</code>
            </td>
            <td>
              <code>%20</code> for a space
            </td>
          </tr>
          <tr>
            <td>Build a whole query string</td>
            <td>
              <code>new URLSearchParams(obj)</code>
            </td>
            <td>
              <code>+</code> for a space
            </td>
          </tr>
          <tr>
            <td>Encode one path segment</td>
            <td>
              <code>encodeURIComponent(v)</code>
            </td>
            <td>
              <code>/</code> becomes <code>%2F</code>
            </td>
          </tr>
          <tr>
            <td>Escape a whole URL</td>
            <td>
              <code>encodeURI(url)</code>
            </td>
            <td>
              Leaves <code>= &amp; / ?</code> alone
            </td>
          </tr>
        </tbody>
      </table>
      <p>The three answers people search for most often:</p>
      <ul>
        <li>
          <strong>
            Space: <code>%20</code> or <code>+</code>?
          </strong>{" "}
          <code>%20</code> in a path or a URL component. <code>+</code> means a
          space only in <code>application/x-www-form-urlencoded</code> data,
          such as an HTML form body. A literal plus sign must be sent as{" "}
          <code>%2B</code>, because most servers decode query strings the form
          way.
        </li>
        <li>
          <strong>Does a dash need encoding?</strong> No. The dash, underscore,
          dot and tilde (<code>- _ . ~</code>) are unreserved characters and no
          standard encoder touches them:{" "}
          <code>encodeURIComponent(&quot;my-file_name.v2&quot;)</code> returns
          the input unchanged.
        </li>
        <li>
          <strong>Why did my plus sign become a space?</strong> The value was
          sent unencoded and the server decoded the query string as form data.
          Encode it first: <code>encodeURIComponent(&quot;+1 555&quot;)</code>{" "}
          gives <code>%2B1%20555</code>.
        </li>
      </ul>
      <p>
        Paste any URL into the{" "}
        <Link href="/tools/url-encoder/">URL encoder</Link> to see every query
        parameter exactly as the server will decode it.
      </p>

      <h2>How percent-encoding works</h2>
      <p>
        Percent-encoding is how arbitrary text is made safe to put in a URL. The
        rules are short, but choosing the wrong function, encoding twice, or
        confusing <code>+</code> with a space causes some of the most persistent
        bugs in web development. This section gives the rules and shows the
        exact output of the common functions.
      </p>
      <p className="text-sm">
        Examples were run with Node.js 24.21, Python 3.9.6 and curl 8.7.1. Try
        any of them in the <Link href="/tools/url-encoder/">URL encoder</Link>.
      </p>
      <p>
        A URL may only contain a limited set of ASCII characters, and some of
        those — <code>: / ? # [ ] @ ! $ &amp; &apos; ( ) * + , ; =</code> — are{" "}
        <em>reserved</em> because they separate the parts of the URL. To include
        any other character, or a reserved character as data, the text is
        converted to UTF-8 bytes and each byte is written as <code>%</code>{" "}
        followed by two hexadecimal digits (RFC 3986).
      </p>
      <ul>
        <li>
          A space (byte <code>0x20</code>) becomes <code>%20</code>.
        </li>
        <li>
          <code>é</code> is two UTF-8 bytes, so it becomes <code>%C3%A9</code>.
        </li>
        <li>
          <code>€</code> is three bytes: <code>%E2%82%AC</code>. The emoji{" "}
          <code>👋</code> is four: <code>%F0%9F%91%8B</code>.
        </li>
      </ul>
      <p>
        Letters, digits and <code>- . _ ~</code> never need encoding. Hex digits
        are case-insensitive: <code>%2F</code> and <code>%2f</code> mean the
        same byte (curl, for example, writes lowercase).
      </p>

      <h3>Which characters get encoded</h3>
      <p>
        The three most common encoders agree on letters, digits and{" "}
        <code>- . _</code>, but not on everything else:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Character</th>
            <th>
              JavaScript <code>encodeURIComponent</code>
            </th>
            <th>
              <code>URLSearchParams</code> (form)
            </th>
            <th>
              Python <code>quote(s, safe=&quot;&quot;)</code>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>a space</td>
            <td>
              <code>%20</code>
            </td>
            <td>
              <code>+</code>
            </td>
            <td>
              <code>%20</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>-</code>
            </td>
            <td>
              <code>-</code>
            </td>
            <td>
              <code>-</code>
            </td>
            <td>
              <code>-</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>_</code>
            </td>
            <td>
              <code>_</code>
            </td>
            <td>
              <code>_</code>
            </td>
            <td>
              <code>_</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>.</code>
            </td>
            <td>
              <code>.</code>
            </td>
            <td>
              <code>.</code>
            </td>
            <td>
              <code>.</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>~</code>
            </td>
            <td>
              <code>~</code>
            </td>
            <td>
              <code>%7E</code>
            </td>
            <td>
              <code>~</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>!</code>
            </td>
            <td>
              <code>!</code>
            </td>
            <td>
              <code>%21</code>
            </td>
            <td>
              <code>%21</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>*</code>
            </td>
            <td>
              <code>*</code>
            </td>
            <td>
              <code>*</code>
            </td>
            <td>
              <code>%2A</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>&apos;</code>
            </td>
            <td>
              <code>&apos;</code>
            </td>
            <td>
              <code>%27</code>
            </td>
            <td>
              <code>%27</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>( )</code>
            </td>
            <td>
              <code>( )</code>
            </td>
            <td>
              <code>%28 %29</code>
            </td>
            <td>
              <code>%28 %29</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>&amp;</code>
            </td>
            <td>
              <code>%26</code>
            </td>
            <td>
              <code>%26</code>
            </td>
            <td>
              <code>%26</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>=</code>
            </td>
            <td>
              <code>%3D</code>
            </td>
            <td>
              <code>%3D</code>
            </td>
            <td>
              <code>%3D</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>?</code>
            </td>
            <td>
              <code>%3F</code>
            </td>
            <td>
              <code>%3F</code>
            </td>
            <td>
              <code>%3F</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>/</code>
            </td>
            <td>
              <code>%2F</code>
            </td>
            <td>
              <code>%2F</code>
            </td>
            <td>
              <code>%2F</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>#</code>
            </td>
            <td>
              <code>%23</code>
            </td>
            <td>
              <code>%23</code>
            </td>
            <td>
              <code>%23</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>+</code>
            </td>
            <td>
              <code>%2B</code>
            </td>
            <td>
              <code>%2B</code>
            </td>
            <td>
              <code>%2B</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>%</code>
            </td>
            <td>
              <code>%25</code>
            </td>
            <td>
              <code>%25</code>
            </td>
            <td>
              <code>%25</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>:</code>
            </td>
            <td>
              <code>%3A</code>
            </td>
            <td>
              <code>%3A</code>
            </td>
            <td>
              <code>%3A</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>@</code>
            </td>
            <td>
              <code>%40</code>
            </td>
            <td>
              <code>%40</code>
            </td>
            <td>
              <code>%40</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>é</code>
            </td>
            <td>
              <code>%C3%A9</code>
            </td>
            <td>
              <code>%C3%A9</code>
            </td>
            <td>
              <code>%C3%A9</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Output from Node.js 24.21.0 and Python 3.9.6. The dash, underscore and
        dot are never encoded by any of them, so a URL-encoded dash is just{" "}
        <code>-</code>. <code>encodeURIComponent</code> leaves{" "}
        <code>! * &apos; ( )</code> alone, and <code>URLSearchParams</code>{" "}
        writes a space as <code>+</code> and even encodes <code>~</code>. All of
        these are valid; a server that decodes correctly gets the same text
        back.
      </p>

      <h2>encodeURIComponent vs encodeURI</h2>
      <p>
        JavaScript has two built-in functions, and they are for different jobs.
        With the same input:
      </p>
      <pre tabIndex={0}>
        <code>{`const s = "price=10€ & tax/fee?";

encodeURIComponent(s); // "price%3D10%E2%82%AC%20%26%20tax%2Ffee%3F"
encodeURI(s);          // "price=10%E2%82%AC%20&%20tax/fee?"`}</code>
      </pre>
      <ul>
        <li>
          <strong>
            <code>encodeURIComponent</code>
          </strong>{" "}
          encodes everything except{" "}
          <code>A–Z a–z 0–9 - _ . ! ~ * &apos; ( )</code>. Use it for a single{" "}
          <em>value</em>: one query parameter, one path segment.
        </li>
        <li>
          <strong>
            <code>encodeURI</code>
          </strong>{" "}
          leaves reserved characters such as <code>= &amp; / ?</code> alone,
          because it assumes you are passing a <em>whole URL</em> whose
          structure is already correct. Use it only to escape spaces and
          non-ASCII characters in a complete URL.
        </li>
      </ul>
      <p>
        Using <code>encodeURI</code> on a value is a classic bug: in the output
        above, <code>&amp;</code> and <code>=</code> survive unencoded, so a
        server would read <code>tax/fee?</code> as a separate parameter.
      </p>

      <h2>Plus signs, spaces and form encoding</h2>
      <p>
        HTML forms and <code>URLSearchParams</code> use a slightly different
        format, <code>application/x-www-form-urlencoded</code>, where a space is
        written as <code>+</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`new URLSearchParams({ q: "price=10€ & tax/fee?" }).toString();
// "q=price%3D10%E2%82%AC+%26+tax%2Ffee%3F"`}</code>
      </pre>
      <p>
        That means the meaning of <code>+</code> depends on which decoder reads
        it:
      </p>
      <pre tabIndex={0}>
        <code>{`decodeURIComponent("a+b");                     // "a+b"  (plus stays a plus)
new URLSearchParams("q=a+b").get("q");         // "a b"  (plus is a space)
new URLSearchParams("q=a%2Bb").get("q");       // "a+b"`}</code>
      </pre>
      <p>
        Most servers decode query strings the form way, so a literal plus sign
        must be sent as <code>%2B</code>. If phone numbers like{" "}
        <code>+855…</code> or base64 values arrive with spaces in them,
        something put a raw <code>+</code> in the query string.
      </p>

      <h2>Encoding query parameters safely</h2>
      <p>
        Never concatenate raw values into a URL. This looks fine but silently
        loses data:
      </p>
      <pre tabIndex={0}>
        <code>{`const q = "tom & jerry";
new URL(\`https://api.example.com/search?q=\${q}\`).searchParams.get("q");
// "tom "   (the & started a new parameter)`}</code>
      </pre>
      <p>
        Let the <code>URL</code> API do the encoding instead. It encodes each
        value correctly, including the plus signs in <code>c++</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`const url = new URL("https://api.example.com/search");
url.searchParams.set("q", "red shoes & socks");
url.searchParams.set("tag", "c++");
url.href;
// "https://api.example.com/search?q=red+shoes+%26+socks&tag=c%2B%2B"`}</code>
      </pre>
      <p>
        For path segments, encode each segment separately with{" "}
        <code>encodeURIComponent</code>, so a slash inside a value cannot create
        an extra path level:
      </p>
      <pre tabIndex={0}>
        <code>{`"/files/" + encodeURIComponent("reports/2026 Q1.pdf");
// "/files/reports%2F2026%20Q1.pdf"`}</code>
      </pre>

      <h2>Double encoding</h2>
      <p>
        Encoding a value that is already encoded turns every <code>%</code> into{" "}
        <code>%25</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`encodeURIComponent(encodeURIComponent("café"));
// "caf%25C3%25A9"`}</code>
      </pre>
      <p>
        The server decodes once and receives the literal text{" "}
        <code>caf%C3%A9</code>. If you see <code>%25</code> in a URL, or search
        results stop matching for non-ASCII input, look for two layers that both
        encode — for example, your code calls <code>encodeURIComponent</code>{" "}
        and then an HTTP library encodes the parameters again. Encode in exactly
        one place, as close to the HTTP call as possible.
      </p>

      <h2>Decoding errors</h2>
      <p>
        JavaScript&apos;s decoders throw when a <code>%</code> is not followed
        by two hex digits, or when the bytes are not valid UTF-8:
      </p>
      <pre tabIndex={0}>
        <code>{`decodeURIComponent("100%");  // URIError: URI malformed
decodeURIComponent("%C3");   // URIError: URI malformed (incomplete UTF-8 sequence)`}</code>
      </pre>
      <p>
        Wrap decoding of untrusted input in <code>try</code>/<code>catch</code>.
        The <Link href="/tools/url-encoder/">URL encoder</Link> reports where
        the first malformed sequence is. Python is more forgiving, which can
        hide the problem:
      </p>
      <pre tabIndex={0}>
        <code>{`from urllib.parse import unquote
unquote("100%")   # '100%'
unquote("%C3")    # '\\ufffd'  (replacement character, no error)`}</code>
      </pre>

      <h2>The same operations in Python and curl</h2>
      <pre tabIndex={0}>
        <code>{`from urllib.parse import quote, quote_plus, urlencode

s = "price=10€ & tax/fee?"
quote(s)              # 'price%3D10%E2%82%AC%20%26%20tax/fee%3F'   (keeps "/" by default!)
quote(s, safe="")     # 'price%3D10%E2%82%AC%20%26%20tax%2Ffee%3F' (like encodeURIComponent)
quote_plus(s)         # 'price%3D10%E2%82%AC+%26+tax%2Ffee%3F'     (form style)
urlencode({"q": s, "tag": "c++"})
# 'q=price%3D10%E2%82%AC+%26+tax%2Ffee%3F&tag=c%2B%2B'`}</code>
      </pre>
      <p>
        Note that Python&apos;s <code>quote</code> leaves <code>/</code>{" "}
        unencoded unless you pass <code>safe=&quot;&quot;</code> — the same trap
        as <code>encodeURI</code>.
      </p>
      <pre tabIndex={0}>
        <code>{`# curl encodes a query value for you with -G and --data-urlencode
curl -G https://api.example.com/search --data-urlencode "q=price=10€ & tax/fee?"
# requests: https://api.example.com/search?q=price%3d10%e2%82%ac+%26+tax%2ffee%3f`}</code>
      </pre>

      <h2>Quick reference</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>You are encoding</th>
            <th>JavaScript</th>
            <th>Python</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>One query value or path segment</td>
            <td>
              <code>encodeURIComponent(v)</code>
            </td>
            <td>
              <code>quote(v, safe=&quot;&quot;)</code>
            </td>
          </tr>
          <tr>
            <td>A whole query string from key/value pairs</td>
            <td>
              <code>new URLSearchParams(obj).toString()</code>
            </td>
            <td>
              <code>urlencode(obj)</code>
            </td>
          </tr>
          <tr>
            <td>A complete URL with spaces or non-ASCII</td>
            <td>
              <code>new URL(str).href</code> or <code>encodeURI(str)</code>
            </td>
            <td>
              <code>
                quote(str, safe=&quot;:/?#[]@!$&amp;&apos;()*+,;=&quot;)
              </code>
            </td>
          </tr>
          <tr>
            <td>Decoding a query value</td>
            <td>
              <code>new URLSearchParams(qs).get(k)</code>
            </td>
            <td>
              <code>parse_qs(qs)</code> or <code>unquote_plus(v)</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        When a request behaves strangely, paste the full URL into the URL parser
        on the <Link href="/tools/url-encoder/">URL encoder</Link> page to see
        every query parameter exactly as the server will decode it. For the
        wider debugging workflow, see{" "}
        <Link href="/guides/how-to-debug-api-responses/">
          How to debug API responses
        </Link>
        .
      </p>
      <GuideFaq slug={SLUG} />
    </GuideLayout>
  );
}
