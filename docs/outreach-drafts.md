# Outreach Drafts

Drafts for the owner to post by hand. Written 2026-10-28.

| Draft | Status |
|---|---|
| LinkedIn share of the dev.to article | Posted 2026-10-28 from the owner's account (text approved in chat; paid boost declined) |
| daily.dev | Not posted, by decision: its content guidelines (updated 2026-10-21) remove AI-generated content and content made mainly for self-promotion or backlinks. Only share there an article the owner writes personally. |
| 1. Reddit, r/FlutterDev | Not posted |
| 2. dev.to article | Published 2026-10-28 by the owner: https://dev.to/chanpenh/why-your-flutter-json-model-crashes-at-runtime-and-how-to-generate-one-that-doesnt-hf6 |

Every Dart snippet and error message below was run on Dart 3.13.5 (Dart VM, `dart run`) on 2026-10-28. The `Order` / `Item` model is the actual output of `generateDart` in `src/lib/tools/jsonToDart.ts` (plain style) for the sample JSON shown; it passed `dart analyze` with no issues and a decode and encode round trip.

## Posting notes

- **r/FlutterDev** has a "No advertising of apps" rule (added September 2023, according to mirrors of the mod announcement; the official rules page could not be fetched from here). Posts need either source code or an article with real Flutter insight. The repository is private on GitLab, so the post must stand on the insight. Read the current rules in the sidebar before posting.
- Say plainly that you built the tool. Hidden self-promotion gets removed and hurts the account.
- Post from an account with some history, and stay to answer comments for the first few hours.
- Do not cross-post the same text to many subreddits on the same day.
- dev.to: in the published HTML checked on 2026-10-28 the links to the site carry `rel="noopener noreferrer"` and no `nofollow`. dev.to may still add `nofollow` for new accounts, so do not count on link value; the article brings readers and can rank on its own. Add the tags `flutter`, `dart`, `json`, `beginners`.

## 1. Reddit, r/FlutterDev

**Title:** Two JSON casts that crash on the Dart VM even when your model "looks right"

**Body:**

I kept hitting the same two runtime errors when parsing API responses, so I wrote down why they happen.

**1. `int` is not a subtype of `double`**

`jsonDecode` keeps the number type from the text: `1.0` becomes a `double`, `1` becomes an `int`. So this works for one response and crashes for the next:

```dart
final json = jsonDecode('{"price": 1}') as Map<String, dynamic>;
final price = json['price'] as double;
// type 'int' is not a subtype of type 'double' in type cast
```

If a field can be a whole number in some responses, cast to `num` and convert:

```dart
final price = (json['price'] as num).toDouble(); // 1.0
```

**2. `List<dynamic>` is not a subtype of `List<String>`**

`jsonDecode` returns `List<dynamic>`, even when every item is a string, so a direct cast fails:

```dart
final json = jsonDecode('{"tags": ["a", "b"]}') as Map<String, dynamic>;
final tags = json['tags'] as List<String>;
// type 'List<dynamic>' is not a subtype of type 'List<String>' in type cast
```

Convert the items instead:

```dart
final tags = (json['tags'] as List).map((e) => e as String).toList();
// or: List<String>.from(json['tags'] as List)
```

**A third one that bites later:** a key present in your sample but missing or `null` in some real responses. `json['note'] as String` throws; it needs `String?`. If you generate a model from a single sample, paste an array of several real items so optional keys show up as nullable.

Disclosure: I got tired of writing these by hand, so I built a free JSON to Dart generator that runs in the browser (nothing is uploaded): https://tool.yornchanpenh.com/tools/json-to-dart/ . It reads number types from the raw text, so `1.0` stays a `double`, merges the keys of every array item, makes keys that are missing in some items nullable, and outputs plain Dart, json_serializable or freezed. Feedback on the generated code is welcome, especially cases where it gets a type wrong.

## 2. dev.to article

