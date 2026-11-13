import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "flutter-json-type-errors";
const guide = getGuide(SLUG);

export const metadata = pageMetadata({
  title: guide.title,
  // The exact error text is what people search for; a site-name suffix
  // would push it past the length search results show.
  absoluteTitle: true,
  description: guide.description,
  path: `/guides/${SLUG}/`,
});

export default function Page() {
  return (
    <GuideLayout slug={SLUG}>
      <h2>
        Short answer: &apos;String&apos; is not a subtype of type
        &apos;Map&lt;String, dynamic&gt;&apos;
      </h2>
      <p>
        A value holding JSON <em>text</em> reached code that expects a decoded
        map. It happens when the value is typed <code>dynamic</code>, for
        example a field that the API sends as a string containing JSON:
      </p>
      <pre tabIndex={0}>
        <code>{`final envelope = jsonDecode(r'{"user": "{\\"id\\": 1}"}') as Map<String, dynamic>;

User.fromJson(envelope['user']);
// _TypeError: type 'String' is not a subtype of type 'Map<String, dynamic>'

User.fromJson(jsonDecode(envelope['user']) as Map<String, dynamic>); // works`}</code>
      </pre>
      <p>
        The fix is to call <code>jsonDecode</code> on the text first. If the
        value is typed <code>String</code>, such as <code>response.body</code>{" "}
        from the <code>http</code> package, Dart rejects{" "}
        <code>User.fromJson(response.body)</code> at compile time instead (
        <code>
          The argument type &apos;String&apos; can&apos;t be assigned to the
          parameter type &apos;Map&lt;String, dynamic&gt;&apos;
        </code>
        ). If the whole response body is a JSON string that itself contains
        JSON, the server double-encoded it; section 8 below has the workaround.
        Checked on Dart 3.13.7.
      </p>

      <p>
        Paste the response into the{" "}
        <Link href="/tools/json-formatter/">JSON Formatter</Link> to check its
        shape. Check that the decoded value is a map before passing it to
        <code>fromJson</code>. If the formatter shows quoted text with escaped
        quotes, the value is still a string containing JSON.
      </p>

      <p>
        <code>jsonDecode</code> returns <code>dynamic</code>. Dart only checks
        the real type when your code casts or assigns that value, so a mismatch
        between your model and the actual API response shows up as a{" "}
        <code>_TypeError</code> at runtime, not as a compile error. This guide
        lists the messages you are most likely to see, what each one means and
        how to fix it.
      </p>
      <p>
        Every message below was produced by running the code on Dart 3.13.5 (the
        Dart VM, which is what Flutter uses on Android, iOS and desktop in debug
        mode). Flutter web compiles to JavaScript and may word the same errors
        differently. Older SDKs printed{" "}
        <code>_InternalLinkedHashMap&lt;String, dynamic&gt;</code> where newer
        ones print <code>_Map&lt;String, dynamic&gt;</code> [not re-tested
        here]; the cause and fix are the same.
      </p>

      <h2>Quick lookup</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Message</th>
            <th>Usual cause</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>
                &apos;_Map&lt;String, dynamic&gt;&apos; is not a subtype of type
                &apos;List&lt;dynamic&gt;&apos;
              </code>
            </td>
            <td>The response is an object; the list is inside a key</td>
          </tr>
          <tr>
            <td>
              <code>
                &apos;List&lt;dynamic&gt;&apos; is not a subtype of type
                &apos;Map&lt;String, dynamic&gt;&apos;
              </code>
            </td>
            <td>The response is a list, not a single object</td>
          </tr>
          <tr>
            <td>
              <code>
                &apos;List&lt;dynamic&gt;&apos; is not a subtype of type
                &apos;List&lt;String&gt;&apos;
              </code>
            </td>
            <td>Casting a decoded list directly to a typed list</td>
          </tr>
          <tr>
            <td>
              <code>
                &apos;int&apos; is not a subtype of type &apos;double&apos;
              </code>
            </td>
            <td>
              A whole number such as <code>10</code> in a <code>double</code>{" "}
              field
            </td>
          </tr>
          <tr>
            <td>
              <code>
                &apos;Null&apos; is not a subtype of type &apos;String&apos;
              </code>
            </td>
            <td>A missing key or a JSON null in a non-nullable field</td>
          </tr>
          <tr>
            <td>
              <code>
                &apos;String&apos; is not a subtype of type &apos;int&apos;
              </code>
            </td>
            <td>
              The API sends numbers as strings, such as{" "}
              <code>&quot;42&quot;</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>
                &apos;String&apos; is not a subtype of type &apos;Map&lt;String,
                dynamic&gt;&apos;
              </code>
            </td>
            <td>The body was not decoded, or was encoded twice</td>
          </tr>
          <tr>
            <td>
              <code>FormatException: Unexpected character</code>
            </td>
            <td>
              The text is not JSON: HTML, a Dart <code>Map.toString()</code> log
              or an empty body
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        The fastest way to find which case you have is to look at the real
        response. Print <code>response.body</code>, paste it into the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link> and compare
        its shape with what your model expects.
      </p>

      <h2>
        1. &apos;_Map&lt;String, dynamic&gt;&apos; is not a subtype of type
        &apos;List&lt;dynamic&gt;&apos;
      </h2>
      <pre tabIndex={0}>
        <code>{`final List<dynamic> users = jsonDecode(response.body);
// _TypeError: type '_Map<String, dynamic>' is not a subtype of type 'List<dynamic>'`}</code>
      </pre>
      <p>
        Your code expects a JSON array, but the API returned an object. Many
        APIs wrap lists in an envelope such as{" "}
        <code>{`{"data": [...], "total": 42}`}</code>. Decode the object first,
        then read the list from its key:
      </p>
      <pre tabIndex={0}>
        <code>{`final decoded = jsonDecode(response.body) as Map<String, dynamic>;
final users = (decoded['data'] as List<dynamic>)
    .map((e) => User.fromJson(e as Map<String, dynamic>))
    .toList();`}</code>
      </pre>

      <h2>
        2. &apos;List&lt;dynamic&gt;&apos; is not a subtype of type
        &apos;Map&lt;String, dynamic&gt;&apos;
      </h2>
      <pre tabIndex={0}>
        <code>{`final Map<String, dynamic> user = jsonDecode(response.body);
// _TypeError: type 'List<dynamic>' is not a subtype of type 'Map<String, dynamic>'`}</code>
      </pre>
      <p>
        The opposite case: the endpoint returns an array (even one with a single
        item) and the code expects one object. Decode as a list and map each
        item, or take the first item if that is really what you want:
      </p>
      <pre tabIndex={0}>
        <code>{`final list = jsonDecode(response.body) as List<dynamic>;
final first = list.first as Map<String, dynamic>;`}</code>
      </pre>

      <h2>
        3. &apos;List&lt;dynamic&gt;&apos; is not a subtype of type
        &apos;List&lt;String&gt;&apos;
      </h2>
      <pre tabIndex={0}>
        <code>{`final tags = json['tags'] as List<String>;
// _TypeError: type 'List<dynamic>' is not a subtype of type 'List<String>' in type cast`}</code>
      </pre>
      <p>
        <code>jsonDecode</code> always creates <code>List&lt;dynamic&gt;</code>,
        even when every element is a string. A cast with <code>as</code> checks
        the list&apos;s own type, not its contents, so it fails. Convert the
        list instead:
      </p>
      <pre tabIndex={0}>
        <code>{`// Copies the list and checks every element now.
final tags = List<String>.from(json['tags'] as List);

// A lazy view: a wrong element only fails when it is read.
final tags2 = (json['tags'] as List<dynamic>).cast<String>();`}</code>
      </pre>
      <p>
        The same rule applies to lists of objects. Assigning to{" "}
        <code>List&lt;Map&lt;String, dynamic&gt;&gt;</code> fails with{" "}
        <code>
          type &apos;List&lt;dynamic&gt;&apos; is not a subtype of type
          &apos;List&lt;Map&lt;String, dynamic&gt;&gt;&apos;
        </code>
        ; use <code>.cast&lt;Map&lt;String, dynamic&gt;&gt;()</code> or map each
        item through <code>fromJson</code>.
      </p>

      <h2>4. &apos;int&apos; is not a subtype of type &apos;double&apos;</h2>
      <pre tabIndex={0}>
        <code>{`final price = json['price'] as double;   // JSON: {"price": 10}
// _TypeError: type 'int' is not a subtype of type 'double' in type cast`}</code>
      </pre>
      <p>
        JSON has a single number type. Dart decodes <code>10</code> as an{" "}
        <code>int</code> and <code>10.5</code> as a <code>double</code>, so a
        field that is usually fractional breaks the first time the server sends
        a whole number. Cast to <code>num</code> and convert:
      </p>
      <pre tabIndex={0}>
        <code>{`final price = (json['price'] as num).toDouble();`}</code>
      </pre>
      <p>
        <strong>On Flutter web this error can stay hidden.</strong> Compiled to
        JavaScript, every number is a JavaScript number, so the same cast
        succeeds in Chrome and only fails on Android, iOS or desktop. Large
        integer IDs are also rounded:
      </p>
      <pre tabIndex={0}>
        <code>{`final json = jsonDecode('{"price": 1, "rate": 1.0, "id": 9007199254740993}');

json['price'] as double;  // VM: throws; JavaScript: 1
json['rate'] is int;      // VM: false;  JavaScript: true
json['id'];               // VM: 9007199254740993; JavaScript: 9007199254740992`}</code>
      </pre>
      <p>
        Run model tests with plain <code>flutter test</code>, which uses the
        Dart VM, not only in the browser, and ask for IDs above 2<sup>53</sup>{" "}
        as strings. Checked with Dart 3.13.5 on the VM and with{" "}
        <code>dart compile js</code> run in Node.js; WebAssembly builds were not
        checked.
      </p>

      <h2>5. &apos;Null&apos; is not a subtype of type &apos;String&apos;</h2>
      <pre tabIndex={0}>
        <code>{`final name = json['name'] as String;   // JSON: {"id": 1}
// _TypeError: type 'Null' is not a subtype of type 'String' in type cast`}</code>
      </pre>
      <p>
        Reading a key that is missing from a <code>Map</code> returns{" "}
        <code>null</code>, and so does a key whose value is JSON{" "}
        <code>null</code>. Decide which fields can really be absent, make them
        nullable in the model, or supply a default:
      </p>
      <pre tabIndex={0}>
        <code>{`final email = json['email'] as String?;        // nullable field
final name = json['name'] as String? ?? '';    // default value`}</code>
      </pre>
      <p>
        If the field should always be present, a default can hide a backend bug.
        In that case keep the strict cast and fix the data, or throw an error
        that names the field.
      </p>

      <h2>6. &apos;String&apos; is not a subtype of type &apos;int&apos;</h2>
      <pre tabIndex={0}>
        <code>{`final id = json['id'] as int;   // JSON: {"id": "42"}
// _TypeError: type 'String' is not a subtype of type 'int' in type cast`}</code>
      </pre>
      <p>
        Some APIs send IDs and amounts as strings, often to avoid precision loss
        in JavaScript clients. If the API does this consistently, model the
        field as a <code>String</code>. If it mixes both forms, accept both:
      </p>
      <pre tabIndex={0}>
        <code>{`final raw = json['id'];
final id = raw is String ? int.parse(raw) : raw as int;`}</code>
      </pre>
      <p>
        Use <code>int.tryParse</code> instead of <code>int.parse</code> when an
        invalid value should become <code>null</code> rather than throw a{" "}
        <code>FormatException</code>.
      </p>

      <h2>7. Map&lt;String, dynamic&gt; vs Map&lt;String, String&gt;</h2>
      <pre tabIndex={0}>
        <code>{`final headers = json['headers'] as Map<String, String>;
// _TypeError: type '_Map<String, dynamic>' is not a subtype of type 'Map<String, String>' in type cast`}</code>
      </pre>
      <p>
        Nested objects are decoded as <code>Map&lt;String, dynamic&gt;</code>,
        just like lists are <code>List&lt;dynamic&gt;</code>. Copy the map into
        the type you need:
      </p>
      <pre tabIndex={0}>
        <code>{`final headers = Map<String, String>.from(json['headers'] as Map);`}</code>
      </pre>

      <h2>
        8. &apos;String&apos; is not a subtype of type &apos;Map&lt;String,
        dynamic&gt;&apos;
      </h2>
      <p>
        You passed a string where a decoded map was expected. There are two
        common causes:
      </p>
      <ul>
        <li>
          Passing JSON text held in a <code>dynamic</code> value to{" "}
          <code>fromJson</code> without <code>jsonDecode</code> first. (A value
          typed <code>String</code>, such as <code>response.body</code>, is
          rejected at compile time instead.)
        </li>
        <li>
          Double-encoded JSON: the server returned a JSON string that itself
          contains JSON, such as <code>{`"{\\"id\\": 1}"`}</code>. One{" "}
          <code>jsonDecode</code> call gives you a <code>String</code>, not a
          map.
        </li>
      </ul>
      <p>
        The real fix for double encoding is on the server. As a client-side
        workaround, decode a second time when the first result is a string:
      </p>
      <pre tabIndex={0}>
        <code>{`Object? value = jsonDecode(response.body);
if (value is String) value = jsonDecode(value);
final json = value as Map<String, dynamic>;`}</code>
      </pre>

      <h2>9. FormatException: Unexpected character</h2>
      <p>
        A <code>FormatException</code> comes from <code>jsonDecode</code> itself
        and means the text is not valid JSON. The message shows the input and a
        caret under the problem. Three inputs cause most of them:
      </p>
      <pre tabIndex={0}>
        <code>{`jsonDecode('<!DOCTYPE html><html>');
// FormatException: Unexpected character (at character 1)

jsonDecode('{name: Ada, id: 1}');
// FormatException: Unexpected character (at character 2)

jsonDecode('');
// FormatException: Unexpected end of input (at character 1)`}</code>
      </pre>
      <ul>
        <li>
          <strong>HTML</strong> at character 1 means the server returned an
          error page, a login redirect or a proxy message. Check{" "}
          <code>response.statusCode</code> before decoding.
        </li>
        <li>
          <strong>
            <code>{`{name: Ada, id: 1}`}</code>
          </strong>{" "}
          is what <code>print(map)</code> outputs. It is Dart&apos;s{" "}
          <code>Map.toString()</code>, not JSON. Use{" "}
          <code>jsonEncode(map)</code> when you log data you want to reuse. If
          all you have is the log line, the{" "}
          <Link href="/tools/json-formatter/">JSON formatter</Link>&apos;s
          repair option converts Dart map output back into JSON in your browser.
          Check the result: unquoted values that look like numbers or{" "}
          <code>true</code>/<code>false</code> become those types.
        </li>
        <li>
          <strong>An empty body</strong> usually comes with a{" "}
          <code>204 No Content</code> status or a failed request. Check for an
          empty body before decoding.
        </li>
      </ul>
      <p>
        For other syntax problems, such as trailing commas or single quotes, see{" "}
        <Link href="/guides/common-json-errors/">common JSON errors</Link>.
      </p>

      <h2>Preventing these errors</h2>
      <ul>
        <li>
          Colours often arrive as hex strings such as{" "}
          <code>&quot;#1E88E5&quot;</code>, not as a <code>Color</code>. The{" "}
          <Link href="/tools/flutter-color/">Flutter Color converter</Link>{" "}
          explains the alpha-first <code>0xAARRGGBB</code> order and has a
          tested hex parsing helper.
        </li>
        <li>
          Dates arrive as strings or Unix numbers, never as{" "}
          <code>DateTime</code>. See{" "}
          <Link href="/guides/flutter-datetime-json/">
            parse DateTime from JSON
          </Link>{" "}
          for <code>FormatException: Invalid date format</code> and timestamps
          that land in 1970.
        </li>
        <li>
          Generate models from a real response rather than writing casts by
          hand. The <Link href="/tools/json-to-dart/">JSON to Dart</Link>{" "}
          generator builds typed lists, makes fields nullable when they are
          missing or null in some items, reads decimals with{" "}
          <code>(… as num).toDouble()</code>, and runs in your browser. The{" "}
          <Link href="/guides/json-to-dart-null-safety/">
            JSON to Dart models with null safety
          </Link>{" "}
          guide shows how to choose required and nullable fields from your
          samples. For code generation with json_serializable or freezed, see{" "}
          <Link href="/guides/flutter-json-serialization/">
            Flutter JSON serialization
          </Link>
          .
        </li>
        <li>
          Use Dart 3 pattern matching to check the shape and types in one step,
          with no cast that can throw:
          <pre tabIndex={0}>
            <code>{`if (json case {'id': int id, 'name': String name}) {
  return User(id: id, name: name);
}
throw FormatException('Unexpected user JSON: $json');`}</code>
          </pre>
        </li>
        <li>
          When an endpoint starts failing after a backend change, save an old
          and a new response and compare them with the{" "}
          <Link href="/tools/json-diff/">JSON diff</Link> tool. Type changes
          such as <code>10</code> → <code>&quot;10&quot;</code> are listed
          separately from value changes.
        </li>
        <li>
          For the wider debugging workflow (status codes, headers, auth), see{" "}
          <Link href="/guides/how-to-debug-api-responses/">
            how to debug API responses
          </Link>
          .
        </li>
      </ul>
    </GuideLayout>
  );
}
