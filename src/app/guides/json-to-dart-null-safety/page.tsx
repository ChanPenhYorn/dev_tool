import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "json-to-dart-null-safety";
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
        Under sound null safety, a Dart model says which fields are always there
        and which can be missing. That is the hard part of turning JSON into
        Dart: the class itself is boilerplate, but every <code>?</code> you
        leave out is a <code>_TypeError</code> waiting for the first response
        that does not match your sample. This guide builds a model from a
        real-looking API response, shows how to decide between required and
        nullable fields, and covers numbers, nested lists and dates.
      </p>
      <p>
        Every example and error message was run on Dart 3.13.7 (the Dart VM),
        and the code passes <code>dart analyze</code> with the recommended
        lints. The generated classes come from the{" "}
        <Link href="/tools/json-to-dart/">JSON to Dart</Link> generator on this
        site. The package examples use json_serializable 6.15.2, json_annotation
        4.12.0, freezed 4.0.3, freezed_annotation 3.1.0 and build_runner 2.17.1.
      </p>

      <h2>Start from several real items, not one</h2>
      <p>
        A generator can only infer types from what you paste. Here are two items
        from a product list, copied as they came from the API:
      </p>
      <pre tabIndex={0}>
        <code>{`[
  {
    "id": 101,
    "name": "Desk lamp",
    "price": 24.5,
    "discount": null,
    "tags": ["home", "lighting"],
    "seller": { "id": 7, "name": "Lumen Co" },
    "variants": [{ "sku": "DL-W", "stock": 3 }],
    "created_at": "2026-10-28T07:00:00Z"
  },
  {
    "id": 102,
    "name": "USB-C cable",
    "price": 5,
    "discount": 0.15,
    "tags": [],
    "seller": { "id": 9, "name": "Wired", "verified": true },
    "variants": [{ "sku": "UC-1M", "stock": 0, "color": "black" }],
    "created_at": "2026-10-30T02:15:00Z",
    "note": "Ships in 2 days"
  }
]`}</code>
      </pre>
      <p>
        Generate the model from the second item alone and it looks reasonable,
        but it is wrong in four places. It contains these lines:
      </p>
      <pre tabIndex={0}>
        <code>{`price: json['price'] as int,                        // 5 looked like an int
discount: (json['discount'] as num).toDouble(),     // never null in this item
tags: json['tags'] as List<dynamic>,                // [] says nothing about the items
note: json['note'] as String,                       // missing from other items`}</code>
      </pre>
      <p>Decoding the first item with that model fails on the price:</p>
      <pre tabIndex={0}>
        <code>{`type 'double' is not a subtype of type 'int' in type cast`}</code>
      </pre>
      <p>
        Change <code>price</code> to a <code>double</code> and it fails on the
        next field instead, because the first item&apos;s discount is{" "}
        <code>null</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`type 'Null' is not a subtype of type 'num' in type cast`}</code>
      </pre>
      <p>
        Fixing these one crash at a time is slow. Paste both items as an array
        instead. The generator merges every object it finds in the array, so a
        key that is missing from some items, or <code>null</code> in any of
        them, becomes nullable, and a number that is whole in one item and
        fractional in another becomes a <code>double</code>. Use as many real
        responses as you can get: the empty list, the unpaid order, the user
        without an avatar.
      </p>

      <h2>The generated class</h2>
      <p>
        With both items pasted and the root class named <code>Product</code>,
        the Plain Dart style produces this (plus <code>Seller</code> and{" "}
        <code>Variant</code> classes in the same style, where{" "}
        <code>verified</code> and <code>color</code> are nullable because only
        one item has them):
      </p>
      <pre tabIndex={0}>
        <code>{`class Product {
  final int id;
  final String name;
  final double price;
  final double? discount;
  final List<String> tags;
  final Seller seller;
  final List<Variant> variants;
  final String createdAt;
  final String? note;

  const Product({
    required this.id,
    required this.name,
    required this.price,
    this.discount,
    required this.tags,
    required this.seller,
    required this.variants,
    required this.createdAt,
    this.note,
  });

  factory Product.fromJson(Map<String, dynamic> json) => Product(
        id: json['id'] as int,
        name: json['name'] as String,
        price: (json['price'] as num).toDouble(),
        discount: (json['discount'] as num?)?.toDouble(),
        tags: (json['tags'] as List<dynamic>).map((e) => e as String).toList(),
        seller: Seller.fromJson(json['seller'] as Map<String, dynamic>),
        variants: (json['variants'] as List<dynamic>).map((e) => Variant.fromJson(e as Map<String, dynamic>)).toList(),
        createdAt: json['created_at'] as String,
        note: json['note'] as String?,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'price': price,
        'discount': discount,
        'tags': tags,
        'seller': seller.toJson(),
        'variants': variants.map((e) => e.toJson()).toList(),
        'created_at': createdAt,
        'note': note,
      };
}`}</code>
      </pre>
      <p>
        Both items decode with it, and <code>jsonEncode(product.toJson())</code>{" "}
        gives back the same keys. Two things change on the way back:{" "}
        <code>&quot;price&quot;: 5</code> becomes <code>5.0</code>, and keys
        that were missing come back as <code>null</code>. Most servers accept
        both; the sections below show how to change them if yours does not.
      </p>

      <h2>Required or nullable: the rules</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>In your samples, the key is</th>
            <th>Field type</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Present with a value in every item</td>
            <td>
              <code>required String name</code>
            </td>
          </tr>
          <tr>
            <td>Missing from some items</td>
            <td>
              <code>String? note</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>null</code> in some items
            </td>
            <td>
              <code>double? discount</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>null</code> in every item
            </td>
            <td>
              <code>dynamic</code>: the type is unknown, so look it up and
              replace it
            </td>
          </tr>
          <tr>
            <td>
              An empty list <code>[]</code> in every item
            </td>
            <td>
              <code>List&lt;dynamic&gt;</code>: replace with the real item type
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Samples only show what happened, not what the API promises. If the API
        documentation says a field is optional, make it nullable even if every
        sample has it. When you cannot tell, the tool&apos;s{" "}
        <strong>Make all fields nullable</strong> option makes every field
        nullable; that never crashes in <code>fromJson</code>, but every read
        then needs a null check.
      </p>

      <h3>A missing key and a null value look the same</h3>
      <p>
        Reading a missing key from a <code>Map</code> returns <code>null</code>,
        exactly like a key whose value is JSON <code>null</code>. Only{" "}
        <code>containsKey</code> tells them apart:
      </p>
      <pre tabIndex={0}>
        <code>{`final missing = jsonDecode('{"id": 1}') as Map<String, dynamic>;
final explicit = jsonDecode('{"id": 1, "note": null}') as Map<String, dynamic>;

print(missing['note']);                // null
print(explicit['note']);               // null
print(missing.containsKey('note'));    // false
print(explicit.containsKey('note'));   // true`}</code>
      </pre>
      <p>
        A <code>String?</code> field covers both cases. You only need{" "}
        <code>containsKey</code> for PATCH-style APIs where &quot;not sent&quot;
        means &quot;leave it alone&quot; and <code>null</code> means &quot;clear
        it&quot;.
      </p>

      <h3>Default values instead of null</h3>
      <p>
        When a missing value has an obvious meaning, such as an empty list or
        zero stock, a default keeps the field non-nullable:
      </p>
      <pre tabIndex={0}>
        <code>{`final stock = json['stock'] as int? ?? 0;
final tags = (json['tags'] as List<dynamic>? ?? const [])
    .map((e) => e as String)
    .toList();`}</code>
      </pre>
      <p>
        Do not use a default to hide a field that should always be there. An{" "}
        <code>id</code> of <code>0</code> or a <code>name</code> of{" "}
        <code>&apos;&apos;</code> moves the bug from <code>fromJson</code>,
        where the stack trace points at it, to some screen much later.
      </p>

      <h3>Why late does not help</h3>
      <p>
        <code>late</code> tells the compiler &quot;trust me, this will be set
        before it is read&quot;. For JSON fields that is the same promise as a
        non-nullable type, checked later and further from the cause:
      </p>
      <pre tabIndex={0}>
        <code>{`class Order {
  late final String note;

  Order.fromJson(Map<String, dynamic> json) {
    if (json['note'] != null) note = json['note'] as String;
  }
}

void main() {
  final order = Order.fromJson({'id': 1});
  print(order.note);
  // LateInitializationError: Field 'note' has not been initialized.
}`}</code>
      </pre>
      <p>
        If a value can be absent, say so with <code>String?</code>. Keep{" "}
        <code>late</code> for fields your own code sets after construction.
      </p>

      <h2>int vs double</h2>
      <p>
        JSON has one number type, but <code>jsonDecode</code> picks a Dart type
        from how the number is written:
      </p>
      <pre tabIndex={0}>
        <code>{`final json = jsonDecode('{"a": 1, "b": 1.0, "c": 1e3}') as Map<String, dynamic>;

json['a'].runtimeType;   // int
json['b'].runtimeType;   // double
json['c'].runtimeType;   // double (1000.0)`}</code>
      </pre>
      <p>
        So <code>json[&apos;price&apos;] as double</code> works for{" "}
        <code>24.5</code> and throws{" "}
        <code>
          type &apos;int&apos; is not a subtype of type &apos;double&apos;
        </code>{" "}
        the day the price is <code>5</code>. Read any field that can be
        fractional through <code>num</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`price: (json['price'] as num).toDouble(),
discount: (json['discount'] as num?)?.toDouble(),`}</code>
      </pre>
      <p>
        The generator does this for every field that has a decimal point or an
        exponent in any sample. It reads the numbers from the text you paste, so{" "}
        <code>1.0</code> counts as a <code>double</code> even though your
        browser&apos;s <code>JSON.parse</code> would turn it into <code>1</code>
        . A field that is a whole number in every sample stays <code>int</code>;
        if you know it can be fractional (prices, ratings, coordinates), change
        it to <code>double</code> by hand. On Flutter web the wrong cast can
        pass in the browser and only fail on a phone; the{" "}
        <Link href="/guides/flutter-json-type-errors/">
          Flutter JSON type errors
        </Link>{" "}
        guide shows why.
      </p>

      <h2>Nested objects and lists of objects</h2>
      <p>
        <code>jsonDecode</code> returns nested objects as{" "}
        <code>Map&lt;String, dynamic&gt;</code> and arrays as{" "}
        <code>List&lt;dynamic&gt;</code>, never as your classes. Each nested
        object needs its own <code>fromJson</code> call, and each list needs a{" "}
        <code>map</code> over its items:
      </p>
      <pre tabIndex={0}>
        <code>{`seller: Seller.fromJson(json['seller'] as Map<String, dynamic>),
variants: (json['variants'] as List<dynamic>)
    .map((e) => Variant.fromJson(e as Map<String, dynamic>))
    .toList(),
tags: (json['tags'] as List<dynamic>).map((e) => e as String).toList(),`}</code>
      </pre>
      <p>
        Casting the list directly, as in{" "}
        <code>json[&apos;tags&apos;] as List&lt;String&gt;</code>, fails even
        when every item is a string, because the list itself is a{" "}
        <code>List&lt;dynamic&gt;</code>. When the nested object or the list can
        be <code>null</code> or missing, the generator checks before converting:
      </p>
      <pre tabIndex={0}>
        <code>{`seller: json['seller'] == null ? null : Seller.fromJson(json['seller'] as Map<String, dynamic>),
variants: (json['variants'] as List<dynamic>?)?.map((e) => Variant.fromJson(e as Map<String, dynamic>)).toList(),

// and in toJson:
'seller': seller?.toJson(),
'variants': variants?.map((e) => e.toJson()).toList(),`}</code>
      </pre>
      <p>
        <code>toJson</code> must call <code>toJson()</code> on nested models
        too. Without it, <code>jsonEncode</code> receives a <code>Seller</code>{" "}
        object it cannot encode.
      </p>

      <h2>Dates and other hand edits</h2>
      <p>
        The generator leaves <code>created_at</code> as a <code>String</code>,
        because it cannot tell which strings are dates or which time zone the
        API means. Change date fields by hand. Here is an <code>Order</code>{" "}
        model after the usual edits: a <code>DateTime</code>, an optional date,
        a default list, and <code>toJson</code> leaving out <code>null</code>{" "}
        values instead of sending them:
      </p>
      <pre tabIndex={0}>
        <code>{`class Order {
  final int id;
  final double total;
  final DateTime createdAt;
  final DateTime? paidAt;
  final String? note;
  final List<String> tags;

  const Order({
    required this.id,
    required this.total,
    required this.createdAt,
    this.paidAt,
    this.note,
    this.tags = const [],
  });

  factory Order.fromJson(Map<String, dynamic> json) => Order(
        id: json['id'] as int,
        total: (json['total'] as num).toDouble(),
        createdAt: DateTime.parse(json['created_at'] as String),
        paidAt: json['paid_at'] == null
            ? null
            : DateTime.parse(json['paid_at'] as String),
        note: json['note'] as String?,
        tags: (json['tags'] as List<dynamic>? ?? const [])
            .map((e) => e as String)
            .toList(),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'total': total,
        'created_at': createdAt.toUtc().toIso8601String(),
        'paid_at': ?paidAt?.toUtc().toIso8601String(),
        'note': ?note,
        'tags': tags,
      };
}`}</code>
      </pre>
      <p>
        With{" "}
        <code>
          {'{"id": 7, "total": 30, "created_at": "2026-10-28T14:00:00+07:00"}'}
        </code>
        , <code>total</code> is <code>30.0</code>, <code>createdAt</code> is{" "}
        <code>2026-10-28 07:00:00.000Z</code>, and <code>toJson</code> gives{" "}
        <code>
          {
            '{"id":7,"total":30.0,"created_at":"2026-10-28T07:00:00.000Z","tags":[]}'
          }
        </code>
        . Without <code>created_at</code>, <code>fromJson</code> throws{" "}
        <code>
          type &apos;Null&apos; is not a subtype of type &apos;String&apos; in
          type cast
        </code>
        , which is what you want for a field that must be there.
      </p>
      <p>
        <code>&apos;note&apos;: ?note</code> is a null-aware map entry: the key
        is left out when the value is <code>null</code>. It needs Dart 3.8 or
        later in your <code>pubspec.yaml</code> SDK constraint; on older
        versions, write <code>if (note != null) &apos;note&apos;: note</code>.
        For Unix timestamps, offsets and{" "}
        <code>FormatException: Invalid date format</code>, see{" "}
        <Link href="/guides/flutter-datetime-json/">
          parse DateTime from JSON
        </Link>
        .
      </p>

      <h2>Plain Dart, json_serializable or freezed</h2>
      <p>
        The JSON to Dart tool writes all three styles from the same input. This
        section is a short comparison; the{" "}
        <Link href="/guides/flutter-json-serialization/">
          Flutter JSON serialization guide
        </Link>{" "}
        covers package setup, build_runner and freezed pitfalls in detail.
      </p>
      <p>They differ in what you maintain by hand:</p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Style</th>
            <th>What you get</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Plain Dart</td>
            <td>
              Classes with hand-readable <code>fromJson</code> and{" "}
              <code>toJson</code>
            </td>
            <td>
              No packages; you edit the casts yourself when the API changes
            </td>
          </tr>
          <tr>
            <td>json_serializable</td>
            <td>
              Annotated classes; <code>fromJson</code> and <code>toJson</code>{" "}
              are generated into a <code>.g.dart</code> part file
            </td>
            <td>
              <code>json_annotation</code>, plus <code>json_serializable</code>{" "}
              and <code>build_runner</code> as dev dependencies, and a build
              step after every model change
            </td>
          </tr>
          <tr>
            <td>freezed</td>
            <td>
              Immutable classes with value equality, <code>copyWith</code> and{" "}
              <code>toString</code>, using json_serializable for JSON
            </td>
            <td>The same build step, plus two more packages</td>
          </tr>
        </tbody>
      </table>
      <p>
        With json_serializable, the null-safety decisions move into annotations.
        This version of the <code>Order</code> model uses a default list and
        leaves out <code>null</code> values:
      </p>
      <pre tabIndex={0}>
        <code>{`import 'package:json_annotation/json_annotation.dart';

part 'order.g.dart';

@JsonSerializable(includeIfNull: false)
class Order {
  final int id;
  final double total;
  @JsonKey(name: 'created_at')
  final DateTime createdAt;
  final String? note;
  @JsonKey(defaultValue: <String>[])
  final List<String> tags;

  const Order({
    required this.id,
    required this.total,
    required this.createdAt,
    this.note,
    required this.tags,
  });

  factory Order.fromJson(Map<String, dynamic> json) => _$OrderFromJson(json);

  Map<String, dynamic> toJson() => _$OrderToJson(this);
}`}</code>
      </pre>
      <p>
        <code>dart run build_runner build</code> generates this{" "}
        <code>fromJson</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`Order _$OrderFromJson(Map<String, dynamic> json) => Order(
  id: (json['id'] as num).toInt(),
  total: (json['total'] as num).toDouble(),
  createdAt: DateTime.parse(json['created_at'] as String),
  note: json['note'] as String?,
  tags:
      (json['tags'] as List<dynamic>?)?.map((e) => e as String).toList() ?? [],
);`}</code>
      </pre>
      <p>
        It is the same code you would write by hand, so the same rules apply: a
        missing <code>created_at</code> throws the same{" "}
        <code>
          type &apos;Null&apos; is not a subtype of type &apos;String&apos; in
          type cast
        </code>
        . Two differences from the plain version: <code>int</code> fields are
        read through <code>num</code>, so <code>1.0</code> becomes{" "}
        <code>1</code> instead of throwing, and the generated{" "}
        <code>toJson</code> writes <code>createdAt.toIso8601String()</code>{" "}
        without converting to UTC first.
      </p>
      <p>
        Pick plain Dart for a handful of models or a package that should have no
        dependencies. Pick json_serializable when you have many models and the
        API changes often, since re-running the build is less work than editing
        casts. Pick freezed when you also want <code>copyWith</code> and{" "}
        <code>==</code>, for example for state objects. In a check with the
        freezed output for the product sample, two products decoded from the
        same JSON compared equal, and{" "}
        <code>product.copyWith(price: 19.99)</code> changed only the price.
        Plain classes compare by identity unless you write <code>==</code> and{" "}
        <code>hashCode</code> yourself.
      </p>
      <p>
        The tool page lists the exact <code>dart pub add</code> commands and the{" "}
        <code>invalid_annotation_target</code> setting that freezed needs.
      </p>

      <h2>A workflow that holds up</h2>
      <ol>
        <li>
          Collect several real responses, including edge cases: empty lists,
          optional fields left out, <code>null</code> values. Check they are
          valid JSON in the{" "}
          <Link href="/tools/json-formatter/">JSON formatter</Link>; a Flutter
          log of a <code>Map</code> is not JSON.
        </li>
        <li>
          Paste the items as one array into{" "}
          <Link href="/tools/json-to-dart/">JSON to Dart</Link>, name the root
          class, and pick a style. The input stays in your browser.
        </li>
        <li>
          Review the output: replace <code>dynamic</code> and{" "}
          <code>List&lt;dynamic&gt;</code>, turn date strings into{" "}
          <code>DateTime</code>, change whole-number fields that can be
          fractional to <code>double</code>, and make fields the API documents
          as optional nullable.
        </li>
        <li>
          Save the sample responses as test fixtures and decode them in a{" "}
          <code>flutter test</code> or <code>dart test</code>. When the backend
          changes, a failing test is cheaper than a red screen.
        </li>
      </ol>
      <p>
        Generate the starting classes with the{" "}
        <Link href="/tools/json-to-dart/">JSON to Dart generator</Link>, then
        make the nullability edits above. When a model still fails at runtime,
        the{" "}
        <Link href="/guides/flutter-json-type-errors/">
          Flutter JSON type errors
        </Link>{" "}
        guide lists each <code>is not a subtype of type</code> message and its
        fix.
      </p>
    </GuideLayout>
  );
}