**Title:** Why your Flutter JSON model crashes at runtime (and how to generate one that doesn't)

**Tags:** flutter, dart, json, beginners

**Body:**

You write a model, the first API response parses fine, and a week later a crash report says:

```
type 'int' is not a subtype of type 'double' in type cast
```

Nothing in your code changed. The data did. Here are the three type errors I see most often with `jsonDecode`, why they happen, and how to write (or generate) models that survive real responses.

### 1. `int` vs `double`

Dart's `jsonDecode` reads the number type from the text. `1.0` is a `double`, `1` is an `int`:

```dart
import 'dart:convert';

void main() {
  final a = jsonDecode('{"price": 1.0}') as Map<String, dynamic>;
  print(a['price'].runtimeType); // double

  final b = jsonDecode('{"price": 1}') as Map<String, dynamic>;
  final price = b['price'] as double;
  // type 'int' is not a subtype of type 'double' in type cast
}
```

Many backends drop the `.0` for whole numbers, so a price of `3.0` arrives as `3`. The safe cast for any field that is "a number with decimals" is:

```dart
final price = (json['price'] as num).toDouble();
```

### 2. `List<dynamic>` vs `List<String>`

`jsonDecode` has no idea what your list should contain, so every JSON array becomes `List<dynamic>`:

```dart
final json = jsonDecode('{"tags": ["a", "b"]}') as Map<String, dynamic>;
final tags = json['tags'] as List<String>;
// type 'List<dynamic>' is not a subtype of type 'List<String>' in type cast
```

Cast each item instead of the list:

```dart
final tags = (json['tags'] as List<dynamic>).map((e) => e as String).toList();
```

Lists of objects work the same way, with `fromJson` on each item:

```dart
final items = (json['items'] as List<dynamic>)
    .map((e) => Item.fromJson(e as Map<String, dynamic>))
    .toList();
```

### 3. The key that is only sometimes there

You build the model from one sample response. In that sample every item has a `note`. In production some items don't, and `json['note'] as String` throws because the value is `null`. Any key that can be missing or `null` needs a nullable type, `String?`, and a non-`required` constructor parameter.

The fix is to look at more than one sample. If a key is missing from any item, or `null` in any item, it's nullable.

### A model that handles all three

Given this sample, where the second item has a `note` and the first doesn't:

```json
{
  "id": 7,
  "price": 1.0,
  "tags": ["new"],
  "items": [
    { "sku": "A1", "qty": 2 },
    { "sku": "B2", "qty": 1, "note": "gift" }
  ]
}
```

a model that survives real responses looks like this:

```dart
class Order {
  final int id;
  final double price;
  final List<String> tags;
  final List<Item> items;

  const Order({
    required this.id,
    required this.price,
    required this.tags,
    required this.items,
  });

  factory Order.fromJson(Map<String, dynamic> json) => Order(
        id: json['id'] as int,
        price: (json['price'] as num).toDouble(),
        tags: (json['tags'] as List<dynamic>).map((e) => e as String).toList(),
        items: (json['items'] as List<dynamic>).map((e) => Item.fromJson(e as Map<String, dynamic>)).toList(),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'price': price,
        'tags': tags,
        'items': items.map((e) => e.toJson()).toList(),
      };
}

class Item {
  final String sku;
  final int qty;
  final String? note;

  const Item({
    required this.sku,
    required this.qty,
    this.note,
  });

  factory Item.fromJson(Map<String, dynamic> json) => Item(
        sku: json['sku'] as String,
        qty: json['qty'] as int,
        note: json['note'] as String?,
      );

  Map<String, dynamic> toJson() => {
        'sku': sku,
        'qty': qty,
        'note': note,
      };
}
```

Decoding `{"id": 8, "price": 3, "tags": [], "items": [{"sku": "C3", "qty": 1}]}` with it gives `price` = `3.0` and `note` = `null`, with no exceptions.

### Generating it

I wrote that model by hand far too many times, so I built a free [JSON to Dart generator](https://tool.yornchanpenh.com/tools/json-to-dart/) (disclosure: it's my project). The model above is its actual output for the sample. It:

- runs entirely in the browser, so API responses are never uploaded,
- reads number types from the raw text, so `1.0` stays a `double` (JavaScript's `JSON.parse` would turn it into `1`),
- merges the keys of every item in an array and makes keys that are missing or `null` in some items nullable,
- outputs plain Dart (no packages), json_serializable or freezed,
- can repair a map printed by `print()` / `debugPrint` (like `{id: 1, name: Ada}`) into JSON first.

It does not guess `DateTime` or enums; dates stay `String`, so convert those by hand.

If you're debugging one of these errors right now, the guide [Flutter JSON Errors: "is not a subtype" Explained](https://tool.yornchanpenh.com/guides/flutter-json-type-errors/) covers more of them, including `'_Map<String, dynamic>' is not a subtype of type ...`.
