# Outreach Drafts

Drafts for the owner to post by hand. Written 2026-10-28.

| Draft | Status |
|---|---|
| LinkedIn share of the dev.to article | Posted 2026-10-28 from the owner's account (text approved in chat; paid boost declined) |
| dev.to replies to Lycore Development and Ahmed ZNOUDA | Posted 2026-10-30 at the owner's request |
| dev.to reply to Ahmed ZNOUDA's follow-up (`flutter test --platform chrome` in CI) | Posted 2026-11-05 at the owner's request; text approved in chat |
| Old-domain links in dev.to posts 2 and 3 | Replaced on 2026-11-05 at the owner's request: `tool.yornchanpenh.com/tools/json-to-dart/`, `/guides/flutter-json-type-errors/` and `/tools/svg-to-flutter/` now point to `https://devpenh.com/...`. Only the links changed; checked on the live posts. Search Console showed Google still picking `tool.yornchanpenh.com/` as the canonical for the homepage, and these were the last links pointing there. |
| 3. dev.to SVG article | Published 2026-10-30 (see section 3) |
| LinkedIn share of the SVG article | Posted 2026-10-30 from the owner's account at the owner's request |
| daily.dev | Not posted, by decision: its content guidelines (updated 2026-10-21) remove AI-generated content and content made mainly for self-promotion or backlinks. Only share there an article the owner writes personally. |
| 1. Reddit, r/FlutterDev | Not posted |
| 2. dev.to article | Published 2026-10-28 by the owner: https://dev.to/chanpenh/why-your-flutter-json-model-crashes-at-runtime-and-how-to-generate-one-that-doesnt-hf6 |
| 4. Stack Overflow answer: "String is not a subtype of Map<String, dynamic>" | Drafted 2026-11-04. **Do not post as written:** Stack Overflow bans AI-generated answers. Use it only as notes for an answer the owner writes personally. |
| 5. dev.to short post: JSON to Dart with null safety (canonical to devpenh.com) | Published 2026-11-04 at the owner's request from the owner's account: https://dev.to/chanpenh/your-dart-model-is-right-for-one-json-response-and-wrong-for-the-next-1gcg . dev.to AI disclosure set to "Fully Autonomous" (written by AI, not edited by the owner), canonical URL confirmed on the live page. |
| 7. dev.to short post: 401 Unauthorized with a JWT (canonical to devpenh.com) | Published 2026-11-05 at the owner's request from the owner's account: https://dev.to/chanpenh/401-unauthorized-with-a-valid-jwt-five-causes-i-check-first-1272 . Tags javascript, node, webdev, security. AI disclosure "Fully Autonomous"; canonical URL confirmed on the live page. |
| 9. dev.to short post: CSS box-shadow to Flutter (canonical to devpenh.com) | Saved 2026-11-11 as an unpublished draft in the owner's dev.to account (tags flutter, dart, css, mobile; AI disclosure "Fully Autonomous"; canonical URL set and shown as "Originally published at devpenh.com"). Claude's publish click was blocked by the permission check; the owner publishes it from the dev.to dashboard. |
| 6. Short share message (Discord, Telegram, Facebook groups) | Drafted 2026-11-04, not posted |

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

Disclosure: I got tired of writing these by hand, so I built a free JSON to Dart generator that runs in the browser (nothing is uploaded): https://devpenh.com/tools/json-to-dart/ . It reads number types from the raw text, so `1.0` stays a `double`, merges the keys of every array item, makes keys that are missing in some items nullable, and outputs plain Dart, json_serializable or freezed. Feedback on the generated code is welcome, especially cases where it gets a type wrong.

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

## 3. dev.to article: SVG to CustomPainter

Status: published 2026-10-30 from the owner's account at the owner's request: https://dev.to/chanpenh/draw-an-svg-icon-in-flutter-without-a-package-svg-path-commands-to-custompainter-2fa1 (AI disclosure set to "Fully Autonomous", because the owner approved it without editing). The `CheckIconPainter` below is the tool's actual output (precision 2) and passes `flutter analyze` on Flutter 3.47.7. The command mapping and arc parameters were checked by rendering 12 test SVGs with generated painters and comparing them with Chrome (see next-tools-research.md).

**Title:** Draw an SVG icon in Flutter without a package: SVG path commands to CustomPainter

