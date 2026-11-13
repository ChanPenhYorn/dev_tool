import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "flutter-json-serialization";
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
        Flutter has two common ways to generate JSON code:{" "}
        <code>json_serializable</code> and <code>freezed</code>. They solve the
        same basic problem — writing <code>fromJson</code> and{" "}
        <code>toJson</code> for you — but they produce different classes and fit
        different parts of an app. This guide sets up both against the same
        response, shows what each generator writes, and covers the build errors
        that waste the most time.
      </p>
      <p>
        Every example was run on Flutter 3.47.9 / Dart 3.13.7. The package
        versions were json_serializable 6.15.2, json_annotation 4.12.0, freezed
        4.0.3, freezed_annotation 3.1.0 and build_runner 2.17.1. The code passes{" "}
        <code>dart analyze</code>, and the round-trip tests pass with{" "}
        <code>dart test</code>.
      </p>

      <h2>One response, two models</h2>
      <p>Both examples decode this payload:</p>
      <pre tabIndex={0}>
        <code>{`{
  "id": 101,
  "full_name": "Ada Lovelace",
  "joined_at": "2026-10-28T07:00:00Z",
  "score": 4.5,
  "team": { "id": 7, "name": "Core" },
  "tags": ["flutter", "dart"],
  "last_seen": null
}`}</code>
      </pre>

      <h2>Option 1: json_serializable</h2>
      <p>
        Use this when you want ordinary Dart classes and a small amount of
        generated code. Add the runtime annotation package and the two build
        packages:
      </p>
      <pre tabIndex={0}>
        <code>{`dependencies:
  json_annotation: 4.12.0

dev_dependencies:
  build_runner: 2.17.1
  json_serializable: 6.15.2`}</code>
      </pre>
      <p>
        The class stays hand-written. The annotations supply the JSON names and
        the generator supplies the two methods:
      </p>
      <pre tabIndex={0}>
        <code>{`import 'package:json_annotation/json_annotation.dart';

part 'json_serializable_user.g.dart';

@JsonSerializable(explicitToJson: true)
class JsonUser {
  final int id;

  @JsonKey(name: 'full_name')
  final String fullName;

  @JsonKey(name: 'joined_at')
  final DateTime joinedAt;

  final double score;
  final JsonTeam team;
  final List<String> tags;

  @JsonKey(name: 'last_seen')
  final DateTime? lastSeen;

  const JsonUser({
    required this.id,
    required this.fullName,
    required this.joinedAt,
    required this.score,
    required this.team,
    required this.tags,
    this.lastSeen,
  });

  factory JsonUser.fromJson(Map<String, dynamic> json) =>
      _$JsonUserFromJson(json);

  Map<String, dynamic> toJson() => _$JsonUserToJson(this);
}

@JsonSerializable()
class JsonTeam {
  final int id;
  final String name;

  const JsonTeam({required this.id, required this.name});

  factory JsonTeam.fromJson(Map<String, dynamic> json) =>
      _$JsonTeamFromJson(json);

  Map<String, dynamic> toJson() => _$JsonTeamToJson(this);
}`}</code>
      </pre>
      <p>Run the generator after adding or changing a model:</p>
      <pre tabIndex={0}>
        <code>{`dart run build_runner build`}</code>
      </pre>
      <p>
        For the root class, the generated <code>fromJson</code> is the same
        casts you would write by hand:
      </p>
      <pre tabIndex={0}>
        <code>{`JsonUser _$JsonUserFromJson(Map<String, dynamic> json) => JsonUser(
  id: (json['id'] as num).toInt(),
  fullName: json['full_name'] as String,
  joinedAt: DateTime.parse(json['joined_at'] as String),
  score: (json['score'] as num).toDouble(),
  team: JsonTeam.fromJson(json['team'] as Map<String, dynamic>),
  tags: (json['tags'] as List<dynamic>).map((e) => e as String).toList(),
  lastSeen: json['last_seen'] == null
      ? null
      : DateTime.parse(json['last_seen'] as String),
);`}</code>
      </pre>
      <p>
        The generated class has no custom equality. Two <code>JsonUser</code>{" "}
        objects with the same values are still different objects unless you
        write <code>==</code> and <code>hashCode</code> yourself.
      </p>

      <h2>Option 2: freezed</h2>
      <p>
        Use this when you want value equality, <code>copyWith</code>, sealed
        unions or pattern matching. Freezed generates the class body and can
        hand JSON to json_serializable:
      </p>
      <pre tabIndex={0}>
        <code>{`dependencies:
  freezed_annotation: 3.1.0
  json_annotation: 4.12.0

dev_dependencies:
  build_runner: 2.17.1
  freezed: 4.0.3
  json_serializable: 6.15.2`}</code>
      </pre>
      <p>
        Freezed 4 requires an <code>abstract class</code>, two <code>part</code>{" "}
        files and a const factory:
      </p>
      <pre tabIndex={0}>
        <code>{`import 'package:freezed_annotation/freezed_annotation.dart';

part 'freezed_user.freezed.dart';
part 'freezed_user.g.dart';

@freezed
abstract class FreezedUser with _$FreezedUser {
  @JsonSerializable(explicitToJson: true)
  const factory FreezedUser({
    required int id,
    @JsonKey(name: 'full_name') required String fullName,
    @JsonKey(name: 'joined_at') required DateTime joinedAt,
    required double score,
    required FreezedTeam team,
    required List<String> tags,
    @JsonKey(name: 'last_seen') DateTime? lastSeen,
  }) = _FreezedUser;

  factory FreezedUser.fromJson(Map<String, dynamic> json) =>
      _$FreezedUserFromJson(json);
}

@freezed
abstract class FreezedTeam with _$FreezedTeam {
  const factory FreezedTeam({
    required int id,
    required String name,
  }) = _FreezedTeam;

  factory FreezedTeam.fromJson(Map<String, dynamic> json) =>
      _$FreezedTeamFromJson(json);
}`}</code>
      </pre>
      <p>
        Freezed needs one analyzer exception. The <code>@JsonSerializable</code>{" "}
        annotation sits on a factory constructor, not a class, so the analyzer
        reports <code>invalid_annotation_target</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`analyzer:
  errors:
    invalid_annotation_target: ignore`}</code>
      </pre>
      <p>
        Put that in <code>analysis_options.yaml</code>. Without it, the code
        still generates and runs, but <code>dart analyze</code> reports the
        warning.
      </p>
      <p>
        The generated class gives value equality and <code>copyWith</code>{" "}
        without extra code:
      </p>
      <pre tabIndex={0}>
        <code>{`final a = FreezedUser.fromJson(jsonDecode(payload) as Map<String, dynamic>);
final b = FreezedUser.fromJson(jsonDecode(payload) as Map<String, dynamic>);

print(a == b);                 // true
print(a.copyWith(score: 5));   // same fields, score changed
print(a.copyWith(score: 5) == a); // false`}</code>
      </pre>

      <h2>Round-trip test for both</h2>
      <p>
        A model is not finished until it decodes a real response and encodes
        back to the same shape. This test works for either class:
      </p>
      <pre tabIndex={0}>
        <code>{`final user = JsonUser.fromJson(
  jsonDecode(payload) as Map<String, dynamic>,
);

expect(user.fullName, 'Ada Lovelace');
expect(user.joinedAt.toUtc(), DateTime.utc(2026, 10, 28, 7));
expect(user.team.name, 'Core');
expect(user.lastSeen, isNull);

final encoded = jsonEncode(user);
expect(encoded, contains('"full_name":"Ada Lovelace"'));
expect(encoded, contains('"team":{"id":7,"name":"Core"}'));
expect(encoded, contains('"last_seen":null'));`}</code>
      </pre>
      <p>
        For <code>FreezedUser</code>, the same assertions apply. Add{" "}
        <code>expect(decoded, equals(user))</code> only for freezed; the
        json_serializable class does not implement value equality.
      </p>

      <h2>Gotchas that cost time</h2>
      <h3>1. Keep toJson deeply map-shaped</h3>
      <p>
        <code>explicitToJson: true</code> makes <code>toJson()</code> return a
        plain map at every level. Without it, a nested model appears as an
        object:
      </p>
      <pre tabIndex={0}>
        <code>{`// Without explicitToJson: true
{team: Instance of 'JsonTeam'}

// With explicitToJson: true
{team: {id: 7}}`}</code>
      </pre>
      <p>
        <code>jsonEncode</code> can still encode the object because it calls the
        nested <code>toJson</code>. The difference appears when you inspect or
        send the map directly, or when another library expects nested maps.
        Setting it on the parent is the safer default.
      </p>

      <h3>2. Custom JSON names belong on the field</h3>
      <p>
        Use <code>@JsonKey(name: ...)</code> for <code>full_name</code>,{" "}
        <code>joined_at</code> and <code>last_seen</code>. Do not rename the
        Dart field to match the API; keep Dart camelCase and map the wire name.
        The generator keeps the original key in both directions.
      </p>

      <h3>3. DateTime.parse throws on bad input</h3>
      <pre tabIndex={0}>
        <code>{`DateTime.parse('not-a-date');
// FormatException: Invalid date format

DateTime.parse('2026-10-28T07:00:00');
// local DateTime: no offset in the input`}</code>
      </pre>
      <p>
        The generated code calls <code>DateTime.parse</code> directly. A null
        date is handled only when the field is nullable; a malformed string
        still throws. A string without an offset is read as local time, so call{" "}
        <code>.toUtc()</code> when the API means UTC. Validate dates at the
        boundary or map them to <code>String</code> until you know the format.
      </p>

      <h3>4. A missing key and a null value are both null</h3>
      <p>
        <code>json[&apos;last_seen&apos;]</code> returns <code>null</code> when
        the key is absent and when it is present with JSON <code>null</code>. A
        nullable field covers both. Use <code>containsKey</code> only for
        PATCH-style APIs where “not sent” and “clear it” mean different things.
        The{" "}
        <Link href="/guides/json-to-dart-null-safety/">
          JSON to Dart null-safety guide
        </Link>{" "}
        covers that distinction in detail.
      </p>

      <h3>5. build_runner 2.17.1 ignores --delete-conflicting-outputs</h3>
      <p>
        Older guides tell you to run{" "}
        <code>dart run build_runner build --delete-conflicting-outputs</code>.
        In 2.17.1 that flag is removed. It prints a warning and is ignored, so
        use the plain command. If stale generated files still cause trouble,
        clean and rebuild:
      </p>
      <pre tabIndex={0}>
        <code>{`dart run build_runner clean
dart run build_runner build`}</code>
      </pre>

      <h3>6. Generated files are build output</h3>
      <p>
        <code>*.g.dart</code> and <code>*.freezed.dart</code> are written by the
        generator; do not edit them by hand. Decide whether your repository
        commits them or generates them in CI, but do not mix both approaches.
        The <code>part</code> filenames must match the source file.
      </p>

      <h2>Which one should you use?</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Need</th>
            <th>Pick</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>A few small models, no build step</td>
            <td>Plain Dart with hand-written methods</td>
          </tr>
          <tr>
            <td>Normal API models, explicit fields, minimal generated code</td>
            <td>
              <code>json_serializable</code>
            </td>
          </tr>
          <tr>
            <td>
              Value equality, <code>copyWith</code>, sealed unions or pattern
              matching
            </td>
            <td>
              <code>freezed</code>
            </td>
          </tr>
          <tr>
            <td>Existing classes you do not want to rewrite</td>
            <td>
              <code>json_serializable</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        A common split is <code>freezed</code> for state and domain objects, and{" "}
        <code>json_serializable</code> for simple request and response models.
        Both can live in the same project.
      </p>

      <h2>Generate the starting classes</h2>
      <p>
        The <Link href="/tools/json-to-dart/">JSON to Dart generator</Link>{" "}
        writes both styles from a real response, including nested classes and
        nullable fields. Paste several items from one endpoint so the generated
        types reflect what the API actually sends, not one lucky sample. For the
        nullability rules and common runtime errors, see{" "}
        <Link href="/guides/json-to-dart-null-safety/">
          JSON to Dart models with null safety
        </Link>{" "}
        and{" "}
        <Link href="/guides/flutter-json-type-errors/">
          Flutter JSON type errors
        </Link>
        .
      </p>
    </GuideLayout>
  );
}
