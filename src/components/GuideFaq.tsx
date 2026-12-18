import Link from "next/link";
import { isValidElement, type ReactNode } from "react";
import { JsonLd } from "./JsonLd";

interface FaqItem {
  question: string;
  answer: ReactNode;
}

/**
 * Questions a guide answers that are not already covered by its main body,
 * phrased the way people search for them. The same list is published as
 * FAQPage structured data, so a guide can qualify for question-shaped
 * results the way every tool page already does.
 *
 * Keep answers factual: no invented search volumes, limits or benchmark
 * numbers. A question that repeats the body adds nothing.
 */
const FAQS: Record<string, FaqItem[]> = {
  "common-json-errors": [
    {
      question: "How do I fix JSON parse error unexpected character?",
      answer: (
        <>
          Look at the character <em>before</em> the reported column: V8 points
          at where the parser gave up, which is often one character after the
          real mistake. The most common causes are a trailing comma, single
          quotes, an unquoted key, a comment, a raw line break inside a string
          and an HTML error page returned instead of JSON. Paste the document
          into the <Link href="/tools/json-formatter/">JSON formatter</Link> to
          get the exact line and column of the first problem.
        </>
      ),
    },
    {
      question: "Why do I get Unexpected token 'o' in JSON at position 1?",
      answer: (
        <>
          The input was not text. It was an object that had already been parsed,
          and JavaScript stringified it as <code>[object Object]</code>. Pass
          the object through <code>JSON.stringify</code> before sending it, or
          keep the original string. See{" "}
          <Link href="/guides/json-parse-object-object-not-valid-json/">
            &quot;[object Object]&quot; is not valid JSON
          </Link>
          .
        </>
      ),
    },
    {
      question: "What causes Unexpected end of JSON input?",
      answer: (
        <>
          The parser reached the end of the text before the document was
          complete. The body was empty, the request failed, or the server
          answered <code>204 No Content</code>. Check <code>res.ok</code> and
          the <code>Content-Type</code> header before parsing, and handle an
          empty body explicitly.
        </>
      ),
    },
    {
      question: "How do I remove a trailing comma in one line?",
      answer: (
        <>
          There is no JSON option for it. <code>JSON.parse</code> rejects
          trailing commas in every engine. Remove the comma before the closing{" "}
          <code>{"}"}</code> or <code>]</code>, and build JSON with a serializer
          such as <code>JSON.stringify</code> or <code>json.dumps</code> instead
          of joining strings by hand.
        </>
      ),
    },
    {
      question:
        "Why does Python accept NaN and Infinity but JSON.parse rejects them?",
      answer: (
        <>
          Python&apos;s <code>json.loads</code> accepts <code>NaN</code>,{" "}
          <code>Infinity</code> and <code>-Infinity</code> as an extension, so
          it parses a document that <code>JSON.parse</code> refuses with{" "}
          <code>Unexpected token &apos;N&apos;</code>. The same is true in the
          other direction: <code>json.dumps</code> writes them by default,
          producing output that a browser cannot read. Pass{" "}
          <code>allow_nan=False</code> to <code>json.dumps</code> to catch it,
          and <code>parse_constant</code> to <code>json.loads</code> to reject
          it. See <Link href="/tools/json-formatter/">JSON formatter</Link> for
          the JavaScript side.
        </>
      ),
    },
    {
      question: "How do I find the line and column of a JSON error?",
      answer: (
        <>
          V8 reports a character position and adds the line and column in
          parentheses, for example <code>at position 8 (line 1 column 9)</code>.
          The position is a character offset into the whole document, so it
          counts every character, not just the ones on the failing line. Convert
          it with <code>text.slice(0, position).split(&quot;\n&quot;)</code> to
          get the line number, or paste the document into the{" "}
          <Link href="/tools/json-formatter/">JSON formatter</Link>, which
          reports the exact line and column of the first problem.
        </>
      ),
    },
  ],
  "validate-json-schema-ajv": [
    {
      question: "How do I install Ajv for JSON Schema validation?",
      answer: (
        <>
          <code>npm install ajv ajv-formats</code>. The default export of{" "}
          <code>ajv</code> handles draft-07; a draft 2020-12 schema needs{" "}
          <code>ajv/dist/2020.js</code>. <code>ajv-formats</code> adds the{" "}
          <code>format</code> checks such as <code>email</code> and{" "}
          <code>date-time</code>, which Ajv ignores without it.
        </>
      ),
    },
    {
      question: "Why does Ajv ignore my format keyword?",
      answer: (
        <>
          Ajv knows the name <code>email</code> but not how to check it. The
          plugin <code>ajv-formats</code> does, and it must be registered before{" "}
          <code>compile</code>: <code>addFormats(ajv)</code>. Without it, strict
          mode logs{" "}
          <code>unknown format &quot;email&quot; ignored in schema</code>.
        </>
      ),
    },
    {
      question: "How do I get all validation errors instead of the first one?",
      answer: (
        <>
          Construct Ajv with <code>allErrors: true</code>. The errors are then
          in <code>validate.errors</code> as an array;{" "}
          <code>ajv.errorsText(validate.errors)</code> joins them into one line.
          Ajv&apos;s own security docs advise against <code>allErrors</code> for
          untrusted public input, because validation continues after the first
          failure.
        </>
      ),
    },
    {
      question: "What is the difference between Ajv and JSON Schema itself?",
      answer: (
        <>
          JSON Schema is the specification that describes the shape of a
          document; Ajv is one implementation of it for JavaScript. The{" "}
          <Link href="/tools/json-to-json-schema/">JSON to JSON Schema</Link>{" "}
          generator writes schemas, and Ajv checks data against them. Ajv adds
          the compiled validator function and the structured error list.
        </>
      ),
    },
    {
      question: "Should I use coerceTypes to accept strings from a form?",
      answer: (
        <>
          Only if you want the string silently changed. With{" "}
          <code>coerceTypes: true</code>, Ajv converts the value before
          validating it, so <code>{`{"age": "42"}`}</code> becomes{" "}
          <code>{`{"age": 42}`}</code> and passes an{" "}
          <code>{`{"type": "integer"}`}</code> check. It rewrites the data you
          passed in, so the object you validate is not the object you get back.
          For a form, validating the raw string and converting it yourself is
          clearer; for a query string, coercing is often what you want.
        </>
      ),
    },
    {
      question: "Why does Ajv throw 'strict mode: unknown keyword'?",
      answer: (
        <>
          Ajv&apos;s strict mode rejects a schema it cannot check, so a typo in
          a keyword name fails loudly instead of being ignored. It also rejects
          unknown formats without <code>ajv-formats</code> registered. Fix the
          keyword if it is a typo, or set <code>strict: false</code> (or{" "}
          <code>strictSchema: false</code>) when you need to accept a schema
          that uses keywords Ajv does not implement.
        </>
      ),
    },
  ],
  "url-encoding-explained": [
    {
      question: "Should a space be %20 or +?",
      answer: (
        <>
          Use <code>%20</code> in a path, a path segment or a URL component.{" "}
          <code>+</code> means a space only in{" "}
          <code>application/x-www-form-urlencoded</code> data, such as an HTML
          form body. A literal plus sign must be sent as <code>%2B</code>,
          because most servers decode query strings the form way. The{" "}
          <Link href="/tools/url-encoder/">URL encoder</Link> shows both forms
          side by side.
        </>
      ),
    },
    {
      question: "Does a dash (-) need URL encoding?",
      answer: (
        <>
          No. The dash, underscore, dot and tilde (<code>- _ . ~</code>) are
          unreserved characters, so no standard encoder touches them:{" "}
          <code>encodeURIComponent(&quot;my-file_name.v2&quot;)</code> returns
          the input unchanged. A dash written as <code>%2D</code> still decodes
          to <code>-</code>, but no encoder produces it.
        </>
      ),
    },
    {
      question: "When should I use encodeURIComponent and when encodeURI?",
      answer: (
        <>
          <code>encodeURIComponent</code> for a single value — one query
          parameter or one path segment. <code>encodeURI</code> for a whole URL
          whose structure is already correct; it leaves <code>= &amp; / ?</code>{" "}
          alone, so using it on a value silently breaks the query string.
        </>
      ),
    },
    {
      question: "How do I URL encode in Python?",
      answer: (
        <>
          <code>urllib.parse.quote(value, safe=&quot;&quot;)</code> for a single
          value, <code>quote_plus</code> for form-style output, and{" "}
          <code>urlencode(dict)</code> for a whole query string. Without{" "}
          <code>safe=&quot;&quot;</code>, <code>quote</code> leaves{" "}
          <code>/</code> unencoded.
        </>
      ),
    },
    {
      question:
        "What is the difference between decodeURI and decodeURIComponent?",
      answer: (
        <>
          <code>decodeURI</code> decodes a whole URL and leaves the escape
          sequences that carry its structure alone:{" "}
          <code>decodeURI(&quot;%2F&quot;)</code> is still <code>%2F</code>,
          because a slash separates path segments.
          <code>decodeURIComponent</code> decodes one value and turns{" "}
          <code>%2F</code> into <code>/</code>. Use{" "}
          <code>decodeURIComponent</code> for a query value and{" "}
          <code>decodeURI</code> for a whole URL.
        </>
      ),
    },
    {
      question: "Why is my URL encoded twice?",
      answer: (
        <>
          Something encoded a value that was already encoded.{" "}
          <code>encodeURIComponent</code> applied twice turns <code>café</code>{" "}
          into <code>caf%25C3%25A9</code>, because the percent sign of the first
          pass is encoded again. Encode the raw value once, and decode it once.
          If a server already decodes the query string, do not decode it a
          second time in your own code.
        </>
      ),
    },
  ],
  "jwt-expiration-exp-iat-nbf": [
    {
      question: "How do I get a JWT's expiration time?",
      answer: (
        <>
          Read the <code>exp</code> claim from the payload and multiply it by
          1000 to get a JavaScript date:{" "}
          <code>new Date(payload.exp * 1000)</code>. The{" "}
          <Link href="/tools/jwt-decoder/">JWT decoder</Link> shows it in UTC
          and local time without sending the token anywhere.
        </>
      ),
    },
    {
      question: "Is there a default JWT expiration time?",
      answer: (
        <>
          No. The JWT standard defines no default, and neither{" "}
          <code>jsonwebtoken</code> nor <code>jose</code> adds an{" "}
          <code>exp</code> claim unless you ask for one with{" "}
          <code>expiresIn</code>. A token signed without a lifetime never
          expires on its own.
        </>
      ),
    },
    {
      question: "How do I check if a JWT is expired in the browser?",
      answer: (
        <>
          Decode the payload, read <code>exp</code> and compare it with{" "}
          <code>Math.floor(Date.now() / 1000)</code>. <code>exp</code> is in
          seconds, not milliseconds. This tells a client when to refresh; it
          proves nothing about the signature, so the server must still call{" "}
          <code>verify</code>.
        </>
      ),
    },
    {
      question: "Why does my token say jwt expired immediately after login?",
      answer: (
        <>
          Four usual causes: the lifetime is genuinely short, the value is in
          milliseconds where seconds were expected, the verifier&apos;s clock is
          wrong, or <code>expiresIn</code> was given a unitless string such as{" "}
          <code>&quot;15&quot;</code>, which <code>jsonwebtoken</code> reads as
          15 milliseconds. Check <code>exp - iat</code> on a real token first.
        </>
      ),
    },
    {
      question: "How do I check a JWT expiry in Python?",
      answer: (
        <>
          PyJWT checks it for you when you verify:{" "}
          <code>jwt.decode(token, secret, algorithms=[&quot;HS256&quot;])</code>{" "}
          raises <code>ExpiredSignatureError</code> when the token is past its{" "}
          <code>exp</code>. To read the claims without verifying, use{" "}
          <code>{`jwt.decode(token, options={"verify_signature": False})`}</code>
          , and note that the expiry check is off in that mode too. PyJWT takes
          <code>exp</code> as a Unix timestamp or a <code>datetime</code>, and
          it converts the <code>datetime</code> to a timestamp for you.
        </>
      ),
    },
    {
      question: "How do I set the expiry when I sign a token in Python?",
      answer: (
        <>
          Pass a <code>datetime</code> in <code>exp</code>.{" "}
          <code>{`jwt.encode({"sub": "user_123", "exp": datetime.now(timezone.utc) + timedelta(minutes=15)}, secret, algorithm="HS256")`}</code>{" "}
          produces a token that expires in fifteen minutes, and PyJWT converts
          the <code>datetime</code> to a Unix timestamp for you. A{" "}
          <code>timedelta</code> on its own is not accepted: it raises{" "}
          <code>
            TypeError: Object of type timedelta is not JSON serializable
          </code>
          , so compute the instant first. PyJWT returns the token as a string,
          so it does not need decoding before you send it.
        </>
      ),
    },
  ],
  "flutter-json-type-errors": [
    {
      question:
        "How do I fix type 'String' is not a subtype of type 'Map<String, dynamic>'?",
      answer: (
        <>
          The value still holds JSON <em>text</em>, so decode it first:{" "}
          <code>
            User.fromJson(jsonDecode(value) as Map&lt;String, dynamic&gt;)
          </code>
          . If the field is typed <code>String</code>, such as{" "}
          <code>response.body</code> from the <code>http</code> package, Dart
          rejects it at compile time instead. See the{" "}
          <Link href="/tools/json-formatter/">JSON formatter</Link> to check the
          shape of the response first.
        </>
      ),
    },
    {
      question: "Why is the type error only thrown at runtime?",
      answer: (
        <>
          <code>jsonDecode</code> returns <code>dynamic</code>. Dart only checks
          the real type when your code casts or assigns that value, so a
          mismatch between your model and the actual response appears as a{" "}
          <code>_TypeError</code> at runtime rather than as a compile error.
        </>
      ),
    },
    {
      question: "What does 'int' is not a subtype of type 'double' mean?",
      answer: (
        <>
          The JSON value was a whole number but your model declared a{" "}
          <code>double</code>. The generator reads <code>5</code> as an{" "}
          <code>int</code> and <code>5.0</code> as a <code>double</code>, so the
          fix is to match the field to the data, or to read the value as{" "}
          <code>num</code> and convert it.
        </>
      ),
    },
    {
      question: "How do I fix 'Null' is not a subtype of type 'String'?",
      answer: (
        <>
          The key was missing or its value was JSON <code>null</code>. Make the
          field nullable and give it a fallback: <code>final String? name</code>{" "}
          and <code>name ?? &apos;Unknown&apos;</code>. A missing key and a{" "}
          <code>null</code> value are the same thing to a JSON model.
        </>
      ),
    },
    {
      question: "How do I handle a double-encoded JSON response?",
      answer: (
        <>
          The server sent a JSON string that itself contains JSON, so decode
          twice: once for the envelope and once for the inner value. The{" "}
          <Link href="/tools/json-formatter/">JSON formatter</Link> shows this
          clearly, because the repaired output still contains quoted text with
          escaped quotes.
        </>
      ),
    },
  ],
  "flutter-datetime-json": [
    {
      question: "How do I parse a date from JSON in Flutter?",
      answer: (
        <>
          <code>DateTime.parse(s)</code> for an ISO 8601 string, and{" "}
          <code>
            DateTime.fromMillisecondsSinceEpoch(s * 1000, isUtc: true)
          </code>{" "}
          for Unix seconds. A string without an offset is read as local time,
          which is the usual cause of a date that is off by your UTC offset.
        </>
      ),
    },
    {
      question: "How do I fix FormatException: Invalid date format?",
      answer: (
        <>
          The string is not ISO 8601. <code>DateTime.parse</code> accepts{" "}
          <code>2026-10-28T07:00:00Z</code> and{" "}
          <code>2026-10-28T14:00:00+07:00</code>, but not a US-style date or a
          Unix timestamp. Check the exact format the API sends before parsing
          it.
        </>
      ),
    },
    {
      question: "Are JSON timestamps in seconds or milliseconds?",
      answer: (
        <>
          It depends on the API, and the two are easy to confuse. Seconds need{" "}
          <code>s * 1000</code>; milliseconds need no conversion. A value read
          as seconds lands in 1970, and one read as milliseconds lands far in
          the future. The{" "}
          <Link href="/tools/timestamp-converter/">timestamp converter</Link>{" "}
          shows both readings.
        </>
      ),
    },
    {
      question: "How do I send a date back to the API as JSON?",
      answer: (
        <>
          <code>toIso8601String()</code> produces the same ISO 8601 form the
          guide reads, so a <code>DateTime</code> field round-trips through{" "}
          <code>toJson</code> and <code>fromJson</code> unchanged.
        </>
      ),
    },
  ],
  "json-to-dart-null-safety": [
    {
      question: "Should a JSON field be required or nullable in Dart?",
      answer: (
        <>
          Make it required only when every response carries it. If a key is
          missing in one response, a required field throws a{" "}
          <code>_TypeError</code> on that response alone. Start from several
          real items rather than one, so a field that appears in only some of
          them becomes nullable.
        </>
      ),
    },
    {
      question:
        "What is the difference between a missing key and a null value?",
      answer: (
        <>
          To a JSON model they are the same: both read as <code>null</code>.{" "}
          <code>fromJson</code> cannot tell them apart, so a field that can be
          absent must be nullable.
        </>
      ),
    },
    {
      question: "Should I use int or double for a JSON number?",
      answer: (
        <>
          Match the data. <code>5</code> is an <code>int</code> and{" "}
          <code>5.0</code> is a <code>double</code>, and Dart will not convert
          one to the other on its own. Read the value as <code>num</code> when
          the API is not consistent, and convert it yourself.
        </>
      ),
    },
    {
      question: "Does late help with a nullable field?",
      answer: (
        <>
          No. <code>late</code> only delays the null check; it does not make a
          missing value safe, and the error moves to the point of first use
          instead of disappearing.
        </>
      ),
    },
    {
      question: "Should I make every field nullable?",
      answer: (
        <>
          The generator&apos;s &quot;make all fields nullable&quot; option never
          crashes in <code>fromJson</code>, but every read then needs a
          fallback. It is a reasonable start for a first pass; tighten the
          fields the API always sends.
        </>
      ),
    },
  ],
  "flutter-json-serialization": [
    {
      question: "Should I use json_serializable or freezed?",
      answer: (
        <>
          <code>json_serializable</code> if you want ordinary Dart classes and a
          small amount of generated code. <code>freezed</code> if you want value
          equality, <code>copyWith</code>, sealed unions or pattern matching.
          Both generate <code>fromJson</code> and <code>toJson</code>.
        </>
      ),
    },
    {
      question: "Why does my json_serializable class not compare equal?",
      answer: (
        <>
          The generated class has no custom equality, so two objects with the
          same fields are different objects. In tests, compare the decoded{" "}
          <code>toJson</code> maps, or use a{" "}
          <Link href="/tools/json-to-dart/">json_serializable</Link> model with{" "}
          <code>==</code> and <code>hashCode</code> written by hand.
        </>
      ),
    },
    {
      question: "Why does build_runner ignore --delete-conflicting-outputs?",
      answer: (
        <>
          With build_runner 2.17.1 the flag does not remove the old generated
          files. Delete the generated files yourself before rebuilding, and
          treat them as build output rather than source.
        </>
      ),
    },
    {
      question: "Why does toJson throw when my model has a nested class?",
      answer: (
        <>
          The generated <code>toJson</code> expects a map at every level, so a
          nested class must be converted with <code>instance.toJson()</code>{" "}
          rather than passed in as an object.
        </>
      ),
    },
    {
      question: "Why does fromJson throw on a null value?",
      answer: (
        <>
          A missing key and a <code>null</code> value are both <code>null</code>{" "}
          to the generated code, so the field must be nullable and the generated
          constructor must accept <code>null</code> for it.
        </>
      ),
    },
  ],
  "flutter-color-from-hex": [
    {
      question: "How do I convert a hex color to a Flutter Color?",
      answer: (
        <>
          Put the alpha byte first: <code>#FF5722</code> becomes{" "}
          <code>Color(0xFFFF5722)</code>. The top byte is alpha, so a hex code
          from a design tool needs <code>0xFF</code> in front. Paste a single
          colour into the{" "}
          <Link href="/tools/flutter-color/">Flutter Color converter</Link> to
          get the literal.
        </>
      ),
    },
    {
      question: "Why is my color invisible or purple?",
      answer: (
        <>
          <code>Color(0xFF5722)</code> has a missing top byte, which is zero, so
          alpha is 0 and the widget is fully transparent. The same mistake in
          the other order gives the wrong hue. Write all eight hex digits.
        </>
      ),
    },
    {
      question: "How do I set color opacity in Flutter?",
      answer: (
        <>
          <code>color.withValues(alpha: 0.5)</code>. The older{" "}
          <code>withOpacity</code> is deprecated on Flutter 3.47.9, where{" "}
          <code>withValues</code> replaced it.
        </>
      ),
    },
    {
      question: "How do I convert a Flutter Color back to a hex string?",
      answer: (
        <>
          Read the channels and format them: <code>#</code>
          followed by the red, green and blue bytes in uppercase hex. The
          <code>Color</code> class has no built-in hex formatter, so it is a few
          lines of string building.
        </>
      ),
    },
    {
      question: "What does #RRGGBBAA mean in Flutter?",
      answer: (
        <>
          CSS puts alpha last (<code>#RRGGBBAA</code>), Flutter puts it first (
          <code>0xAARRGGBB</code>). The two orderings are different numbers, so
          copy the channels across by hand rather than pasting the literal.
        </>
      ),
    },
  ],
  "css-box-shadow-to-flutter": [
    {
      question: "How do I convert a CSS box-shadow to a Flutter BoxShadow?",
      answer: (
        <>
          The offset is the same in both: CSS px are Flutter logical pixels. The
          blur is not: <code>blurRadius = (cssBlur / 2 - 0.5) / 0.57735</code>,
          so a 12px CSS blur becomes a <code>blurRadius</code> of about 9.53.
          The <Link href="/tools/flutter-box-shadow/">BoxShadow generator</Link>{" "}
          does the arithmetic.
        </>
      ),
    },
    {
      question:
        "Why does my Flutter shadow look wider and softer than the CSS one?",
      answer: (
        <>
          Flutter converts <code>blurRadius</code> into a standard deviation
          differently: <code>sigma = blurRadius × 0.57735 + 0.5</code>, while
          CSS uses <code>sigma = blur / 2</code>. Passing the CSS blur straight
          into <code>blurRadius</code> makes the shadow wider.
        </>
      ),
    },
    {
      question: "Why does my shadow disappear completely?",
      answer: (
        <>
          Something above it clips it. A <code>ClipRRect</code> that matches the
          widget&apos;s own shape clips its shadow with it, so either paint the
          shadow outside the clip, use a separate <code>Container</code> for the
          shadow, or use a Material elevation preset.
        </>
      ),
    },
    {
      question: "Should I use BoxShadow or Material elevation?",
      answer: (
        <>
          <code>BoxShadow</code> when you want the exact CSS values. Material
          elevation when the design follows Material&apos;s own shadow scale,
          since <code>kElevationToShadow</code> maps a level to a fixed shadow.
        </>
      ),
    },
    {
      question: "How do I convert a CSS inset shadow?",
      answer: (
        <>
          An inset shadow is drawn inside the shape, which a plain{" "}
          <code>BoxShadow</code> cannot do. Paint it yourself in a{" "}
          <code>CustomPainter</code>, or use a gradient overlay.
        </>
      ),
    },
  ],
  "svg-to-flutter-custompainter-vs-flutter-svg": [
    {
      question: "Should I use flutter_svg or a generated CustomPainter?",
      answer: (
        <>
          Use <code>flutter_svg</code> to display many SVG files as they are.
          Use a generated <code>CustomPainter</code> for no extra package or a
          small fixed icon set, when you need the <code>Path</code> directly, or
          when the icon has to be drawn on a canvas.
        </>
      ),
    },
    {
      question: "Does the generated CustomPainter support every SVG feature?",
      answer: (
        <>
          No. The generator covers the path commands, basic shapes and
          transforms, and it skips what it cannot represent, such as a{" "}
          <code>preserveAspectRatio</code> other than the default. The page
          lists what is skipped.
        </>
      ),
    },
    {
      question: "How do I change the color of a generated painter?",
      answer: (
        <>
          The generated code carries the SVG&apos;s own colors. To recolor it,
          change the color values in the generated <code>Paint</code> or wrap
          the painter with a <code>ColorFilter</code>.
        </>
      ),
    },
    {
      question: "Can I animate an SVG icon?",
      answer: (
        <>
          Yes, with <code>flutter_svg</code>, which exposes the picture as a
          widget you can drive with an animation controller. A generated{" "}
          <code>CustomPainter</code> is static code, so you animate the values
          it paints.
        </>
      ),
    },
    {
      question: "How do I convert an SVG path to Flutter code?",
      answer: (
        <>
          Paste the SVG markup or the path data into the{" "}
          <Link href="/tools/svg-to-flutter/">SVG to Flutter converter</Link>.
          It emits the <code>CustomPainter</code> with the path, colours,
          strokes and transforms.
        </>
      ),
    },
  ],
  "how-to-debug-api-responses": [
    {
      question: "How do I debug a failing API call?",
      answer: (
        <>
          Read what the server actually sent, in a fixed order: status code,
          headers, body, credentials, then data. Starting with the response
          finds most bugs faster than changing code. The{" "}
          <Link href="/tools/json-formatter/">JSON formatter</Link> shows the
          body with the exact line of any syntax error.
        </>
      ),
    },
    {
      question: "Why does response.json() throw 'Unexpected token <'?",
      answer: (
        <>
          The body was HTML, not JSON — often a gateway&apos;s error page.{" "}
          <code>
            SyntaxError: Unexpected token &apos;&apos;,
            &quot;&lt;html&gt;&lt;hea&quot;... is not valid JSON
          </code>{" "}
          says the parser is fine and the response is wrong. Read the body as
          text first and check the status and <code>Content-Type</code> before
          parsing it.
        </>
      ),
    },
    {
      question: "How do I see the full response instead of just the error?",
      answer: (
        <>
          <code>curl -i</code> prints the status line and headers before the
          body, and <code>curl -v</code> also shows the request headers curl
          sent. A 401 response carries the exact reason in the{" "}
          <code>WWW-Authenticate</code> header.
        </>
      ),
    },
    {
      question: "Why did a '+' in my query string become a space?",
      answer: (
        <>
          In a query string <code>+</code> means a space, so a literal plus must
          be sent as <code>%2B</code>. A <code>%25</code> in the value is an
          encoded <code>%</code>, which is what double encoding looks like. The{" "}
          <Link href="/tools/url-encoder/">URL encoder</Link> shows the exact
          percent-encoding of a value.
        </>
      ),
    },
    {
      question: "How do I find what changed in an API response?",
      answer: (
        <>
          Compare it with a response that works, by path rather than by line.{" "}
          <Link href="/tools/json-diff/">JSON Diff</Link> reports a type change
          such as <code>42 -&gt; &quot;42&quot;</code> separately from a removed
          field, which is the difference a text diff misses.
        </>
      ),
    },
  ],
  "compare-json-files": [
    {
      question: "How do I compare two JSON files?",
      answer: (
        <>
          Parse both and compare them as data, not as text. Key order is not a
          difference, because JSON objects are unordered (RFC 8259). The{" "}
          <Link href="/tools/json-diff/">JSON Diff tool</Link> lists every
          added, removed and changed value by path.
        </>
      ),
    },
    {
      question: "Is a missing key the same as a null value?",
      answer: (
        <>
          No. Many APIs treat an absent field as &quot;unchanged&quot; and{" "}
          <code>null</code> as &quot;cleared&quot;, so the two are reported
          separately.
        </>
      ),
    },
    {
      question: "Is 1 different from 1.0 in JSON?",
      answer: (
        <>
          Usually no. Once parsed in JavaScript and Python they are the same
          number. A number that became a string, such as <code>42</code> and{" "}
          <code>&quot;42&quot;</code>, is a real difference and breaks typed
          clients.
        </>
      ),
    },
    {
      question: "How do I ignore fields that always change?",
      answer: (
        <>
          Strip them before comparing:{" "}
          <code>jq -S &apos;del(.updatedAt)&apos;</code> in the terminal, or the{" "}
          <strong>Ignore keys</strong> option in the{" "}
          <Link href="/tools/json-diff/">JSON Diff tool</Link>.
        </>
      ),
    },
    {
      question: "How do I compare JSON in JavaScript?",
      answer: (
        <>
          <code>isDeepStrictEqual</code> from <code>node:util</code> in Node.js,
          or <code>isEqual</code> from lodash in the browser. Both ignore key
          order and distinguish a number from a string.
        </>
      ),
    },
  ],
  "compare-api-responses-staging-production": [
    {
      question: "How do I compare staging and production API responses?",
      answer: (
        <>
          Strip the fields that always change first, then compare by path.{" "}
          <code>
            jq -S &apos;walk(if type == &quot;object&quot; then del(.requestId,
            .updatedAt) else . end)&apos;
          </code>{" "}
          normalises both responses, and the{" "}
          <Link href="/tools/json-diff/">JSON Diff tool</Link> matches array
          items by <code>id</code> and ignores the noisy fields.
        </>
      ),
    },
    {
      question: "What does 'only array order changed' mean?",
      answer: (
        <>
          Usually a missing <code>ORDER BY</code> or a different query plan. If
          the API treats the list as a set, compare it with{" "}
          <strong>Match by key</strong> instead.
        </>
      ),
    },
    {
      question: "What does a type change in the diff mean?",
      answer: (
        <>
          A serializer or schema change, such as a number becoming a string. It
          is the most likely cause of client breakage, so search the client code
          for casts.
        </>
      ),
    },
    {
      question: "Is it safe to paste a staging response into a diff tool?",
      answer: (
        <>
          The tools run in your browser, but a screenshot or a copied report is
          still a disclosure. Redact tokens and personal data before sharing a
          response in a ticket or a pull request.
        </>
      ),
    },
  ],
  "deep-compare-objects-javascript": [
    {
      question: "How do I deep compare two objects in JavaScript?",
      answer: (
        <>
          Use <code>isDeepStrictEqual</code> from <code>node:util</code> in
          Node.js, or <code>isEqual</code> from lodash in the browser. Both
          ignore key order and distinguish a number from a string.
        </>
      ),
    },
    {
      question: "Why does JSON.stringify not work for comparing objects?",
      answer: (
        <>
          It depends on key order, and it loses information:{" "}
          <code>undefined</code> properties disappear, <code>NaN</code> becomes{" "}
          <code>null</code> and a date becomes a string.
        </>
      ),
    },
    {
      question: "What is the difference between toEqual and toStrictEqual?",
      answer: (
        <>
          <code>toEqual</code> ignores properties whose value is{" "}
          <code>undefined</code>; <code>toStrictEqual</code> does not. Use the
          strict one when a missing key should fail the test.
        </>
      ),
    },
    {
      question: "How do I list what changed between two objects?",
      answer: (
        <>
          A small function that walks both objects and reports added, removed
          and changed values with their path, like <code>$.plan.seats</code>.
          Use <code>Object.hasOwn</code> rather than the <code>in</code>{" "}
          operator, which also finds inherited properties.
        </>
      ),
    },
    {
      question: "How do I compare arrays whose order does not matter?",
      answer: (
        <>
          Index the items by a stable key first, such as <code>id</code>, then
          compare the two maps. The{" "}
          <Link href="/tools/json-diff/">JSON Diff tool</Link> does this with
          its <strong>Match by key</strong> option.
        </>
      ),
    },
  ],
  "javascript-regex-flags": [
    {
      question: "How many regex flags does JavaScript have?",
      answer: (
        <>
          Eight: <code>g</code>, <code>i</code>, <code>m</code>, <code>s</code>,{" "}
          <code>u</code>, <code>v</code>, <code>y</code> and <code>d</code>.{" "}
          <code>regex.flags</code> reads them as a string and each one has a
          boolean property.
        </>
      ),
    },
    {
      question: "What is the difference between the m and s flags?",
      answer: (
        <>
          <code>m</code> changes the anchors, so <code>^</code> and{" "}
          <code>$</code> match at the start and end of each line. <code>s</code>{" "}
          changes the dot, so <code>.</code> also matches a line break.{" "}
          <code>m</code> does not help the dot cross a line break.
        </>
      ),
    },
    {
      question: "Why does my global regex give different results on each call?",
      answer: (
        <>
          A global or sticky regex is stateful. After a successful match it
          stores the end of the match in <code>lastIndex</code>, so the next
          search starts there. A failed search resets it to 0.
        </>
      ),
    },
    {
      question: "Why does matchAll throw a TypeError?",
      answer: (
        <>
          It needs a global regex:{" "}
          <code>
            TypeError: String.prototype.matchAll called with a non-global RegExp
            argument
          </code>
          . <code>replaceAll</code> throws the same way.
        </>
      ),
    },
    {
      question: "When do I need the u or v flag?",
      answer: (
        <>
          <code>u</code> makes the regex read Unicode code points instead of
          UTF-16 code units, so an emoji counts as one character. <code>v</code>{" "}
          adds Unicode set notation and properties. They cannot be combined, and{" "}
          <code>v</code> arrived in browsers in 2023.
        </>
      ),
    },
  ],
  "base64-vs-base64url": [
    {
      question: "What is the difference between Base64 and Base64URL?",
      answer: (
        <>
          Only two characters of the alphabet: value 62 is <code>+</code> in
          standard Base64 and <code>-</code> in Base64URL, and value 63 is{" "}
          <code>/</code> against <code>_</code>. The bytes are the same.
        </>
      ),
    },
    {
      question: "Why do JWTs and URLs use Base64URL?",
      answer: (
        <>
          In a URL, <code>+</code> can mean a space in form-encoded query data
          and <code>/</code> separates path segments, so a standard Base64 value
          changes when it is copied into a query string. JWTs use Base64URL for
          the header, payload and signature, which is why a JWT has dots and no{" "}
          <code>=</code> padding.
        </>
      ),
    },
    {
      question: "Is Base64 padding required?",
      answer: (
        <>
          Base64 groups three bytes into four characters, so the encoder adds{" "}
          <code>=</code> when the length is not a multiple of three. The padding
          carries no data. In Base64URL it is often omitted, and some decoders
          require it and some add it for you.
        </>
      ),
    },
    {
      question: "How do I decode Base64URL in the browser?",
      answer: (
        <>
          <code>atob</code> and <code>btoa</code> only understand the standard
          alphabet, so replace <code>-</code> with <code>+</code> and{" "}
          <code>_</code> with <code>/</code> first, then pad to a multiple of
          four. The <Link href="/tools/base64-encoder/">Base64 encoder</Link>{" "}
          does both forms.
        </>
      ),
    },
    {
      question: "Can I decode a JWT payload with Base64 decoding alone?",
      answer: (
        <>
          Yes. The header and payload are Base64URL-encoded, not encrypted, so
          anyone can read them. Decoding proves nothing about the signature.
        </>
      ),
    },
  ],
  "jwt-decoding-vs-verification": [
    {
      question: "Can anyone read a JWT?",
      answer: (
        <>
          Yes. The header and payload are Base64URL-encoded, not encrypted, so a
          signed token is readable by everyone but changeable by no one.
          Decoding reads it; verification is what proves it has not been
          changed.
        </>
      ),
    },
    {
      question: "What is the difference between decoding and verifying a JWT?",
      answer: (
        <>
          Decoding shows what the token producer claims. Verification recomputes
          the signature and checks the algorithm, key, time claims and
          issuer/audience. Without the signature check, anyone can edit the
          payload and re-encode it, and the result looks perfectly normal.
        </>
      ),
    },
    {
      question: "What should a JWT verification check?",
      answer: (
        <>
          Five things: the algorithm (never let the token&apos;s own{" "}
          <code>alg</code> header choose, and never accept <code>none</code>),
          the key, the signature, the time claims (<code>exp</code> and{" "}
          <code>nbf</code>), and the issuer and audience.
        </>
      ),
    },
    {
      question: "Is it safe to paste a JWT into an online decoder?",
      answer: (
        <>
          It depends on where the decoding happens. A decoder that runs entirely
          in your browser never transmits the token. A decoder that sends the
          token to a server gives that server a working credential until the
          token expires. Prefer test or expired tokens either way.
        </>
      ),
    },
    {
      question: "Why does my token look expired right away?",
      answer: (
        <>
          <code>exp</code> is in seconds, so comparing it with{" "}
          <code>Date.now()</code> (milliseconds) without dividing by 1000 makes
          every token look expired.
        </>
      ),
    },
  ],
  "debug-401-unauthorized-jwt": [
    {
      question: "How do I debug a 401 Unauthorized with a JWT?",
      answer: (
        <>
          Read the response, not just the status, and check the{" "}
          <code>WWW-Authenticate</code> header: no <code>error</code> attribute
          means no token was found, while{" "}
          <code>error=&quot;invalid_token&quot;</code> means it failed
          verification.
        </>
      ),
    },
    {
      question: "Is a 401 different from a 403?",
      answer: (
        <>
          Yes. RFC 6750 maps <code>invalid_token</code> to 401 and{" "}
          <code>insufficient_scope</code> to 403, so a 403 means the token was
          accepted but lacks the role or scope.
        </>
      ),
    },
    {
      question: "Why do I get 'jwt must be provided'?",
      answer: (
        <>
          The token was empty or undefined. The{" "}
          <Link href="/guides/jsonwebtoken-errors/">
            jsonwebtoken errors guide
          </Link>{" "}
          lists every message the library prints.
        </>
      ),
    },
    {
      question: "Why do I get 'invalid token' when the token looks right?",
      answer: (
        <>
          The value passed to the verifier still carries the{" "}
          <code>Bearer </code> prefix, or it has quotes, a newline or a trailing
          space around it. Pass the token alone.
        </>
      ),
    },
    {
      question: "Why do I get a 401 only in the browser?",
      answer: (
        <>
          The auth middleware runs before the CORS handling, so the preflight{" "}
          request gets a 401. Handle CORS first and the preflight becomes a 204.
        </>
      ),
    },
  ],
  "format-validate-json": [
    {
      question:
        "What is the difference between formatting and validating JSON?",
      answer: (
        <>
          Formatting changes only whitespace, so the document is easier to read
          or smaller to send. Validation checks that the text is JSON at all. A
          formatter has to parse the input first, so it can only format valid
          JSON.
        </>
      ),
    },
    {
      question: "How do I validate a JSON file in the terminal?",
      answer: (
        <>
          <code>jq empty file.json</code> exits with 0 for valid input and a
          non-zero code otherwise. <code>jq . file.json</code> also prints the
          error position.
        </>
      ),
    },
    {
      question: "Does formatting change my numbers?",
      answer: (
        <>
          It can. JavaScript stores numbers as 64-bit floats, so integers above
          9,007,199,254,740,991 are rounded, and <code>1.0</code> becomes{" "}
          <code>1</code>. The{" "}
          <Link href="/tools/json-formatter/">JSON formatter</Link> warns when
          the input contains such integers instead of changing them silently.
        </>
      ),
    },
    {
      question: "Should I sort keys before comparing two JSON files?",
      answer: (
        <>
          Yes, for stable diffs. Sort object keys at every level and leave
          arrays alone, because their order is part of the data.{" "}
          <code>jq --sort-keys</code> and{" "}
          <code>python3 -m json.tool --sort-keys</code> both do this.
        </>
      ),
    },
    {
      question: "What makes JSON invalid?",
      answer: (
        <>
          JSON is defined by RFC 8259 and ECMA-404, and it is stricter than
          JavaScript. Trailing commas, single quotes, unquoted keys, comments,{" "}
          <code>NaN</code> and <code>undefined</code> are all errors. See the{" "}
          <Link href="/guides/common-json-errors/">
            common JSON errors guide
          </Link>{" "}
          for the exact messages.
        </>
      ),
    },
  ],
  "how-to-monitor-an-api-endpoint": [
    {
      question: "How do I monitor an API endpoint for free?",
      answer: (
        <>
          A check script plus a hosted monitor. The script has to check more
          than the status code: the content type, a known value in the body, the
          response time and the TLS certificate expiry. The free tiers of
          UptimeRobot, Better Stack, Checkly, Uptime Kuma and Healthchecks.io
          are compared on the page, with the figures each vendor published on
          2026-10-28.
        </>
      ),
    },
    {
      question: "What should an API health check verify?",
      answer: (
        <>
          Six things: a 2xx status, a JSON content type, a known value in the
          body, a response time under a limit, the TLS certificate expiry, and a
          heartbeat from scheduled jobs. Cron jobs and workers do not serve
          requests, so they have to report in instead of being probed.
        </>
      ),
    },
    {
      question: "How do I check an endpoint with curl and jq?",
      answer: (
        <>
          <code>
            curl -sS -o body -w &apos;%{"{http_code}"} %{"{time_total}"}\n&apos;
          </code>{" "}
          and then <code>jq -e</code> on the body. The script fails with exit
          status 1 when the status is not 2xx, the body does not match the
          filter, or the response is slower than the limit.
        </>
      ),
    },
    {
      question: "Should I rely on a curl --fail exit code?",
      answer: (
        <>
          No. With curl 8.7.1, a 500 response gave exit code 22 over HTTP/1.1
          but 56 over HTTP/2. Check <code>%{"{http_code}"}</code> instead.
        </>
      ),
    },
    {
      question: "What does a failing check tell me?",
      answer: (
        <>
          It says where to look: a 401 points at the credentials, a 500 with an
          HTML body points at the server, and a slow response points at the
          query. The{" "}
          <Link href="/guides/how-to-debug-api-responses/">
            API debugging guide
          </Link>{" "}
          has the order to work through.
        </>
      ),
    },
  ],
  "print-dart-map-as-json": [
    {
      question: "How do I print a Dart Map as JSON?",
      answer: (
        <>
          Use <code>jsonEncode</code> from <code>dart:convert</code>, not{" "}
          <code>print</code>. <code>print</code> calls <code>toString()</code>,
          and <code>Map.toString()</code> is meant for people, not parsers: no
          key or string is quoted, and you cannot tell a string from a number.
        </>
      ),
    },
    {
      question: "How do I pretty-print JSON in Flutter?",
      answer: (
        <>
          <code>
            print(const JsonEncoder.withIndent(&apos; &apos;).convert(value))
          </code>
          , or the same through <code>debugPrint</code>, which takes a{" "}
          <code>String</code>.
        </>
      ),
    },
    {
      question: "Why does jsonEncode fail on a DateTime?",
      answer: (
        <>
          JSON has no date type, so the encoder refuses it:{" "}
          <code>
            Converting object to an encodable object failed: Instance of
            &apos;DateTime&apos;
          </code>
          . Pass a <code>toEncodable</code> function that converts it to{" "}
          <code>toIso8601String()</code>.
        </>
      ),
    },
    {
      question: "How do I fix 'Map keys must be strings'?",
      answer: (
        <>
          JSON object keys are always strings. A map with <code>int</code> keys
          fails with{" "}
          <code>
            Converting object to an encodable object failed: _Map len:1
          </code>
          . Convert the keys first, for example with{" "}
          <code>map.map((k, v) =&gt; MapEntry(&apos;$k&apos;, v))</code>.
        </>
      ),
    },
    {
      question: "How do I convert an already printed Map into JSON?",
      answer: (
        <>
          Paste it into the{" "}
          <Link href="/tools/json-formatter/">JSON formatter</Link> and press{" "}
          <strong>Try to repair</strong>. It adds the quotes and removes log
          prefixes, but it cannot know that <code>zip: 007</code> was a string,
          so check the repaired output before using it.
        </>
      ),
    },
  ],
  "jsonwebtoken-errors": [
    {
      question: "What does 'jwt must be provided' mean?",
      answer: (
        <>
          The token was empty or undefined when it reached{" "}
          <code>jwt.verify()</code>. Read the token from the header or the body
          before verifying it.
        </>
      ),
    },
    {
      question:
        "What is the difference between 'jwt malformed' and 'invalid token'?",
      answer: (
        <>
          <code>jwt malformed</code> means the string is not three dot-separated
          Base64URL parts at all. <code>invalid token</code> means the structure
          was fine but verification failed, so the cause is the key, the
          algorithm or the claims.
        </>
      ),
    },
    {
      question: "Why do I get 'invalid signature'?",
      answer: (
        <>
          The key does not match the one that signed the token. Check that the
          secret or public key is the same on both sides, and that the algorithm
          matches.
        </>
      ),
    },
    {
      question: "Why do I get 'invalid algorithm'?",
      answer: (
        <>
          The token&apos;s <code>alg</code> header is not in the list you
          allowed. Pin the algorithms you expect, and never accept{" "}
          <code>none</code>.
        </>
      ),
    },
    {
      question: "How do I handle all of these errors in one place?",
      answer: (
        <>
          Wrap the verification in a try/catch and map the error name to a
          message: <code>TokenExpiredError</code> for an expired token, and the
          rest as an invalid token. The page shows the middleware that does it,
          and the equivalent codes in <code>jose</code>.
        </>
      ),
    },
  ],
  "json-parse-object-object-not-valid-json": [
    {
      question: "Why do I get '[object Object]' is not valid JSON?",
      answer: (
        <>
          You passed an object to <code>JSON.parse</code>, which takes a string.
          The object was turned into the text <code>[object Object]</code>.
          Parse the original string, or call <code>JSON.stringify</code> on the
          object.
        </>
      ),
    },
    {
      question: "Why does the error message differ between runtimes?",
      answer: (
        <>
          Chrome 151 and Node.js 24 say{" "}
          <code>
            SyntaxError: &quot;[object Object]&quot; is not valid JSON
          </code>
          , Node.js 18 and older Chrome say{" "}
          <code>SyntaxError: Unexpected token o in JSON at position 1</code>,
          and Safari says{" "}
          <code>
            JSON Parse error: Unexpected identifier &quot;object&quot;
          </code>
          . All three are the same mistake.
        </>
      ),
    },
    {
      question: "How do I get the real body from fetch?",
      answer: (
        <>
          <code>res.json()</code> parses the body for you, so passing it to{" "}
          <code>JSON.parse</code> parses it twice. Use <code>res.text()</code>{" "}
          if you need the raw string, or keep the parsed value.
        </>
      ),
    },
    {
      question: "Why does axios response.data fail to parse?",
      answer: (
        <>
          Axios already parses a JSON response, so <code>response.data</code> is
          an object. Use it directly, or ask axios for the raw body with{" "}
          <code>responseType: &apos;text&apos;</code>.
        </>
      ),
    },
    {
      question:
        "How do I handle a value that might be JSON or might be an object?",
      answer: (
        <>
          Check the type first: if it is a string, parse it; if it is already an
          object, use it. The page shows a small helper for exactly that case.
        </>
      ),
    },
  ],
  "convert-local-time-to-utc": [
    {
      question: "How do I convert local time to UTC?",
      answer: (
        <>
          With a named time zone, not with a fixed offset:{" "}
          <code>Intl.DateTimeFormat</code> with a <code>timeZone</code> option
          converts a UTC instant into a wall-clock time, and the reverse needs
          the zone&apos;s rules. The page shows the JavaScript, Python and SQL
          versions.
        </>
      ),
    },
    {
      question: "What is the difference between an offset and a time zone?",
      answer: (
        <>
          An offset such as <code>+07:00</code> is a fixed difference from UTC.
          A named zone like <code>America/New_York</code> is a set of rules
          whose offset changes with daylight saving time.{" "}
          <code>Asia/Phnom_Penh</code> is <code>+07:00</code> all year, but that
          is a property of the zone, not of offsets in general.
        </>
      ),
    },
    {
      question: "How do I convert a string that has no offset?",
      answer: (
        <>
          It depends on the machine, because a string without an offset names a
          wall-clock time, not an instant. The server&apos;s zone decides how it
          is read, so send an offset with the value instead.
        </>
      ),
    },
    {
      question: "What happens at a DST change?",
      answer: (
        <>
          A local time in the gap does not exist, and one in the overlap happens
          twice. Both need the zone&apos;s rules to resolve, which is why a
          fixed offset is not enough.
        </>
      ),
    },
    {
      question: "How should I store times?",
      answer: (
        <>
          In UTC, as an ISO 8601 string or as a Unix timestamp, and convert to a
          local time only for display. The{" "}
          <Link href="/tools/timestamp-converter/">timestamp converter</Link>{" "}
          does the conversion both ways.
        </>
      ),
    },
  ],
  "unix-timestamps-explained": [
    {
      question: "What is a Unix timestamp?",
      answer: (
        <>
          The number of seconds since 1970-01-01T00:00:00Z, without counting
          leap seconds. It is a single number that identifies an instant, with
          no time zone attached, which is what makes it good for storing times.
        </>
      ),
    },
    {
      question: "Is a Unix timestamp in seconds or milliseconds?",
      answer: (
        <>
          It depends on the API, and the two are easy to confuse. A value in
          seconds needs <code>* 1000</code> to become a JavaScript date; a value
          in milliseconds needs nothing. The{" "}
          <Link href="/tools/timestamp-converter/">timestamp converter</Link>{" "}
          shows both readings.
        </>
      ),
    },
    {
      question: "How do I get the current Unix timestamp?",
      answer: (
        <>
          <code>Math.floor(Date.now() / 1000)</code> in JavaScript, and{" "}
          <code>int(time.time())</code> in Python. Divide by 1000 first if the
          value is in milliseconds.
        </>
      ),
    },
    {
      question: "What is the year 2038 problem?",
      answer: (
        <>
          A signed 32-bit integer runs out on 2038-01-19T03:14:07Z. It affects
          systems that store timestamps in 32 bits; 64-bit values have no such
          limit.
        </>
      ),
    },
    {
      question: "Do Unix timestamps count leap seconds?",
      answer: (
        <>
          No. Unix time assumes every day has exactly 86,400 seconds, so during
          a leap second systems either repeat a second or pause.
        </>
      ),
    },
  ],
};

/** Plain text of a JSX answer, for the FAQPage structured data. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return `${node}`;
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node))
    return textOf(node.props.children);
  return "";
}

export function GuideFaq({ slug }: { slug: string }) {
  const items = FAQS[slug];
  if (!items) return null;

  return (
    <section aria-labelledby={`${slug}-faq`} className="mt-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: textOf(item.answer).replace(/\s+/g, " ").trim(),
            },
          })),
        }}
      />
      <h2 id={`${slug}-faq`}>Common questions</h2>
      <dl className="mt-4 space-y-4">
        {items.map((item) => (
          <div key={item.question}>
            <dt className="font-medium">{item.question}</dt>
            <dd className="mt-1 text-fg-muted">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