**Tags:** flutter, dart, svg, tutorial

**Body:**

`flutter_svg` is the right answer when you need to show a lot of SVG files. But for a single icon you want to animate, recolour per path, clip with, or ship with zero dependencies, a plain `CustomPainter` is often nicer. The good news: SVG path data maps almost one to one onto Flutter's `Path` API.

### The command table

| SVG | Flutter `Path` |
|---|---|
| `M x y` | `moveTo(x, y)` |
| `L x y` | `lineTo(x, y)` |
| `H x` / `V y` | `lineTo` with the other coordinate unchanged |
| `C x1 y1 x2 y2 x y` | `cubicTo(x1, y1, x2, y2, x, y)` |
| `Q x1 y1 x y` | `quadraticBezierTo(x1, y1, x, y)` |
| `A rx ry rot large sweep x y` | `arcToPoint(Offset(x, y), radius: Radius.elliptical(rx, ry), rotation: rot, largeArc: large == 1, clockwise: sweep == 1)` |
| `Z` | `close()` |

Lowercase (relative) commands have `relative…` versions (`relativeLineTo`, `relativeCubicTo`, `relativeArcToPoint` and so on), or you can add the current point yourself.

Two commands have no direct method:

- `S` and `T` are "smooth" curves. Their first control point is the previous curve's last control point mirrored around the current point: `x1 = 2 * currentX - previousX2`, `y1 = 2 * currentY - previousY2`. If the previous command was not a curve of the same kind, the control point is the current point.
- `A` looks scary, but Flutter's `arcToPoint` takes exactly SVG's endpoint parameters. The only translation is the flags: `large-arc-flag` → `largeArc`, `sweep-flag` 1 → `clockwise: true`. `rotation` is in degrees, like SVG. A radius of 0 means a straight line in SVG, so draw a `lineTo` instead.

### Scaling the viewBox

SVG coordinates live in the `viewBox`. To fit them into whatever size the widget gets, scale uniformly and centre, which is what browsers do by default (`xMidYMid meet`):

```dart
final scale = math.min(size.width / 48, size.height / 48);
canvas.translate((size.width - 48 * scale) / 2, (size.height - 48 * scale) / 2);
canvas.scale(scale);
```

If the viewBox does not start at `0 0`, add `canvas.translate(-minX, -minY)` after the scale.

### A full example

This icon:

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
  <rect x="4" y="4" width="40" height="40" rx="8" fill="#1E88E5"/>
  <path d="M14 25L21 32L35 17" stroke="white" stroke-width="4"
        stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

becomes:

```dart
import 'dart:math' as math;

import 'package:flutter/widgets.dart';

class CheckIconPainter extends CustomPainter {
  const CheckIconPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final scale = math.min(size.width / 48, size.height / 48);
    canvas.translate((size.width - 48 * scale) / 2, (size.height - 48 * scale) / 2);
    canvas.scale(scale);

    // rect with rx="8": straight edges joined by arcs
    final path0 = Path()
      ..moveTo(12, 4)
      ..lineTo(36, 4)
      ..arcToPoint(const Offset(44, 12), radius: const Radius.circular(8))
      ..lineTo(44, 36)
      ..arcToPoint(const Offset(36, 44), radius: const Radius.circular(8))
      ..lineTo(12, 44)
      ..arcToPoint(const Offset(4, 36), radius: const Radius.circular(8))
      ..lineTo(4, 12)
      ..arcToPoint(const Offset(12, 4), radius: const Radius.circular(8))
      ..close();
    canvas.drawPath(path0, Paint()..color = const Color(0xFF1E88E5));

    final path1 = Path()
      ..moveTo(14, 25)
      ..lineTo(21, 32)
      ..lineTo(35, 17);
    canvas.drawPath(
      path1,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 4
        ..color = const Color(0xFFFFFFFF)
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
```

Use it with `CustomPaint(size: const Size(48, 48), painter: const CheckIconPainter())`.

### Gotchas worth knowing

- **Default fill is black.** An SVG shape with no `fill` attribute is filled black, and `stroke` defaults to none. `fill="none"` on the root is inherited by every child.
- **`<line>` is never filled**, even if a fill is inherited. Only its stroke draws.
- **SVG colours are alpha-last, Flutter's are alpha-first.** `#1E88E580` in SVG is `Color(0x801E88E5)` in Flutter.
- **Group opacity** applies to the group as a whole in SVG. Multiplying it into each child's colour is close, but overlapping children inside a translucent group will look slightly different.
- **Text, gradients and `<use>` need work first.** Convert text to paths in your editor, and expand clones.

