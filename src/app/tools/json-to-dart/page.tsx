import Link from "next/link";
import { JsonToDart } from "@/components/tools/JsonToDart";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("json-to-dart");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("json-to-dart")}
      intro={
        <p>
          Paste a JSON response to get null-safe Dart model classes with{" "}
          <code>fromJson</code> and <code>toJson</code>, ready for a Flutter
          app. Choose plain Dart with no dependencies, or annotated classes for{" "}
          <code>json_serializable</code> or <code>freezed</code>.
        </p>
      }
      privacy={
        <p>
          The JSON is read and the code is generated in your browser. Nothing is
          uploaded, logged or stored by this site, so you can paste real API
          responses.
        </p>
      }
      docs={
        <>
          <h2>How to use the JSON to Dart generator</h2>
          <ol>
            <li>
              Paste the JSON response into the left box. The{" "}
              <strong>Example</strong> button fills in a response with nested
              objects, a list of objects, a <code>null</code> field and a
              decimal, so you can see the choices before using your own.
            </li>
            <li>
              Set the class name. It becomes the name of the root class, and the
              name has to be a valid Dart identifier: a letter followed by
              letters or digits. The box turns red when it is not.
            </li>
            <li>
              Pick the style. <strong>Plain Dart</strong> needs no packages and
              gives you the classes with <code>fromJson</code> and{" "}
              <code>toJson</code> written out.{" "}
              <strong>json_serializable</strong> and <strong>freezed</strong>{" "}
              generate the same classes with the annotations those packages
              expect, plus the import and the <code>part</code> line they need.
            </li>
            <li>
              Tick <strong>Make all fields nullable</strong> when the API omits
              fields or returns them as <code>null</code>. A field that is{" "}
              <code>null</code> in the sample already comes out nullable without
              this.
            </li>
            <li>
              Copy the code. The key names are converted to{" "}
              <code>camelCase</code> fields, and the original key is always used
              to read the value: the plain style reads{" "}
              <code>{`json['first-name']`}</code> directly, and the annotated
              styles record it in a <code>@JsonKey(name: ...)</code>
              annotation.
            </li>
          </ol>
          <p>
            The generator reads the JSON as it is written, so a field that holds
            a number with no decimal point becomes an <code>int</code> and one
            written as <code>1.0</code> becomes a <code>double</code>.
          </p>

          <h2>How types are chosen</h2>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>JSON value</th>
                <th>Dart type</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>&quot;text&quot;</code>
                </td>
                <td>
                  <code>String</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>42</code>
                </td>
                <td>
                  <code>int</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>4.5</code>, <code>1.0</code>, <code>1e3</code>
                </td>
                <td>
                  <code>double</code>, read with{" "}
                  <code>(json[&apos;x&apos;] as num).toDouble()</code>
                </td>
              </tr>
              <tr>
                <td>
                  <code>true</code> / <code>false</code>
                </td>
                <td>
                  <code>bool</code>
                </td>
              </tr>
              <tr>
                <td>An object with keys</td>
                <td>A new class, named after its key</td>
              </tr>
              <tr>
                <td>
                  <code>{`{}`}</code>
                </td>
                <td>
                  <code>Map&lt;String, dynamic&gt;</code>
                </td>
              </tr>
              <tr>
                <td>An array</td>
                <td>
                  <code>List&lt;T&gt;</code>, with <code>T</code> taken from all
                  of its items
                </td>
              </tr>
              <tr>
                <td>
                  <code>null</code> only, or mixed types
                </td>
                <td>
                  <code>dynamic</code>
                </td>
              </tr>
            </tbody>
          </table>

          <h2>Rules worth knowing</h2>
          <ul>
            <li>
              <strong>Every item of an array is used.</strong> For a list of
              objects, the keys of all items are merged into one class. A key
              that is missing from some items, or is <code>null</code> in any of
              them, becomes nullable (<code>String?</code>).
            </li>
            <li>
              <strong>
                <code>1</code> and <code>1.5</code> in the same field give{" "}
                <code>double</code>.
              </strong>{" "}
              The number is read from the text you paste, so <code>1.0</code> is
              a <code>double</code>, as it is for Dart&apos;s{" "}
              <code>jsonDecode</code>.
            </li>
            <li>
              <strong>Keys become lowerCamelCase fields.</strong>{" "}
              <code>first_name</code> becomes <code>firstName</code>, and the
              original key is kept in <code>fromJson</code>, <code>toJson</code>{" "}
              and <code>@JsonKey</code>. Dart keywords and names such as{" "}
              <code>class</code>, <code>int</code> or <code>hashCode</code> get
              a <code>Value</code> suffix.
            </li>
            <li>
              <strong>List item classes are named in the singular.</strong>{" "}
              <code>orders</code> gives <code>Order</code> and{" "}
              <code>categories</code> gives <code>Category</code>. This is a
              simple English rule, so rename a class if the result reads oddly.
              Two classes with the same name get a number, such as{" "}
              <code>Page2</code>.
            </li>
            <li>
              <strong>A root array uses its items.</strong> Pasting{" "}
              <code>[{`{"id": 1}`}]</code> generates the item class; decode it
              with <code>.map(...)</code> on the list.
            </li>
          </ul>

          <h2>Using the generated code</h2>
          <p>With the plain Dart style, no packages are needed:</p>
          <pre tabIndex={0}>
            <code>{`import 'dart:convert';

final user = User.fromJson(jsonDecode(body) as Map<String, dynamic>);
print(user.fullName);
final back = jsonEncode(user.toJson());`}</code>
          </pre>
          <p>
            With <code>json_serializable</code>, save the code in a file named
            after the <code>part</code> line (for example <code>user.dart</code>
            ), add the packages and run the generator:
          </p>
          <pre tabIndex={0}>
            <code>{`dart pub add json_annotation dev:json_serializable dev:build_runner
dart run build_runner build`}</code>
          </pre>
          <p>
            In a Flutter project, use <code>flutter pub add</code> instead of{" "}
            <code>dart pub add</code>. The classes use{" "}
            <code>explicitToJson: true</code>, so nested objects are converted
            to maps by <code>toJson</code>.
          </p>
          <p>
            The <code>freezed</code> style produces immutable classes with{" "}
            <code>copyWith</code>, value equality and JSON support, in the{" "}
            <code>abstract class … with _$Name</code> syntax that freezed 3 and
            later require. Add these packages and run the same generator:
          </p>
          <pre tabIndex={0}>
            <code>{`dart pub add freezed_annotation json_annotation dev:freezed dev:json_serializable dev:build_runner
dart run build_runner build`}</code>
          </pre>
          <p>
            The <code>@JsonSerializable(explicitToJson: true)</code> annotation
            on each factory triggers the analyzer warning{" "}
            <code>invalid_annotation_target</code>. The freezed documentation
            recommends turning it off in <code>analysis_options.yaml</code>:
          </p>
          <pre tabIndex={0}>
            <code>{`analyzer:
  errors:
    invalid_annotation_target: ignore`}</code>
          </pre>

          <p>
            For a worked example that uses several real API responses to decide
            which fields are required and which must be nullable, see{" "}
            <Link href="/guides/json-to-dart-null-safety/">
              JSON to Dart models with null safety
            </Link>
            . It uses the classes this generator produces. For package setup and
            the json_serializable vs freezed decision, see{" "}
            <Link href="/guides/flutter-json-serialization/">
              Flutter JSON serialization
            </Link>
            .
          </p>

          <h2>Limitations</h2>
          <ul>
            <li>
              Types come from one sample. If the API sometimes sends{" "}
              <code>null</code> or leaves out a key that your sample has, the
              cast fails at runtime. Paste several items in an array, or tick{" "}
              <strong>Make all fields nullable</strong>.
            </li>
            <li>
              Dates stay <code>String</code>; the tool does not guess{" "}
              <code>DateTime</code> or enums. Change them by hand if you want
              them parsed; see{" "}
              <Link href="/guides/flutter-datetime-json/">
                parse DateTime from JSON
              </Link>
              . Hex colour strings also stay <code>String</code>; the{" "}
              <Link href="/tools/flutter-color/">Flutter Color converter</Link>{" "}
              shows how to turn them into a <code>Color</code>.
            </li>
            <li>
              Two keys with the same structure in different places produce two
              classes. Merge them by hand if they are the same model.
            </li>
          </ul>
          <p>
            The generated code was checked with <code>dart analyze</code>{" "}
            (recommended lints) and a decode-and-encode round trip on Dart
            3.13.5 for a set of test payloads, in all styles. The freezed output
            was checked with freezed 4.0.3, json_serializable 6.15.2 and
            build_runner 2.17.1 (2026-10-28).
          </p>

          <h2>Pasting a Flutter log</h2>
          <p>
            A map printed by <code>print</code> or <code>debugPrint</code>, such
            as <code>{`{id: 1, name: Ada}`}</code>, is not JSON. Use{" "}
            <strong>Try to repair</strong> to convert it first. Values in such
            logs have no quotes, so check the guessed types. The{" "}
            <Link href="/guides/common-json-errors/">common JSON errors</Link>{" "}
            guide explains other parse errors, and the{" "}
            <Link href="/tools/json-formatter/">JSON Formatter</Link> shows
            their exact position. For runtime errors such as{" "}
            <code>
              &apos;_Map&lt;String, dynamic&gt;&apos; is not a subtype of type
              &apos;List&lt;dynamic&gt;&apos;
            </code>
            , see{" "}
            <Link href="/guides/flutter-json-type-errors/">
              Flutter JSON type errors
            </Link>
            .
          </p>
        </>
      }
    >
      <JsonToDart />
    </ToolPage>
  );
}
