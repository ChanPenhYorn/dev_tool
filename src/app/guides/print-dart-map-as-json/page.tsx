import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "print-dart-map-as-json";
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
        You print an API response in Flutter, copy it from the console, paste it
        into a JSON tool, and it is rejected. That is because{" "}
        <code>print(map)</code> does not print JSON. This guide shows what Dart
        actually prints, how to print real JSON (compact or pretty), how to
        handle values that JSON cannot represent, and what to do when all you
        have is a log that was already printed the wrong way.
      </p>
      <p>
        All output below was produced with Dart 3.13.7, which is the Dart
        shipped with current Flutter.
      </p>

      <h2>Why print(map) is not JSON</h2>
      <p>
        <code>print</code> calls <code>toString()</code>, and{" "}
        <code>Map.toString()</code> is meant for people, not parsers:
      </p>
      <pre tabIndex={0}>
        <code>{`final user = {
  'userId': 1024,
  'name': 'Ada Lovelace',
  'roles': ['admin', 'editor'],
  'verified': true,
  'lastLogin': null,
  'address': {'city': 'Phnom Penh', 'zip': '12000'},
};

print(user);
// {userId: 1024, name: Ada Lovelace, roles: [admin, editor], verified: true, lastLogin: null, address: {city: Phnom Penh, zip: 12000}}`}</code>
      </pre>
      <p>
        No key or string is quoted. <code>debugPrint</code> takes a{" "}
        <code>String</code>, so <code>{`debugPrint('$user')`}</code> prints the
        same text. Worse, the output loses information: you cannot tell whether
        a value was a string or a number.
      </p>
      <pre tabIndex={0}>
        <code>{`print({'id': 7, 'code': '7', 'zip': '007', 'flag': 'true', 'note': null, 'empty': ''});
// {id: 7, code: 7, zip: 007, flag: true, note: null, empty: }`}</code>
      </pre>
      <p>
        <code>7</code> and <code>&apos;7&apos;</code> print the same, and so do
        the boolean <code>true</code> and the string{" "}
        <code>&apos;true&apos;</code>. A comma inside a value is ambiguous too:{" "}
        <code>{`{'name': 'Doe, John', 'city': 'Phnom Penh'}`}</code> prints as{" "}
        <code>{`{name: Doe, John, city: Phnom Penh}`}</code>.
      </p>

      <h2>Print real JSON with jsonEncode</h2>
      <p>
        <code>jsonEncode</code> from <code>dart:convert</code> produces valid,
        compact JSON with every type preserved:
      </p>
      <pre tabIndex={0}>
        <code>{`import 'dart:convert';

print(jsonEncode(user));
// {"userId":1024,"name":"Ada Lovelace","roles":["admin","editor"],"verified":true,"lastLogin":null,"address":{"city":"Phnom Penh","zip":"12000"}}`}</code>
      </pre>
      <p>
        Compare the last field: <code>&quot;zip&quot;:&quot;12000&quot;</code>{" "}
        keeps its quotes, so you can see it is a string. The ambiguous example
        above also comes out exactly:
      </p>
      <pre tabIndex={0}>
        <code>{`{"id":7,"code":"7","zip":"007","flag":"true","note":null,"empty":""}`}</code>
      </pre>

      <h2>Pretty-print JSON in Flutter</h2>
      <p>
        For readable logs, use <code>JsonEncoder.withIndent</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`print(const JsonEncoder.withIndent('  ').convert(user));
// {
//   "userId": 1024,
//   "name": "Ada Lovelace",
//   "roles": [
//     "admin",
//     "editor"
//   ],
//   "verified": true,
//   "lastLogin": null,
//   "address": {
//     "city": "Phnom Penh",
//     "zip": "12000"
//   }
// }`}</code>
      </pre>
      <p>
        A small helper keeps call sites short. It uses <code>debugPrint</code>,
        which Flutter&apos;s lints prefer over <code>print</code> in app code:
      </p>
      <pre tabIndex={0}>
        <code>{`import 'dart:convert';
import 'package:flutter/foundation.dart';

void debugPrintJson(Object? value) {
  debugPrint(const JsonEncoder.withIndent('  ').convert(value));
}`}</code>
      </pre>

      <h2>Errors you will hit, and the fixes</h2>
      <h3>
        Converting object to an encodable object failed: Instance of
        &apos;DateTime&apos;
      </h3>
      <p>
        JSON has no date type, so <code>jsonEncode</code> refuses a{" "}
        <code>DateTime</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`jsonEncode({'at': DateTime.utc(2026, 11, 5, 9, 30)});
// Converting object to an encodable object failed: Instance of 'DateTime'`}</code>
      </pre>
      <p>
        Pass a <code>toEncodable</code> function that converts what JSON cannot
        hold:
      </p>
      <pre tabIndex={0}>
        <code>{`jsonEncode(
  {'at': DateTime.utc(2026, 11, 5, 9, 30)},
  toEncodable: (o) => o is DateTime ? o.toIso8601String() : o,
);
// {"at":"2026-11-05T09:30:00.000Z"}`}</code>
      </pre>
      <p>
        For date handling in models, see{" "}
        <Link href="/guides/flutter-datetime-json/">
          DateTime and JSON in Flutter
        </Link>
        .
      </p>
      <h3>Your own classes: add toJson()</h3>
      <p>
        <code>jsonEncode</code> calls a <code>toJson()</code> method when an
        object has one, including objects nested in maps and lists:
      </p>
      <pre tabIndex={0}>
        <code>{`class User {
  User(this.id, this.name, this.joined);
  final int id;
  final String name;
  final DateTime joined;

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'joined': joined.toIso8601String(),
      };
}

jsonEncode({'users': [User(1, 'Ada', DateTime.utc(2026, 1, 2))]});
// {"users":[{"id":1,"name":"Ada","joined":"2026-01-02T00:00:00.000Z"}]}`}</code>
      </pre>
      <p>
        Without <code>toJson()</code>, the same call fails with{" "}
        <code>
          Converting object to an encodable object failed: Instance of
          &apos;Plain&apos;
        </code>
        . The <Link href="/tools/json-to-dart/">JSON to Dart generator</Link>{" "}
        writes <code>fromJson</code> and <code>toJson</code> for you from a
        sample response.
      </p>
      <h3>Instance of &apos;User&apos; in the log</h3>
      <p>
        Printing an object that has no <code>toString()</code> override gives
        nothing useful:
      </p>
      <pre tabIndex={0}>
        <code>{`print([User(1, 'Ada', DateTime.utc(2026, 1, 2))]);
// [Instance of 'User']`}</code>
      </pre>
      <p>
        The field values are not in that text, so no tool can recover them.
        Print <code>jsonEncode(value)</code> instead.
      </p>
      <h3>Map keys must be strings</h3>
      <p>
        JSON object keys are always strings. A map with <code>int</code> keys
        fails:
      </p>
      <pre tabIndex={0}>
        <code>{`jsonEncode({1: 'a'});
// Converting object to an encodable object failed: _Map len:1`}</code>
      </pre>
      <p>
        Convert the keys first, for example with{" "}
        <code>{`map.map((k, v) => MapEntry('$k', v))`}</code>.
      </p>

      <h2>Already have a printed Map? Convert it back</h2>
      <p>
        Sometimes the only copy of a response is a log line, from a teammate, a
        crash report or an HTTP logging interceptor that printed{" "}
        <code>toString()</code> output. The{" "}
        <Link href="/tools/json-formatter/">JSON formatter</Link> can convert
        it: paste the text and press <strong>Try to repair</strong>. It adds the
        quotes, keeps nested maps and lists, and removes log prefixes such as{" "}
        <code>flutter:</code> or <code>I/flutter (12345):</code>. For the first
        example above it returns:
      </p>
      <pre tabIndex={0}>
        <code>{`{
  "userId": 1024,
  "name": "Ada Lovelace",
  "roles": [
    "admin",
    "editor"
  ],
  "verified": true,
  "lastLogin": null,
  "address": {
    "city": "Phnom Penh",
    "zip": 12000
  }
}`}</code>
      </pre>
      <p>
        Look at <code>zip</code>: it was the string{" "}
        <code>&apos;12000&apos;</code> in Dart, but the printed text does not
        say so, and the repair reads it as the number <code>12000</code>. The
        same happens to <code>code: 7</code> and <code>flag: true</code> in the
        ambiguous example. Values with leading zeros, such as <code>007</code>,
        stay strings. The tool lists these guesses after each repair; check IDs,
        phone numbers and postal codes before relying on the result. A comma
        inside a value is kept when what follows does not look like the next
        key, so <code>{`{name: Doe, John, city: Phnom Penh}`}</code> becomes{" "}
        <code>{`{"name": "Doe, John", "city": "Phnom Penh"}`}</code>.
      </p>
      <p>
        The repair runs in your browser and nothing you paste is uploaded, which
        matters for logs that contain user data or tokens.
      </p>

      <h2>Generate a Dart model from a repaired log</h2>
      <ol>
        <li>
          <Link href="/tools/json-formatter/?example=flutter-map">
            Try a sample Flutter log in the JSON Formatter
          </Link>
          .
        </li>
        <li>
          Select <strong>Try to repair</strong> and review the inferred values.
          The example produces a JSON object with a numeric <code>userId</code>,
          a <code>roles</code> array and a null <code>lastLogin</code>.
        </li>
        <li>
          Select <strong>Generate Dart model</strong> to open the repaired
          object in JSON to Dart. The tool uses the sample to generate fields
          such as <code>int userId</code> and{" "}
          <code>List&lt;String&gt; roles</code>. Check fields that were null in
          the sample against your API contract.
        </li>
      </ol>

      <h2>Summary</h2>
      <ul>
        <li>
          <code>print(map)</code> and <code>{`debugPrint('$map')`}</code> print{" "}
          <code>toString()</code> output, not JSON, and lose the difference
          between strings, numbers and booleans.
        </li>
        <li>
          Log <code>jsonEncode(value)</code>, or{" "}
          <code>{`JsonEncoder.withIndent('  ').convert(value)`}</code> for
          pretty output.
        </li>
        <li>
          Give your classes a <code>toJson()</code> and pass{" "}
          <code>toEncodable</code> for values like <code>DateTime</code>.
        </li>
        <li>
          For a log that was already printed, repair it in the{" "}
          <Link href="/tools/json-formatter/">JSON formatter</Link> and check
          the values it had to guess.
        </li>
      </ul>
      <p>
        If the JSON is valid but decoding it in Flutter fails with errors such
        as{" "}
        <code>
          type &apos;String&apos; is not a subtype of type &apos;Map&lt;String,
          dynamic&gt;&apos;
        </code>
        , see{" "}
        <Link href="/guides/flutter-json-type-errors/">
          Flutter JSON type errors
        </Link>
        .
      </p>
    </GuideLayout>
  );
}