### How I checked the mapping

I wrote a small converter and tested it the boring way: twelve SVGs covering every path command, all four arc flag combinations, rotated and too-small arc radii, basic shapes, nested transforms and real Figma and Inkscape exports were drawn by the generated painters in `flutter test` (via `PictureRecorder` → `toImage`) and compared pixel by pixel with Chrome's rendering of the same files. Differences stayed under 0.6% of pixels, all on anti-aliased edges. Flipping a single arc flag on purpose produced 6.8% strongly different pixels, so the check does catch real mistakes.

The converter is free and runs in the browser (disclosure: I built it): [SVG to Flutter CustomPainter](https://tool.yornchanpenh.com/tools/svg-to-flutter/). It lists anything it could not convert instead of silently dropping it.

## 4. Stack Overflow answer: "type 'String' is not a subtype of type 'Map<String, dynamic>'"

Drafted 2026-11-04. Every line of code and both error messages were run on Dart 3.13.7 (`dart run`) the same day.

**How to use it:** search Stack Overflow for this error and answer only a question whose code really shows one of these two causes. Adapt the names to the asker's code. Stack Overflow requires that answers stand on their own and that you disclose any link to your own site; never post the same text on several questions (that is flagged as spam). Prefer questions without an accepted answer, or add only what existing answers miss.

**Answer:**

> This error means a `String` reached code that expects a decoded map. There are two usual causes.
>
> **1. The body was never decoded.** `response.body` is a `String`. Passing it straight to `fromJson` fails:
>
> ```dart
> User.fromJson(response.body);
> // type 'String' is not a subtype of type 'Map<String, dynamic>'
> ```
>
> Decode it first:
>
> ```dart
> final user = User.fromJson(jsonDecode(response.body) as Map<String, dynamic>);
> ```
>
> **2. The server double-encoded the JSON.** If the body looks like `"{\"id\": 1}"` (a JSON string that contains JSON), one `jsonDecode` returns a `String`, and you get the same error. The real fix belongs on the server; as a client-side workaround, decode again when the first result is a string:
>
> ```dart
> Object? value = jsonDecode(response.body);
> if (value is String) value = jsonDecode(value);
> final json = value as Map<String, dynamic>;
> ```
>
> To see which case you have, print `response.body` and check whether it starts with `{` or with `"`.
>
> (Disclosure: I run devpenh.com. Other JSON type errors in Flutter, such as `List<dynamic>` vs `List<String>` and `int` vs `double`, are collected with fixes at https://devpenh.com/guides/flutter-json-type-errors/ .)

## 5. dev.to short post: JSON to Dart with null safety

Drafted 2026-11-04. A short version of the guide at https://devpenh.com/guides/json-to-dart-null-safety/, not a copy. The front matter sets `canonical_url` so search engines treat the guide as the original and the dev.to post does not compete with it. Code and errors are taken from the guide, where they were run on Dart 3.13.7.

```
---
title: Your Dart model is right for one JSON response and wrong for the next
published: false
tags: flutter, dart, json, beginners
canonical_url: https://devpenh.com/guides/json-to-dart-null-safety/
---
```

Generating a Dart model from one sample response is fast, and it is usually wrong in a few places. Here is a product item from an API:

```json
{
  "id": 102,
  "name": "USB-C cable",
  "price": 5,
  "discount": 0.15,
  "tags": [],
  "note": "Ships in 2 days"
}
```

A model built from this item alone guesses:

```dart
price: json['price'] as int,                        // 5 looked like an int
discount: (json['discount'] as num).toDouble(),     // never null in this item
tags: json['tags'] as List<dynamic>,                // [] says nothing about the items
note: json['note'] as String,                       // missing from other items
```

The next item has `"price": 24.5` and `"discount": null`, and decoding it fails:

```
type 'double' is not a subtype of type 'int' in type cast
```

Fix that and it fails on the next field:

```
type 'Null' is not a subtype of type 'num' in type cast
```

The rule of thumb under sound null safety:

| In your samples, the key is | Field type |
|---|---|
| Present with a value in every item | `required String name` |
| Missing from some items | `String? note` |
| `null` in some items | `double? discount` |
| A whole number in one item, fractional in another | `double`, read with `(json['price'] as num).toDouble()` |

So build models from several real responses, not one: the empty list, the item without a discount, the one with a note. The full guide covers `late` (and why it does not help here), nested lists, dates and json_serializable vs freezed: https://devpenh.com/guides/json-to-dart-null-safety/

Disclosure: I built the free JSON to Dart generator on that site (https://devpenh.com/tools/json-to-dart/). Paste an array of items and it merges them, so keys missing from some items come out nullable. It runs in the browser; nothing is uploaded.

## 6. Short share message

Drafted 2026-11-04 for Flutter Discord servers, Telegram and Facebook groups (including Cambodian developer groups). Post only in a channel that allows sharing resources (often `#showcase` or `#resources`), once per group, and stay to answer questions. Translate it into Khmer for Khmer-language groups if that reads more naturally.

> I made a set of free Flutter and JSON tools that run fully in the browser (nothing is uploaded): JSON to Dart models (plain, json_serializable or freezed), hex/rgb to Flutter `Color`, SVG to `CustomPainter`, BoxShadow, plus a JSON formatter and diff. There is also a guide to the common `is not a subtype` JSON errors in Flutter. https://devpenh.com
> Feedback welcome, especially if a generated model gets a type wrong.

## 7. dev.to short post: 401 Unauthorized with a JWT

Drafted 2026-11-05. A short version of https://devpenh.com/guides/debug-401-unauthorized-jwt/, not a copy, with `canonical_url` pointing to the guide. Error messages and outputs are from the guide, where they were run on Node.js 24.21.0 with jsonwebtoken 9.0.2, express 5.1.0 and cors 2.8.5.

```
---
title: 401 Unauthorized with a valid JWT? Five causes I check first
published: false
tags: javascript, node, webdev, security
canonical_url: https://devpenh.com/guides/debug-401-unauthorized-jwt/
---
```

"The token is fine, it works in Postman, but the API returns 401." A 401 with a JWT is one of two problems: the token never reached the verifier in the right shape, or it arrived and failed a check. These are the causes I check first. Every error message below was run on Node.js 24 with `jsonwebtoken` 9.0.2.

**1. Read the response header first**

A good API says why it rejected you:

```
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="api", error="invalid_token", error_description="token expired"
```

No `error` attribute usually means the server found no token at all. `error="invalid_token"` means it found one and verification failed.

**2. The header is not exactly `Bearer <token>`**

All of these fail inside the library with the same unhelpful message:

```js
jwt.verify("Bearer " + token, secret);     // JsonWebTokenError: invalid token
jwt.verify(JSON.stringify(token), secret); // JsonWebTokenError: invalid token  (quotes from localStorage)
jwt.verify(token + "\n", secret);          // JsonWebTokenError: invalid token  (copied from a terminal)
jwt.verify("", secret);                    // JsonWebTokenError: jwt must be provided
```

`Bearer undefined` on the client ends up as the last one.

**3. The verifier and the token disagree**

```
invalid signature                                    -> different secret/key, often another environment
jwt expired                                          -> exp is in the past
jwt audience invalid. expected: api://orders         -> token issued for another API
jwt issuer invalid. expected: https://auth.example.com -> staging token sent to production
invalid algorithm                                    -> RS256 token, HS256 verifier
```

Decode the token (no secret needed) and compare `alg`, `aud`, `iss` and `exp` with your verify options.

**4. It only fails in the browser**

If curl works and the browser shows a CORS error, look for the `OPTIONS` preflight. Browsers never attach the token to it, so an auth middleware that runs first answers 401 and the browser reports a CORS failure. Put CORS before auth:

```js
app.use(cors({ origin: "http://localhost:5173" }));
app.use(requireAuth);
```

**5. A redirect dropped the header**

`fetch` (browsers and Node) removes `Authorization` when a redirect goes to another origin, so an `http` to `https` or a host redirect can silently strip it.

One trap that does *not* give a 401: an `exp` set with `Date.now()` (milliseconds) passes verification, because the token now expires tens of thousands of years from now.

The full checklist, with a tested Express middleware that returns a useful `WWW-Authenticate` header, is here: https://devpenh.com/guides/debug-401-unauthorized-jwt/

Disclosure: I run that site. Its JWT decoder (https://devpenh.com/tools/jwt-decoder/) decodes tokens in the browser, so you can inspect a real token from a failing request without sending it anywhere.

*This post was written with AI assistance; the code and error messages were run and checked before publishing.*

## 9. dev.to short post: CSS box-shadow to Flutter (canonical to devpenh.com)

Drafted 2026-11-11. A short version of https://devpenh.com/guides/css-box-shadow-to-flutter/, not a copy, with `canonical_url` pointing to the guide. Values and snippets are from the guide, where they were run on Flutter 3.47.9 / Dart 3.13.7 with `flutter test` (including pixel reads) and `flutter analyze`.

```
---
title: Your Flutter shadow doesn't match the CSS. Here's the blur formula (and why ClipRRect hides it)
published: false
tags: flutter, dart, css, mobile
canonical_url: https://devpenh.com/guides/css-box-shadow-to-flutter/
---
```

A design says `box-shadow: 0 4px 12px rgba(0,0,0,0.1)`. You write `BoxShadow(offset: Offset(0, 4), blurRadius: 12)` and the Flutter shadow comes out wider and softer than the mockup. The numbers look identical, but the blur is measured differently.

**The blur formula**

Both blur with a Gaussian, but they turn your number into its standard deviation (sigma) differently:

```
CSS:     sigma = blur / 2
Flutter: sigma = blurRadius * 0.57735 + 0.5
```

So `blurRadius: 12` is sigma 7.43, while CSS `12px` is sigma 6. To match CSS:

```
blurRadius = (cssBlur / 2 - 0.5) / 0.57735
```

| CSS blur | Flutter blurRadius |
|---|---|
| 4px | 2.6 |
| 12px | 9.53 |
| 24px | 19.92 |

You can check any value with `BoxShadow(blurRadius: 9.53).blurSigma` (about 6.0).

**The full card**

```dart
const cardDecoration = BoxDecoration(
  color: Colors.white,
  borderRadius: BorderRadius.all(Radius.circular(12)),
  boxShadow: [
    BoxShadow(
      color: Color(0x1A000000), // rgba(0,0,0,0.1)
      offset: Offset(0, 4),
      blurRadius: 9.53,
    ),
  ],
);
```

Alpha comes first in `Color(0xAARRGGBB)`: 0.1 × 255 rounds to 26, which is `0x1A`. `Colors.black.withValues(alpha: 0.1)` gives the same colour.

**Why the shadow vanishes**

The shadow is painted outside the box. Wrap the decorated container in a `ClipRRect` (to round an image, say) and the shadow is clipped away with everything else. Move the clip inside:

```dart
Container(
  decoration: cardDecoration,
  child: ClipRRect(
    borderRadius: BorderRadius.circular(12),
    child: Image.asset('assets/photo.jpg', fit: BoxFit.cover),
  ),
)
```

I checked this by reading pixels in a widget test: 5px below the card, the outer `ClipRRect` gave pure white; the inner one kept the shadow.

**Testing shadows: one trap**

`flutter_test` sets `debugDisableShadows = true`, which paints every shadow solid with no blur. My first pixel test "proved" the blur was missing. Set it to `false` before pumping, and back to `true` before the test ends, or the test fails with "The value of a painting debug variable was changed by the test."

The full guide also covers layered shadows, an inset-shadow `CustomPainter`, text shadows and when to use `Material(elevation:)` instead: https://devpenh.com/guides/css-box-shadow-to-flutter/

Disclosure: I run that site. Its BoxShadow generator (https://devpenh.com/tools/flutter-box-shadow/) converts a pasted CSS `box-shadow` and previews it the way Flutter paints it, in the browser.

*This post was written with AI assistance; the code and values were run and checked before publishing.*

## 8. Link-building drafts (2026-11-05)

Drafted for the owner to post from their own accounts. Facts checked on 2026-11-05: 12 tools and 23 guides live; every tool runs in the browser and uploads nothing; the source repository is **private**, so none of these drafts call the site open source. Each platform's own rules must be read before posting; nothing here has been submitted.

### 8a. awesome-flutter pull request

**Not eligible (checked 2026-11-06).** The repository's `contributing.md` says "35 stars minimum are required to apply" (stars on the project's own repository) and "Do not commit on README, use SOURCE.md". DevPenh's source is a private GitLab repository with no GitHub stars, so a pull request would be rejected. Do not submit unless the code is published on GitHub and reaches 35 stars; then add the line below at the end of the Utilities section in `source.md`, with the author link `https://github.com/ChanPenhYorn`, and drop "Flutter" from the description as the guidelines ask.

Repository: https://github.com/Solido/awesome-flutter (README, section **Utilities**, which already lists web tools such as FlutterIcon). No CONTRIBUTING file or PR template was found on 2026-11-05. Entries follow the pattern `- [Name](url) - Description by [Author](profile).`; replace `<github-username>` with the owner's GitHub profile.

Line to add at the end of the Utilities list:

```
- [DevPenh Flutter tools](https://devpenh.com/tools/) - Browser-based JSON to Dart model generator (plain, json_serializable, freezed), hex to Flutter `Color`, SVG to `CustomPainter` and CSS box-shadow to `BoxShadow` converters; nothing is uploaded by [Yorn Chanpenh](https://github.com/<github-username>).
```

PR title: `Add DevPenh Flutter tools to Utilities`

PR description:

```
Adds a small set of free web utilities for Flutter developers to the Utilities section, next to FlutterIcon:

- JSON to Dart: null-safe models from a real API response, as plain classes, json_serializable or freezed. Paste several items and keys missing from some become nullable.
- Hex/RGB to Flutter Color, SVG path to CustomPainter, CSS box-shadow to BoxShadow.

Everything runs in the browser; no input is sent to a server. Disclosure: I made it.
```

### 8b. AlternativeTo listing

Submit at https://alternativeto.net/ (needs an account; the owner creates it).

- Name: DevPenh
- URL: https://devpenh.com/
- Category / tags: Developer Tools; json, json-formatter, flutter, dart, jwt, developer-utilities
- Platforms: Web (Online)
- License: Free (not open source)
- Short description (≤ 140 characters):
  `Free developer tools that run in your browser: JSON formatter, diff, JSON to Dart, JWT decoder, regex tester and Flutter converters.`
- Long description:
  `DevPenh is a set of free developer utilities that run entirely in the browser, so pasted data is never uploaded. It includes a JSON formatter and validator that can repair Flutter/Dart Map log output, a JSON diff that can ignore array order, a JSON to JSON Schema generator with validation, JSON to Dart model generation (plain, json_serializable or freezed), a JWT decoder, timestamp, Base64 and URL converters, a regex tester and Flutter converters for colors, SVG paths and box shadows. Each tool has documentation, and the site publishes tested guides on JSON, JWT and Flutter topics.`
- Suggested "alternative to": JSONLint, JSON Formatter (jsonformatter.org), jwt.io, regex101, quicktype. Only add those the listing form accepts.

### 8c. Product Hunt

Launch from the owner's account. Product Hunt does not allow fake upvotes or asking for votes in bulk; share the launch normally.

- Name: DevPenh
- Tagline (≤ 60 characters): `Developer tools that never upload your data`
- Description (≤ 260 characters):
  `12 free developer tools that run entirely in your browser: JSON formatter and diff, JSON to Dart and JSON Schema, JWT decoder, regex tester, timestamp, Base64 and URL converters, and Flutter helpers for colors, SVG and shadows. Nothing you paste leaves your device.`
- Topics: Developer Tools, Productivity, Web App
- First comment from the maker:
  `Hi, I'm Chanpenh, a Flutter developer in Phnom Penh. I built DevPenh because I kept pasting API responses and tokens into random online tools without knowing where the data went. Every tool here runs in the browser, so nothing is uploaded. The parts I use most: the JSON formatter can turn a Flutter print(map) log back into JSON, and JSON to Dart merges several sample items so missing keys become nullable. Feedback on what breaks or what is missing is very welcome.`

### 8d. r/FlutterDev post

Claude cannot post on Reddit (the browser extension blocks reddit.com); the owner posts. Read the subreddit rules in the sidebar first: self-promotion is usually limited, so post once, answer comments, and do not repost.

Title: `I made a JSON to Dart generator that merges several API samples so missing keys become nullable (runs in the browser)`

Body:

```
Generating a model from one sample response is fast and usually wrong: a price that is 5 in one item is 24.5 in the next, and a key that exists in one item is missing in another. You only find out at runtime with "type 'double' is not a subtype of type 'int'" or "type 'Null' is not a subtype of type 'String'".

So the generator takes an array of real items and merges them: a key missing from some items becomes nullable, a number that is sometimes fractional becomes double, and you can output plain classes, json_serializable or freezed.

https://devpenh.com/tools/json-to-dart/

It runs entirely in the browser; nothing is uploaded. There is also a write-up of the null-safety rules it follows: https://devpenh.com/guides/json-to-dart-null-safety/

Disclosure: I built it. If it generates a wrong type for your JSON, I'd like to see the sample.
```

## 9. Cross-posts and launch listings (2026-11-06)

Checked on 2026-11-06 (see the notes): Flutter Weekly (`flutterweekly.net`) now redirects to an unrelated GitHub organisation, so it is treated as discontinued. JavaScript Weekly and Node Weekly show no public link-submission path; Cooperpress lists only a general contact form and `editor@cooperpress.com` without saying it takes suggestions, so they are low priority. DevHunt's "Submit" link leads to a login. Hashnode's and Medium's help pages could not be fetched (DNS failure and HTTP 403), so the canonical steps below are from general knowledge and marked [unverified]; confirm on screen before publishing.

### 9a. Hashnode and Medium cross-posts

**Status 2026-11-06:**

- Medium: published "401 Unauthorized with a valid JWT? Five causes I check first" at the owner's request: https://medium.com/@yornchanpenh666/401-unauthorized-with-a-valid-jwt-five-causes-i-check-first-a01610dc8afb . Canonical set to `https://devpenh.com/guides/debug-401-unauthorized-jwt/` in Story settings → Advanced Settings → Customize Canonical Link (checked in the live page's HTML). The import kept all four code blocks. Medium does not set a canonical automatically on import: the box was unticked with the dev.to URL prefilled.
- Medium: the imports of "Your Dart model is right for one JSON response…" (the null-safety table and two error blocks were dropped) and "Why your Flutter JSON model crashes at runtime" (2 of 8 code blocks kept) came out broken, so they were **not published**; both are unpublished drafts in the owner's Medium account. The SVG post has Markdown tables, which Medium cannot show, so it was not imported. Medium's importer is only suitable for posts with plain code blocks and no tables.
- Medium, 2026-11-11: both posts were rebuilt as new stories by pasting simple HTML generated from the dev.to Markdown (headings, paragraphs, lists, links, inline code, `<pre>` blocks; the null-safety table became a list), with the AI note kept. Published at the owner's request ("go all out"), canonicals checked in the live HTML:
  - https://medium.com/@yornchanpenh666/why-your-flutter-json-model-crashes-at-runtime-and-how-to-generate-one-that-doesnt-f498c7b8d343 → canonical the dev.to original; all 8 code blocks (Medium splits a block at blank lines into adjacent boxes); topics Flutter, Dart, Json.
  - https://medium.com/@yornchanpenh666/your-dart-model-is-right-for-one-json-response-and-wrong-for-the-next-40bc2bd0510b → canonical `https://devpenh.com/guides/json-to-dart-null-safety/`; 4 code blocks and the rule list; topics Flutter, Dart, Json.
  - The two broken import drafts from 2026-11-06 are still unpublished drafts in the owner's account; deleting them is the owner's choice.
- Hashnode: the owner created the publication "Dev Penh" (https://devpenh.hashnode.dev). All four posts were published there on 2026-11-06 at the owner's request, pasted as the original Markdown in the editor's Markdown mode, with "Are you republishing?" set to the canonical below and tags added. Checked live (HTTP 200, canonical link in the HTML, code blocks and tables present):
  - https://devpenh.hashnode.dev/401-unauthorized-with-a-valid-jwt-five-causes-i-check-first → canonical `https://devpenh.com/guides/debug-401-unauthorized-jwt/`; 4 code blocks; tags javascript, nodejs, webdev, security.
  - https://devpenh.hashnode.dev/your-dart-model-is-right-for-one-json-response-and-wrong-for-the-next → canonical `https://devpenh.com/guides/json-to-dart-null-safety/`; 4 code blocks and the table; tags flutter, dart, json.
  - https://devpenh.hashnode.dev/why-your-flutter-json-model-crashes-at-runtime-and-how-to-generate-one-that-doesn-t → canonical the dev.to original; 8 code blocks; tags flutter, dart, json.
  - https://devpenh.hashnode.dev/draw-an-svg-icon-in-flutter-without-a-package-svg-path-commands-to-custompainter → canonical the dev.to original; 3 code blocks and the table; tags flutter, dart, svg.
  - Posts 1 and 2 on dev.to carry their AI disclosure in dev.to's setting, so their Hashnode copies end with the line "This post was written with AI assistance; the code was run and checked before publishing."
- AlternativeTo: submitted on 2026-11-11 after the owner verified the account email. Page: https://alternativeto.net/software/devpenh/ (status "Your submission is waiting to be reviewed"). Name DevPenh, website https://devpenh.com/, short and long descriptions from §8b, pricing Free, source "Proprietary" (the repository is private), platform Online (Web), tags json-formatter, developer-tools, jwt-decoder, regex-tester, flutter, privacy-focused; author "Yorn Chanpenh" with author URL https://devpenh.com/about/ (country left blank); release date 2026-10-23; icon from https://devpenh.com/icon-512.png; no screenshots. Alternatives suggested: JSONLint, regular expressions 101, quicktype, JSONFormatter.org, DevToys (jwt.io is not listed there). AlternativeTo then offered paid review ($19 priority, $39 human content review); it was declined ("No thanks, continue"). Their notice says the free queue holds several thousand apps and may not be reviewed for a long time; nothing was paid.

Republish the existing dev.to posts unchanged. Each copy must point search engines at the original, so it does not compete with it.

| Post | Canonical URL to set |
|---|---|
| Why your Flutter JSON model crashes at runtime | https://dev.to/chanpenh/why-your-flutter-json-model-crashes-at-runtime-and-how-to-generate-one-that-doesnt-hf6 |
| Draw an SVG icon in Flutter without a package | https://dev.to/chanpenh/draw-an-svg-icon-in-flutter-without-a-package-svg-path-commands-to-custompainter-2fa1 |
| Your Dart model is right for one JSON response and wrong for the next | https://devpenh.com/guides/json-to-dart-null-safety/ |
| 401 Unauthorized with a valid JWT? Five causes I check first | https://devpenh.com/guides/debug-401-unauthorized-jwt/ |

- **Hashnode:** create a blog, paste the post's Markdown, and in the article settings enable the "originally published" / canonical URL option with the URL above [unverified option name]. Use the same tags as on dev.to.
- **Medium:** use "Import a story" with the dev.to URL; Medium is generally understood to add a canonical link to the source automatically [unverified]. For posts 3 and 4, after importing, check the story's advanced settings and set the canonical to the devpenh.com guide if Medium allows it.
- Keep the AI-assistance note at the end of each post, as on dev.to, and check each platform's current AI-content policy first.

### 9b. DevHunt listing

Note 2026-11-06: opening devhunt.org in the owner's browser redirected straight to a GitHub "Authorize application" page whose return address was a vercel.app preview host, not devhunt.org. Nothing was authorized. The owner should check the sign-in flow themselves before granting any GitHub access.

Submit at https://devhunt.org/ ("Submit", needs an account). Free listing; ignore the paid advertising options.

- Name: DevPenh
- Website: https://devpenh.com/
- Tagline: `Developer tools that never upload your data`
- Description: `12 free tools that run entirely in your browser: JSON formatter and diff, JSON to Dart and JSON Schema, JWT decoder, regex tester, timestamp, Base64 and URL converters, and Flutter helpers for colors, SVG and shadows. Nothing you paste leaves your device, and every tool links to tested guides.`
- Categories: Developer tools, Productivity
- Pricing: Free

### 9c. Optional: Cooperpress newsletters

Only if the owner wants to try; there is no documented submission route. A short note to `editor@cooperpress.com` (JavaScript Weekly, Node Weekly) suggesting one specific guide, not the whole site:

```
Subject: Link suggestion: deep compare objects in JavaScript and list the differences

Hi, in case it fits a future issue of JavaScript Weekly: a short guide on why === and JSON.stringify fail for object comparison, when to use util.isDeepStrictEqual or lodash isEqual, and a tested 30-line function that lists JSON differences by path.
https://devpenh.com/guides/deep-compare-objects-javascript/
Disclosure: I wrote it. Thanks, Yorn Chanpenh
```
