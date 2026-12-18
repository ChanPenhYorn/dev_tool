import Link from "next/link";
import { FlutterColor } from "@/components/tools/FlutterColor";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("flutter-color");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("flutter-color")}
      intro={
        <p>
          Convert a hex code, <code>rgb()</code>, <code>hsl()</code> or CSS
          colour name to a Flutter <code>Color</code>, or paste a Flutter colour
          to get CSS back. Opacity is converted the way Flutter does it, and
          every output can be copied.
        </p>
      }
      privacy={
        <p>
          Colours are converted in your browser. Nothing is uploaded, logged or
          stored by this site.
        </p>
      }
      docs={
        <>
          <h2>How to use the Flutter colour converter</h2>
          <ol>
            <li>
              Type or paste the colour. It accepts a hex code, a{" "}
              <code>rgb()</code> or <code>hsl()</code> value, a CSS colour name,
              or a Flutter colour such as <code>Color(0xFF1E88E5)</code>. The
              line under the field says how your input was read, which matters
              when a hex value could be two things.
            </li>
            <li>
              Set the opacity with the slider. It runs from 0 to 100 % and shows
              the alpha value and its hex form, so you can see the number
              Flutter needs.
            </li>
            <li>
              Copy the form you need. The list gives the same colour in several
              notations: <code>Color(0xAARRGGBB)</code>,{" "}
              <code>Color.fromARGB</code>, <code>Color.fromRGBO</code>, the
              Flutter 3.27+ <code>Color.from</code> with named channels, CSS
              hex, <code>rgb()</code>, <code>hsl()</code> and the Android XML
              form.
            </li>
          </ol>
          <p>
            The <strong>Pick</strong> button opens a colour picker, which is the
            quick way to get a value from a design tool. The{" "}
            <strong>Example</strong> button fills in <code>#1E88E5</code>.
          </p>
          <p>
            One thing to watch: <code>#1E88E580</code> is read as CSS order,
            with the alpha last, and the tool says so. Flutter and Android write
            the alpha first, so the same colour in Flutter is{" "}
            <code>0x1E88E580</code>.
          </p>

          <h2>Hex to Flutter Color</h2>
          <p>
            Flutter writes a colour as one 32-bit number in the order{" "}
            <strong>alpha, red, green, blue</strong>. CSS and design tools such
            as Figma write the alpha last, or leave it out. To turn{" "}
            <code>#1E88E5</code> into Flutter, put <code>0xFF</code> (fully
            opaque) in front of the six digits:
          </p>
          <pre tabIndex={0}>
            <code>{`const blue = Color(0xFF1E88E5);          // #1E88E5
const halfBlue = Color(0x801E88E5);      // #1E88E580 in CSS
const sameHalfBlue = Color.fromARGB(128, 30, 136, 229);`}</code>
          </pre>
          <table tabIndex={0}>
            <thead>
              <tr>
                <th>Notation</th>
                <th>Order</th>
                <th>50% blue</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>CSS, Figma</td>
                <td>
                  <code>#RRGGBBAA</code>
                </td>
                <td>
                  <code>#1E88E580</code>
                </td>
              </tr>
              <tr>
                <td>Flutter, Android</td>
                <td>
                  <code>0xAARRGGBB</code>
                </td>
                <td>
                  <code>Color(0x801E88E5)</code>
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            An 8-digit code starting with <code>#</code> is read here as
            CSS/Figma order. Type it with <code>0x</code> to have it read in
            Flutter order instead.
          </p>

          <h2>The missing 0xFF bug</h2>
          <p>
            <code>Color(0x1E88E5)</code> compiles, but its alpha is{" "}
            <code>0x00</code>, so the colour is fully transparent and the widget
            seems to disappear. Always write all eight digits. The converter
            warns when it sees a six-digit Flutter literal.
          </p>

          <h2>Opacity in Flutter 3.27 and later</h2>
          <p>
            <code>withOpacity</code>, <code>.value</code>, <code>.alpha</code>,{" "}
            <code>.red</code> and <code>.opacity</code> are deprecated. Their
            replacements:
          </p>
          <pre tabIndex={0}>
            <code>{`const c = Color(0xFF1E88E5);

c.withValues(alpha: 0.5);   // instead of c.withOpacity(0.5)
c.withAlpha(128);           // alpha as 0–255
c.toARGB32();               // instead of c.value
(c.a * 255).round();        // instead of c.alpha; c.r, c.g, c.b are 0.0–1.0`}</code>
          </pre>
          <p>
            Flutter turns an opacity into alpha with{" "}
            <code>round(opacity × 255)</code>, so 50% becomes 128 (
            <code>0x80</code>) and 10% becomes 26 (<code>0x1A</code>). One
            catch: <code>withValues(alpha: 0.5)</code> stores the exact value
            0.5, so it is not <code>==</code> to <code>Color(0x801E88E5)</code>,
            although both have the same <code>toARGB32()</code>. Compare{" "}
            <code>toARGB32()</code> values, or use <code>withAlpha(128)</code>,
            when equality matters.
          </p>

          <h2>Parsing a hex string at runtime</h2>
          <p>
            For colours that come from an API or a config file as text, a small
            helper is enough:
          </p>
          <pre tabIndex={0}>
            <code>{`/// Parses "#RRGGBB", "RRGGBB" or "#AARRGGBB" (alpha first).
Color colorFromHex(String hex) {
  var digits = hex.replaceFirst('#', '');
  if (digits.length == 6) digits = 'FF$digits';
  return Color(int.parse(digits, radix: 16));
}

String colorToHex(Color color) =>
    '#\${color.toARGB32().toRadixString(16).padLeft(8, '0').toUpperCase()}';`}</code>
          </pre>
          <p>
            It throws a <code>FormatException</code> for anything that is not
            hex, and it reads 8 digits as alpha first. If your API sends CSS
            order (<code>#RRGGBBAA</code>), move the last two digits to the
            front before parsing. The{" "}
            <Link href="/guides/flutter-color-from-hex/">
              Flutter Color from hex guide
            </Link>{" "}
            has a fuller helper that handles <code>#RGB</code>, both 8-digit
            orders and bad input without throwing. For colours in API responses,
            the <Link href="/tools/json-to-dart/">JSON to Dart</Link> generator
            builds the rest of the model.
          </p>

          <h2>Accepted input</h2>
          <ul>
            <li>
              Hex: <code>#RGB</code>, <code>#RGBA</code>, <code>#RRGGBB</code>,{" "}
              <code>#RRGGBBAA</code>, with or without <code>#</code>
            </li>
            <li>
              Flutter: <code>Color(0xAARRGGBB)</code>, <code>0xAARRGGBB</code>,{" "}
              <code>Color.fromARGB(a, r, g, b)</code>,{" "}
              <code>Color.fromRGBO(r, g, b, opacity)</code>
            </li>
            <li>
              CSS: <code>rgb()</code>, <code>rgba()</code>, <code>hsl()</code>{" "}
              and <code>hsla()</code> in comma or space syntax, and the 148 CSS
              colour names plus <code>transparent</code>
            </li>
          </ul>

          <p>
            To turn a whole SVG icon into Flutter drawing code, with its colours
            converted the same way, use{" "}
            <Link href="/tools/svg-to-flutter/">
              SVG to Flutter CustomPainter
            </Link>
            .
          </p>

          <h2>Limitations</h2>
          <ul>
            <li>
              Material constants such as <code>Colors.blue</code> are not
              recognised. Their values are listed in the Flutter API docs.
            </li>
            <li>
              Colours are sRGB with 8 bits per channel. Wide-gamut colour spaces
              such as Display P3 are not converted.
            </li>
            <li>
              <code>hsl()</code> output is rounded to whole degrees and percent,
              so converting it back can differ by one in a channel.
            </li>
          </ul>
          <p>
            All Flutter output was checked on Flutter 3.47.7: 1,304 generated
            expressions produce the expected <code>toARGB32()</code> value, and{" "}
            <code>flutter analyze</code> reports no deprecation warnings
            (2026-10-30).
          </p>
        </>
      }
    >
      <FlutterColor />
    </ToolPage>
  );
}
