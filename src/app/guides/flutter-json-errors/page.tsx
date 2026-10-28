import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "flutter-json-errors";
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
        Almost every Flutter app that talks to an API eventually hits one of two
        errors: a <code>_TypeError</code> that says one type{" "}
        <em>is not a subtype of</em> another, or a <code>FormatException</code>{" "}
        from <code>jsonDecode</code>. The first means the JSON parsed but has a
        different shape than your code expected. The second means the text was
        not valid JSON at all. This guide shows each message, why it happens and
        how to fix it.
      </p>
      <p>
        Every error message and code sample below was run on Dart 3.13.5 (Dart
        VM, as used by Flutter debug builds on Android, iOS and desktop), and
        the fixes pass <code>dart analyze</code> with the recommended lints.
        Flutter web compiles to JavaScript, so the wording there can differ.
      </p>

      <h2>Why these errors happen</h2>
      <p>
        <code>jsonDecode</code> returns <code>dynamic</code>. Objects become{" "}
        <code>Map&lt;String, dynamic&gt;</code> and arrays become{" "}
        <code>List&lt;dynamic&gt;</code>, never a more specific type such as{" "}
        <code>List&lt;String&gt;</code>. Because the result is{" "}
        <code>dynamic</code>, the compiler lets you assign it to any type, and
        the check happens at runtime instead. When the real value does not
        match, you get{" "}
        <code>type &apos;X&apos; is not a subtype of type &apos;Y&apos;</code>.
        Read it as: &quot;the value is an X, but the code needed a Y&quot;.
      </p>
      <p>
        The internal class name in the message, <code>_Map</code> here, has
        changed between Dart versions, so older posts may show{" "}
        <code>_InternalLinkedHashMap&lt;String, dynamic&gt;</code> for the same
        problem. The fix is the same.
      </p>

      <h2>
        1. List&lt;dynamic&gt; is not a subtype of type Map&lt;String,
        dynamic&gt;
      </h2>
      <pre>
        <code>{`final json = jsonDecode('[{"name":"Ada"}]') as Map<String, dynamic>;

// _TypeError: type 'List<dynamic>' is not a subtype of type
// 'Map<String, dynamic>' in type cast`}</code>
      </pre>
      <p>
        The response is an array, but the code expects an object. The reverse
        mistake gives{" "}
        <code>
          type &apos;_Map&lt;String, dynamic&gt;&apos; is not a subtype of type
          &apos;List&lt;dynamic&gt;&apos;
        </code>
        . Both usually come from an API that returns a bare list on one endpoint
        and a wrapper such as <code>{`{"data": [...]}`}</code> on another. Paste
        the real response into the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link> to see its top
        level, then check the shape before using it:
      </p>
      <pre>
        <code>{`List<User> parseUsers(String body) {
  final decoded = jsonDecode(body);
  final List<dynamic> items = switch (decoded) {
    List<dynamic> list => list,
    {'data': List<dynamic> list} => list,
    _ => throw FormatException('Unexpected JSON: \${decoded.runtimeType}'),
  };
  return items
      .map((e) => User.fromJson(e as Map<String, dynamic>))
      .toList();
}`}</code>
      </pre>
      <p>
        An unexpected shape now fails with a message that names what actually
        arrived, such as{" "}
        <code>Unexpected JSON: _Map&lt;String, dynamic&gt;</code>, instead of a
        type error somewhere deeper in the app.
      </p>

      <h2>
        2. List&lt;dynamic&gt; is not a subtype of type List&lt;String&gt;
      </h2>
      <pre>
        <code>{`final Map<String, dynamic> json = jsonDecode('{"tags":["a","b"]}');
List<String> tags = json['tags'];

// _TypeError: type 'List<dynamic>' is not a subtype of type 'List<String>'`}</code>
      </pre>
      <p>
        The list holds strings, but its type is <code>List&lt;dynamic&gt;</code>
        , and Dart does not convert list types automatically. Create a typed
        list:
      </p>
      <pre>
        <code>{`final tags = (json['tags'] as List<dynamic>).cast<String>();
// or, to copy the list and check every item immediately:
final tags = List<String>.from(json['tags'] as List);`}</code>
      </pre>
      <p>
        <code>cast</code> returns a view that checks each item when it is read;{" "}
        <code>List.from</code> copies the list and fails straight away if an
        item has the wrong type.
      </p>

      <h2>3. List&lt;dynamic&gt; is not a subtype of type List&lt;User&gt;</h2>
      <pre>
        <code>{`List<User> users = json['users'].map((e) => User.fromJson(e)).toList();

// _TypeError: type 'List<dynamic>' is not a subtype of type 'List<User>'`}</code>
      </pre>
      <p>
        Because <code>json[&apos;users&apos;]</code> is <code>dynamic</code>,{" "}
        <code>map</code> is a dynamic call and the result is a{" "}
        <code>List&lt;dynamic&gt;</code> even though every item is a{" "}
        <code>User</code>. Cast the list first, so <code>map</code> knows its
        element type:
      </p>
      <pre>
        <code>{`final users = (json['users'] as List<dynamic>)
    .map((e) => User.fromJson(e as Map<String, dynamic>))
    .toList(); // List<User>`}</code>
      </pre>

      <h2>
        4. _Map&lt;String, dynamic&gt; is not a subtype of type Map&lt;String,
        String&gt;
      </h2>
      <pre>
        <code>{`final labels = json['labels'] as Map<String, String>;

// _TypeError: type '_Map<String, dynamic>' is not a subtype of type
// 'Map<String, String>' in type cast`}</code>
      </pre>
      <p>
        Nested objects are always <code>Map&lt;String, dynamic&gt;</code>, even
        when every value is a string. Copy it into a map of the type you need:
      </p>
      <pre>
        <code>{`final labels = Map<String, String>.from(json['labels'] as Map);`}</code>
      </pre>

      <h2>5. int is not a subtype of type double</h2>
      <pre>
        <code>{`final Map<String, dynamic> json = jsonDecode('{"price":10}');
double price = json['price'];

// _TypeError: type 'int' is not a subtype of type 'double'`}</code>
      </pre>
      <p>
        JSON has a single number type. Dart decodes <code>10</code> as an{" "}
        <code>int</code> and <code>10.5</code> as a <code>double</code>, so a
        price field works for some records and crashes on others. Read numbers
        as <code>num</code> and convert:
      </p>
      <pre>
        <code>{`final price = (json['price'] as num).toDouble();`}</code>
      </pre>

      <h2>6. Null is not a subtype of type String</h2>
      <pre>
        <code>{`final Map<String, dynamic> json = jsonDecode('{}');
String name = json['name'];

// _TypeError: type 'Null' is not a subtype of type 'String'`}</code>
      </pre>
      <p>
        The key is missing or its value is <code>null</code>; a map lookup
        returns <code>null</code> in both cases. Decide whether the field is
        really optional. If it is, make the model field nullable or give it a
        default:
      </p>
      <pre>
        <code>{`final email = json['email'] as String?;              // nullable
final nickname = json['nickname'] as String? ?? '';  // default`}</code>
      </pre>
      <p>
        If the field is required, let the error happen, but look at a real
        response first: APIs often omit fields for some users or return{" "}
        <code>null</code> instead of an empty list.
      </p>

      <h2>7. String is not a subtype of type int</h2>
      <pre>
        <code>{`final Map<String, dynamic> json = jsonDecode('{"id":"42"}');
int id = json['id'];

// _TypeError: type 'String' is not a subtype of type 'int'`}</code>
      </pre>
      <p>
        Some APIs send IDs and amounts as strings, sometimes only on certain
        endpoints. If you cannot change the API, accept both:
      </p>
      <pre>
        <code>{`int parseId(Object? value) => switch (value) {
      int v => v,
      String v => int.parse(v),
      _ => throw FormatException('Unexpected id: $value'),
    };`}</code>
      </pre>
      <p>
        A related case is <em>double-encoded</em> JSON: the server sends a JSON
        string that itself contains JSON, so decoding gives{" "}
        <code>
          type &apos;String&apos; is not a subtype of type &apos;Map&lt;String,
          dynamic&gt;&apos;
        </code>
        . Decode it twice, and ask the API owner to fix it:
      </p>
      <pre>
        <code>{`final Object? outer = jsonDecode(body);
final inner = outer is String ? jsonDecode(outer) : outer;`}</code>
      </pre>

      <h2>8. FormatException: Unexpected character</h2>
      <p>
        A <code>FormatException</code> means <code>jsonDecode</code> could not
        parse the text. The message shows the input with a caret under the
        position where parsing stopped. The character at that position tells you
        what went wrong:
      </p>
      <table>
        <thead>
          <tr>
            <th>Input</th>
            <th>Message</th>
            <th>Cause</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>{`<!DOCTYPE html>...`}</code>
            </td>
            <td>
              <code>Unexpected character (at character 1)</code>
            </td>
            <td>The server sent HTML, such as an error or login page</td>
          </tr>
          <tr>
            <td>
              <code>{`{name: Ada, age: 36}`}</code>
            </td>
            <td>
              <code>Unexpected character (at character 2)</code>
            </td>
            <td>
              The text came from <code>print(map)</code>, not{" "}
              <code>jsonEncode</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>{`{'a': 1}`}</code>
            </td>
            <td>
              <code>Unexpected character (at character 2)</code>
            </td>
            <td>Single quotes are not allowed in JSON</td>
          </tr>
          <tr>
            <td>
              <code>{`{"a": 1,}`}</code>
            </td>
            <td>
              <code>Unexpected character (at character 9)</code>
            </td>
            <td>Trailing comma</td>
          </tr>
          <tr>
            <td>(empty body)</td>
            <td>
              <code>Unexpected end of input (at character 1)</code>
            </td>
            <td>
              The response had no body, for example a <code>204</code> or an
              error
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        For HTML and empty responses, check the response before decoding it.
        With the <code>http</code> package, pass <code>response.body</code> and{" "}
        <code>response.headers[&apos;content-type&apos;]</code> to a helper like
        this:
      </p>
      <pre>
        <code>{`Object? decodeJsonBody(String body, String? contentType) {
  if (body.trim().isEmpty) return null;
  if (contentType == null || !contentType.contains('application/json')) {
    final preview = body.length > 100 ? body.substring(0, 100) : body;
    throw FormatException('Expected JSON but got $contentType: $preview');
  }
  return jsonDecode(body);
}`}</code>
      </pre>
      <p>
        Checking <code>response.statusCode</code> first helps too: error pages
        from proxies and load balancers are almost always HTML. The{" "}
        <Link href="/guides/common-json-errors/">
          common JSON syntax errors
        </Link>{" "}
        guide covers quotes, commas and the other syntax problems in more
        detail.
      </p>

      <h2>Copying JSON out of Flutter logs</h2>
      <p>
        Printing a decoded map does not print JSON. Dart&apos;s{" "}
        <code>toString</code> drops the quotes, so the output cannot be decoded
        again:
      </p>
      <pre>
        <code>{`final data = {'userId': 1024, 'name': 'Ada Lovelace', 'roles': ['admin']};
print(data);             // {userId: 1024, name: Ada Lovelace, roles: [admin]}
print(jsonEncode(data)); // {"userId":1024,"name":"Ada Lovelace","roles":["admin"]}`}</code>
      </pre>
      <p>
        Log with <code>jsonEncode</code> when you want to reuse the output. If
        you already have a log in the first form, paste it into the{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link> and press{" "}
        <strong>Try to repair</strong>. It adds the missing quotes on your
        device; check IDs and phone numbers afterwards, because the log no
        longer says which values were strings.
      </p>

      <h2>Preventing these errors</h2>
      <p>
        Most of these errors come from hand-written <code>fromJson</code> code
        that guesses the shape of the data. Two habits remove most of them:
      </p>
      <ul>
        <li>
          <strong>Generate models from a real response.</strong> Paste a real
          API response into the{" "}
          <Link href="/tools/json-to-dart/">JSON to Dart</Link> generator. It
          converts lists to typed lists, reads <code>double</code> fields
          through <code>num</code> so a whole number such as <code>10</code>{" "}
          does not crash them, and makes a field nullable when the sample has{" "}
          <code>null</code> or leaves it out of some array items. Include
          several items, with a decimal value in number fields that can have
          one, so the sample covers the variation; there is also an option to
          make every field nullable.
        </li>
        <li>
          <strong>Parse in one place.</strong> Decode and convert the response
          at the edge of the app, in the API client, and pass typed models to
          the rest of the code. A shape error then points at one{" "}
          <code>fromJson</code> instead of a widget.
        </li>
      </ul>
      <p>A model that handles the cases above looks like this:</p>
      <pre>
        <code>{`class User {
  final int id;
  final String name;
  final String? email;
  final double balance;
  final List<String> tags;

  User({
    required this.id,
    required this.name,
    this.email,
    required this.balance,
    required this.tags,
  });

  factory User.fromJson(Map<String, dynamic> json) => User(
        id: json['id'] as int,
        name: json['name'] as String,
        email: json['email'] as String?,
        balance: (json['balance'] as num).toDouble(),
        tags: (json['tags'] as List<dynamic>).cast<String>(),
      );
}`}</code>
      </pre>
      <p>
        When a response changes between app versions or environments, compare an
        old and a new response with the{" "}
        <Link href="/tools/json-diff/">JSON diff</Link> tool to see which field
        changed type or disappeared.
      </p>
    </GuideLayout>
  );
}
