import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "flutter-color-from-hex";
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
        A designer hands you <code>#FF5722</code>, or an API sends{" "}
        <code>&quot;color&quot;: &quot;#FF572280&quot;</code>, and you need a
        Flutter <code>Color</code>. The literal is one line, but the wrong line
        compiles and gives you an invisible widget or a purple that should have
        been orange. This guide shows why Flutter puts the alpha byte first,
        gives a small parser for hex strings at runtime, and covers the current
        opacity APIs and the way back to a hex string.
      </p>
      <p>
        Every example, printed value and error message was run with{" "}
        <code>flutter test</code> on Flutter 3.47.9 (Dart 3.13.7). The code
        passes <code>flutter analyze</code> with the default{" "}
        <code>flutter_lints</code> 6.0.0 rules. To convert a single colour by
        hand, paste it into the{" "}
        <Link href="/tools/flutter-color/">Flutter Color converter</Link>.
      </p>

      <h2>Quick lookup</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>You have</th>
            <th>Write</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>#FF5722</code> from a design file
            </td>
            <td>
              <code>Color(0xFFFF5722)</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>#FF572280</code> (CSS or Figma, 50% alpha)
            </td>
            <td>
              <code>Color(0x80FF5722)</code>
            </td>
          </tr>
          <tr>
            <td>
              <code>#F52</code> (short form)
            </td>
            <td>
              <code>Color(0xFFFF5522)</code>
            </td>
          </tr>
          <tr>
            <td>A hex string at runtime</td>
            <td>
              <code>colorFromHex(s)</code>, below
            </td>
          </tr>
          <tr>
            <td>A colour at 50% opacity</td>
            <td>
              <code>color.withValues(alpha: 0.5)</code>
            </td>
          </tr>
          <tr>
            <td>A hex string from a Color</td>
            <td>
              <code>colorToCssHex(color)</code>, below
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Color(0xAARRGGBB): why alpha comes first</h2>
      <p>
        <code>Color(int)</code> takes one 32-bit number. The top byte is alpha,
        then red, green and blue, the same order Android uses. CSS and Figma
        write the colour channels first and put alpha last, or leave it out. So
        a hex code from a design tool needs <code>0xFF</code> (fully opaque) in
        front of it:
      </p>
      <pre tabIndex={0}>
        <code>{`const orange = Color(0xFFFF5722);      // #FF5722
const halfOrange = Color(0x80FF5722);  // #FF572280 in CSS`}</code>
      </pre>
      <p>
        Upper or lower case makes no difference: <code>Color(0xffff5722)</code>{" "}
        is <code>==</code> to <code>Color(0xFFFF5722)</code>. As it happens,{" "}
        <code>#FF5722</code> is also the value of Material&apos;s{" "}
        <code>Colors.deepOrange</code>.
      </p>

      <h2>Color(0xFF5722) is fully transparent</h2>
      <p>
        If you copy only the six digits, the number is <code>0x00FF5722</code>.
        The missing top byte is zero, which means alpha 0. It compiles and runs,
        but nothing appears on screen:
      </p>
      <pre tabIndex={0}>
        <code>{`const missingAlpha = Color(0xFF5722);
debugPrint('$missingAlpha');
// Color(alpha: 0.0000, red: 1.0000, green: 0.3412, blue: 0.1333, colorSpace: ColorSpace.sRGB)

const orange = Color(0xFFFF5722);
debugPrint('$orange');
// Color(alpha: 1.0000, red: 1.0000, green: 0.3412, blue: 0.1333, colorSpace: ColorSpace.sRGB)`}</code>
      </pre>
      <p>
        The default Flutter lints catch this in a literal.{" "}
        <code>flutter analyze</code> reports:
      </p>
      <pre tabIndex={0}>
        <code>{`info • Instances of 'Color' should be created using an 8-digit hexadecimal integer (such as '0xFFFFFFFF') • use_full_hex_values_for_flutter_colors`}</code>
      </pre>
      <p>
        The lint only sees literals. The same mistake made at runtime gets no
        warning: <code>Color(int.parse(&apos;FF5722&apos;, radix: 16))</code> is
        also <code>0x00FF5722</code>, fully transparent. That is the usual way
        the bug reaches an app, and the next section avoids it.
      </p>

      <h2>Parse a hex string at runtime</h2>
      <p>
        Colours from an API, a CMS or a config file arrive as text in several
        shapes: with or without <code>#</code>, three digits, six digits, or
        eight digits with alpha. This helper accepts all of them and returns{" "}
        <code>null</code> for anything else, so a bad value cannot crash a
        screen:
      </p>
      <pre tabIndex={0}>
        <code>{`import 'dart:ui';

/// Parses "#F52", "#FF5722", "FF5722" or an 8-digit hex colour.
///
/// 8 digits are read in CSS/Figma order (#RRGGBBAA), unless [alphaFirst]
/// is true or the string starts with 0x: then they are read in
/// Flutter/Android order (AARRGGBB). Returns null for anything else.
Color? colorFromHex(String input, {bool alphaFirst = false}) {
  var hex = input.trim();
  if (hex.startsWith('#')) {
    hex = hex.substring(1);
  } else if (hex.startsWith('0x') || hex.startsWith('0X')) {
    hex = hex.substring(2);
    alphaFirst = true;
  }
  if (!RegExp(r'^[0-9a-fA-F]+$').hasMatch(hex)) return null;

  // #RGB and #RGBA: each digit is doubled, so F52 is FF5522.
  if (hex.length == 3 || hex.length == 4) {
    hex = hex.split('').map((d) => '$d$d').join();
  }

  int byte(int i) => int.parse(hex.substring(i, i + 2), radix: 16);

  switch (hex.length) {
    case 6:
      return Color.fromARGB(255, byte(0), byte(2), byte(4));
    case 8 when alphaFirst:
      return Color.fromARGB(byte(0), byte(2), byte(4), byte(6));
    case 8:
      return Color.fromARGB(byte(6), byte(0), byte(2), byte(4));
    default:
      return null;
  }
}`}</code>
      </pre>
      <p>
        Reading each byte separately keeps the channel order explicit, so one
        function handles both 8-digit orders and a six-digit string always gets
        alpha 255. The regular expression runs before <code>int.parse</code>, so{" "}
        <code>int.parse</code> never sees a bad character. Results, shown as the
        colour&apos;s <code>0xAARRGGBB</code> value:
      </p>
      <pre tabIndex={0}>
        <code>{`colorFromHex('#FF5722');                     // 0xFFFF5722
colorFromHex('FF5722');                      // 0xFFFF5722
colorFromHex('  #ff5722 ');                  // 0xFFFF5722
colorFromHex('#F52');                        // 0xFFFF5522
colorFromHex('#FF572280');                   // 0x80FF5722  (CSS order)
colorFromHex('80FF5722', alphaFirst: true);  // 0x80FF5722
colorFromHex('0x80FF5722');                  // 0x80FF5722
colorFromHex('#FF5722G');                    // null
colorFromHex('orange');                      // null
colorFromHex('');                            // null`}</code>
      </pre>
      <p>
        Use <code>??</code> to choose a fallback, for example{" "}
        <code>colorFromHex(value) ?? Colors.grey</code>. CSS names such as{" "}
        <code>orange</code> are not hex, so they return <code>null</code> here.
      </p>

      <h2>What int.parse throws</h2>
      <p>
        The shortest helpers you will find call{" "}
        <code>int.parse(hex, radix: 16)</code> directly. That throws a{" "}
        <code>FormatException</code> on anything unexpected, including a leading{" "}
        <code>#</code> you forgot to strip:
      </p>
      <pre tabIndex={0}>
        <code>{`int.parse('#FF5722', radix: 16);
// FormatException: Invalid radix-16 number (at character 1)
// #FF5722
// ^

int.parse('FF5722G', radix: 16);
// FormatException: Invalid radix-16 number (at character 1)
// FF5722G
// ^

int.parse('', radix: 16);
// FormatException: Invalid radix-16 number (at character 1)
// ^`}</code>
      </pre>
      <p>
        Note that the position says character 1 for <code>FF5722G</code> too,
        although the bad character is the seventh, so do not rely on it. Leaving
        out <code>radix</code> gives a different message, because the string is
        read as a decimal number:
      </p>
      <pre tabIndex={0}>
        <code>{`int.parse('FF5722');
// FormatException: Invalid radix-10 number (at character 1)
// FF5722
// ^

int.parse('0xFFFF5722');               // 4294924066, 0x is accepted without radix
int.tryParse('0xFFFF5722', radix: 16); // null, but not with radix: 16`}</code>
      </pre>
      <p>
        If you prefer exceptions to <code>null</code>, catch{" "}
        <code>FormatException</code> around the parse. Either way, check the
        length: a six-digit string passed straight to <code>Color</code> is the
        transparent-colour bug from the previous section.
      </p>

      <h2>#RRGGBBAA vs 0xAARRGGBB</h2>
      <p>
        An 8-digit string is ambiguous. CSS and Figma put alpha last; Flutter
        and Android XML colour resources put it first. Pasting a CSS value into
        a Flutter literal does not fail, it gives a different colour:
      </p>
      <pre tabIndex={0}>
        <code>{`// CSS #FF572280 is orange at 50% alpha.
const wrong = Color(0xFF572280);  // alpha FF, red 57, green 22, blue 80
// Back in CSS order: #572280, an opaque purple.

const right = Color(0x80FF5722);  // move the last two digits to the front`}</code>
      </pre>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Source</th>
            <th>Order</th>
            <th>Orange at 50%</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>CSS, Figma</td>
            <td>
              <code>#RRGGBBAA</code>
            </td>
            <td>
              <code>#FF572280</code>
            </td>
          </tr>
          <tr>
            <td>Flutter, Android XML</td>
            <td>
              <code>0xAARRGGBB</code>, <code>#AARRGGBB</code>
            </td>
            <td>
              <code>Color(0x80FF5722)</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Ask whoever produces the value which order they mean, then pass{" "}
        <code>alphaFirst</code> to match. The{" "}
        <Link href="/tools/flutter-color/">Flutter Color converter</Link> reads{" "}
        <code>#</code> plus 8 digits as CSS order and <code>0x</code> plus 8
        digits as Flutter order, the same rule as the helper above, and shows
        both.
      </p>

      <h2>Opacity: withValues, not withOpacity</h2>
      <p>
        Since Flutter moved <code>Color</code> to floating-point channels,
        several old members are deprecated. On Flutter 3.47.9,{" "}
        <code>flutter analyze</code> reports them like this:
      </p>
      <pre tabIndex={0}>
        <code>{`info • 'withOpacity' is deprecated and shouldn't be used. Use .withValues() to avoid precision loss. Try replacing the use of the deprecated member with the replacement • deprecated_member_use
info • 'value' is deprecated and shouldn't be used. Use component accessors like .r or .g, or toARGB32 for an explicit conversion. Try replacing the use of the deprecated member with the replacement • deprecated_member_use
info • 'alpha' is deprecated and shouldn't be used. Use (*.a * 255.0).round().clamp(0, 255). Try replacing the use of the deprecated member with the replacement • deprecated_member_use
info • 'red' is deprecated and shouldn't be used. Use (*.r * 255.0).round().clamp(0, 255). Try replacing the use of the deprecated member with the replacement • deprecated_member_use
info • 'opacity' is deprecated and shouldn't be used. Use .a. Try replacing the use of the deprecated member with the replacement • deprecated_member_use`}</code>
      </pre>
      <p>
        <code>green</code> and <code>blue</code> are deprecated the same way.
        The replacements, none of which produce a warning:
      </p>
      <pre tabIndex={0}>
        <code>{`const orange = Color(0xFFFF5722);

orange.withValues(alpha: 0.5);       // instead of orange.withOpacity(0.5)
orange.withAlpha(128);               // alpha as 0–255, still current
orange.toARGB32();                   // instead of orange.value
(orange.a * 255).round();            // instead of orange.alpha
orange.g;                            // 0.3411764705882353, now 0.0–1.0
(orange.g * 255).round();            // 87, instead of orange.green
Color.fromARGB(128, 255, 87, 34);    // still current
Color.fromRGBO(255, 87, 34, 0.5);    // still current, 0x80FF5722`}</code>
      </pre>
      <p>
        An opacity becomes 8-bit alpha by rounding <code>opacity × 255</code>:{" "}
        <code>withValues(alpha: 0.5)</code> gives <code>0x80FF5722</code> and{" "}
        <code>withValues(alpha: 0.1)</code> gives <code>0x1AFF5722</code>.
      </p>
      <p>
        One catch when you compare colours: <code>withValues</code> keeps the
        exact 0.5, while a literal stores 128/255. They are not <code>==</code>,
        even though they draw the same pixels:
      </p>
      <pre tabIndex={0}>
        <code>{`orange.withValues(alpha: 0.5) == const Color(0x80FF5722);  // false
orange.withAlpha(128) == const Color(0x80FF5722);          // true
orange.withValues(alpha: 0.5).toARGB32() ==
    const Color(0x80FF5722).toARGB32();                    // true`}</code>
      </pre>
      <p>
        In tests and in <code>==</code> checks, compare <code>toARGB32()</code>{" "}
        values. The same applies to Material colours:{" "}
        <code>Colors.deepOrange</code> is a <code>MaterialColor</code>, so{" "}
        <code>colorFromHex(&apos;#FF5722&apos;) == Colors.deepOrange</code> is{" "}
        <code>false</code>, but their <code>toARGB32()</code> values are equal.
      </p>

      <h2>Color back to a hex string</h2>
      <p>
        <code>toARGB32()</code> returns the colour as an <code>int</code> in
        Flutter order. Split it into bytes to write CSS order, and pad each one,
        because <code>toRadixString(16)</code> drops leading zeros and writes
        lower case:
      </p>
      <pre tabIndex={0}>
        <code>{`String _hex2(int v) => v.toRadixString(16).padLeft(2, '0').toUpperCase();

/// "#RRGGBB" for opaque colours, "#RRGGBBAA" otherwise (CSS order).
String colorToCssHex(Color color) {
  final argb = color.toARGB32();
  final a = argb >> 24 & 0xFF;
  final rgb = '#\${_hex2(argb >> 16 & 0xFF)}\${_hex2(argb >> 8 & 0xFF)}'
      '\${_hex2(argb & 0xFF)}';
  return a == 0xFF ? rgb : '$rgb\${_hex2(a)}';
}

/// "0xAARRGGBB", ready to paste into Color(...).
String colorToDartLiteral(Color color) =>
    '0x\${color.toARGB32().toRadixString(16).padLeft(8, '0').toUpperCase()}';`}</code>
      </pre>
      <pre tabIndex={0}>
        <code>{`colorToCssHex(const Color(0xFFFF5722));       // #FF5722
colorToCssHex(const Color(0x80FF5722));       // #FF572280
colorToCssHex(colorFromHex('#F52')!);         // #FF5522
colorToDartLiteral(const Color(0x0000FF00));  // 0x0000FF00
const Color(0xFFFF5722).toARGB32().toRadixString(16);  // ffff5722`}</code>
      </pre>

      <h2>Hex colours in a JSON model</h2>
      <p>
        When an API sends colours as strings, parse them in{" "}
        <code>fromJson</code> and write them back in the same format in{" "}
        <code>toJson</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`class Tag {
  final String name;
  final Color color;

  const Tag({required this.name, required this.color});

  factory Tag.fromJson(Map<String, dynamic> json) => Tag(
        name: json['name'] as String,
        color: colorFromHex(json['color'] as String) ?? Colors.grey,
      );

  Map<String, dynamic> toJson() => {
        'name': name,
        'color': colorToCssHex(color),
      };
}`}</code>
      </pre>
      <p>
        With <code>{'{"name": "urgent", "color": "#FF5722"}'}</code>,{" "}
        <code>color</code> is <code>0xFFFF5722</code> and <code>toJson</code>{" "}
        sends <code>&quot;#FF5722&quot;</code> back. A value such as{" "}
        <code>&quot;red&quot;</code> falls back to grey. A missing{" "}
        <code>color</code> key fails earlier, at the cast, with{" "}
        <code>
          type &apos;Null&apos; is not a subtype of type &apos;String&apos; in
          type cast
        </code>
        ; the{" "}
        <Link href="/guides/flutter-json-type-errors/">
          Flutter JSON type errors
        </Link>{" "}
        guide explains that error. The{" "}
        <Link href="/tools/json-to-dart/">JSON to Dart</Link> generator leaves
        colour fields as <code>String</code>, because it cannot tell a colour
        from other text; change them to <code>Color</code> with the helpers on
        this page.
      </p>
      <p>
        Shadows are where alpha matters most, since almost every shadow colour
        is partly transparent. The{" "}
        <Link href="/tools/flutter-box-shadow/">BoxShadow generator</Link>{" "}
        writes shadow colours as full 8-digit <code>Color(0xAARRGGBB)</code>{" "}
        literals.
      </p>
    </GuideLayout>
  );
}
