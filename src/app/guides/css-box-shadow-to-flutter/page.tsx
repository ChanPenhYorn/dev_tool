import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "css-box-shadow-to-flutter";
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
        A design hands you <code>box-shadow: 0 4px 12px rgba(0,0,0,0.1)</code>{" "}
        and the obvious Flutter version is{" "}
        <code>BoxShadow(offset: Offset(0, 4), blurRadius: 12)</code>. It is
        close, but the Flutter shadow comes out wider and softer. And sometimes
        it disappears completely, because something above it clips it. This
        guide covers the conversion and the common reasons a shadow looks wrong.
      </p>
      <p>
        Every Dart snippet and value below was checked on Flutter 3.47.9 / Dart
        3.13.7 with <code>flutter test</code>, including pixel reads of the
        rendered shadows, and passes <code>flutter analyze</code>.
      </p>

      <h2>Field by field</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>CSS</th>
            <th>Flutter BoxShadow</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>offset-x offset-y</code>
            </td>
            <td>
              <code>offset: Offset(x, y)</code>
            </td>
            <td>Same units: CSS px are Flutter logical pixels.</td>
          </tr>
          <tr>
            <td>blur</td>
            <td>
              <code>blurRadius</code>
            </td>
            <td>Different scale. Convert it (next section).</td>
          </tr>
          <tr>
            <td>spread</td>
            <td>
              <code>spreadRadius</code>
            </td>
            <td>
              Same value. Rounded corners differ slightly with large spreads.
            </td>
          </tr>
          <tr>
            <td>colour</td>
            <td>
              <code>color: Color(0xAARRGGBB)</code>
            </td>
            <td>Alpha comes first in the hex value.</td>
          </tr>
          <tr>
            <td>
              <code>inset</code>
            </td>
            <td>none</td>
            <td>Needs a custom painter (see below).</td>
          </tr>
          <tr>
            <td>several shadows, comma-separated</td>
            <td>
              <code>boxShadow: [ ... ]</code>
            </td>
            <td>Same idea: a list of shadows.</td>
          </tr>
        </tbody>
      </table>

      <h2>Convert the blur</h2>
      <p>
        Both CSS and Flutter blur with a Gaussian, but they turn the number you
        write into its standard deviation (sigma) differently:
      </p>
      <ul>
        <li>
          CSS: <code>sigma = blur / 2</code>. A 12px blur is sigma 6.
        </li>
        <li>
          Flutter: <code>sigma = blurRadius × 0.57735 + 0.5</code>. A{" "}
          <code>blurRadius</code> of 12 is sigma 7.43. You can check this with{" "}
          <code>Shadow.convertRadiusToSigma(12)</code> or{" "}
          <code>BoxShadow(blurRadius: 12).blurSigma</code>.
        </li>
      </ul>
      <p>So, to get the same blur as CSS:</p>
      <pre tabIndex={0}>
        <code>{`blurRadius = (cssBlur / 2 - 0.5) / 0.57735`}</code>
      </pre>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>CSS blur</th>
            <th>Sigma</th>
            <th>Flutter blurRadius</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>4px</td>
            <td>2</td>
            <td>2.6</td>
          </tr>
          <tr>
            <td>12px</td>
            <td>6</td>
            <td>9.53</td>
          </tr>
          <tr>
            <td>24px</td>
            <td>12</td>
            <td>19.92</td>
          </tr>
          <tr>
            <td>28px</td>
            <td>14</td>
            <td>23.38</td>
          </tr>
        </tbody>
      </table>
      <p>
        A CSS blur under 1px has no exact match: Flutter&apos;s smallest
        non-zero sigma is 0.5. Use <code>blurRadius: 0</code> for a sharp
        shadow.
      </p>

      <h2>Convert the colour</h2>
      <p>
        <code>rgba(0, 0, 0, 0.1)</code> is black at 10% opacity. In Flutter,
        write it as <code>Color(0x1A000000)</code> (0.1 × 255 rounds to 26,
        which is <code>0x1A</code>) or{" "}
        <code>Colors.black.withValues(alpha: 0.1)</code>. Both give the same
        colour. Common shadow alphas:
      </p>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>CSS alpha</th>
            <th>Flutter prefix</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>0.08</td>
            <td>
              <code>0x14</code>
            </td>
          </tr>
          <tr>
            <td>0.1</td>
            <td>
              <code>0x1A</code>
            </td>
          </tr>
          <tr>
            <td>0.12</td>
            <td>
              <code>0x1F</code>
            </td>
          </tr>
          <tr>
            <td>0.25</td>
            <td>
              <code>0x40</code>
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        The <Link href="/tools/flutter-color/">Flutter Color converter</Link>{" "}
        turns any CSS colour into this format, and the{" "}
        <Link href="/guides/flutter-color-from-hex/">
          Flutter Color from hex guide
        </Link>{" "}
        explains the byte order.
      </p>

      <h2>A complete card shadow</h2>
      <p>
        <code>box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1)</code> on a card with
        12px rounded corners becomes:
      </p>
      <pre tabIndex={0}>
        <code>{`const cardDecoration = BoxDecoration(
  color: Colors.white,
  borderRadius: BorderRadius.all(Radius.circular(12)),
  boxShadow: [
    BoxShadow(
      color: Color(0x1A000000),
      offset: Offset(0, 4),
      blurRadius: 9.53,
    ),
  ],
);

Container(
  width: 100,
  height: 100,
  decoration: cardDecoration,
)`}</code>
      </pre>

      <h2>Layered shadows</h2>
      <p>
        Many design systems stack a small, sharp shadow and a large, soft one.
        Each CSS layer becomes one <code>BoxShadow</code> in the same order:
      </p>
      <pre tabIndex={0}>
        <code>{`/* CSS */
box-shadow:
  0 1px 4px rgba(0, 0, 0, 0.08),
  0 8px 28px -4px rgba(0, 0, 0, 0.12);`}</code>
      </pre>
      <pre tabIndex={0}>
        <code>{`const layeredDecoration = BoxDecoration(
  color: Colors.white,
  borderRadius: BorderRadius.all(Radius.circular(8)),
  boxShadow: [
    BoxShadow(
      color: Color(0x14000000),
      offset: Offset(0, 1),
      blurRadius: 2.6,
    ),
    BoxShadow(
      color: Color(0x1F000000),
      offset: Offset(0, 8),
      blurRadius: 23.38,
      spreadRadius: -4,
    ),
  ],
);`}</code>
      </pre>
      <p>
        A negative spread works the same way as in CSS: it shrinks the shadow so
        it shows mostly below the card, not around the sides.
      </p>

      <h2>Why the shadow disappears</h2>
      <p>
        Flutter paints a <code>BoxShadow</code> outside the box. Anything that
        clips the box to its own bounds also clips the shadow. The usual cause
        is wrapping the decorated container in a <code>ClipRRect</code> to round
        an image:
      </p>
      <pre tabIndex={0}>
        <code>{`// The shadow is gone: ClipRRect clips everything outside the box.
ClipRRect(
  borderRadius: BorderRadius.circular(12),
  child: Container(
    width: 100,
    height: 100,
    decoration: cardDecoration,
  ),
)`}</code>
      </pre>
      <p>
        Put the clip inside the decorated container instead, so it only clips
        the child:
      </p>
      <pre tabIndex={0}>
        <code>{`// The shadow stays; the child is clipped to the rounded corners.
Container(
  width: 100,
  height: 100,
  decoration: cardDecoration,
  child: ClipRRect(
    borderRadius: BorderRadius.circular(12),
    child: Image.asset('assets/photo.jpg', fit: BoxFit.cover),
  ),
)`}</code>
      </pre>
      <p>
        <code>Container(clipBehavior: Clip.antiAlias, decoration: ...)</code>{" "}
        also keeps the shadow: it clips the child to the decoration&apos;s
        shape, not the shadow. In our test, a pixel 5px below the card was
        visibly darker with the shadow intact, with the inner{" "}
        <code>ClipRRect</code> and with <code>clipBehavior</code>, and pure
        white when the outer <code>ClipRRect</code> wrapped the container.
      </p>
      <p>
        Other things that cut shadows off: a parent with{" "}
        <code>clipBehavior</code> set (for example a scroll view clipping its
        children at its edge) or not enough padding around the box. The blur
        fades out at about three sigma, so leave room of roughly the offset plus
        1.5 times the CSS blur.
      </p>

      <h2>BoxShadow or Material elevation?</h2>
      <p>
        <code>Material</code>, <code>Card</code> and <code>PhysicalModel</code>{" "}
        take an <code>elevation</code> number instead of a list of shadows. The
        framework draws the shadow, so you cannot set an offset, blur or spread
        yourself:
      </p>
      <pre tabIndex={0}>
        <code>{`Material(
  elevation: 8,
  color: Colors.white,
  borderRadius: BorderRadius.circular(12),
  child: const SizedBox(width: 100, height: 100),
)`}</code>
      </pre>
      <p>
        With Material 3, which is the default in current Flutter,{" "}
        <code>Card</code> uses elevation 1 unless your theme or the widget sets
        another value. Use <code>elevation</code> when you want the platform
        look; use <code>BoxShadow</code> when you need to match a design spec.
      </p>
      <p>
        If you want the old Material 2 shadows as <code>BoxShadow</code> lists,
        Flutter provides <code>kElevationToShadow</code> for elevations 0, 1, 2,
        3, 4, 6, 8, 9, 12, 16 and 24. Other numbers return <code>null</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`BoxDecoration(
  color: Colors.white,
  boxShadow: kElevationToShadow[4], // three BoxShadow layers
)`}</code>
      </pre>

      <h2>Inset shadows</h2>
      <p>
        CSS <code>inset</code> draws the shadow inside the box.{" "}
        <code>BoxShadow</code> has no inset option, so it needs a{" "}
        <code>CustomPainter</code>. This one blurs a frame around the box, clips
        to the box and leaves the centre untouched:
      </p>
      <pre tabIndex={0}>
        <code>{`class InnerShadowPainter extends CustomPainter {
  const InnerShadowPainter({
    required this.radius,
    this.color = const Color(0x40000000),
    this.offset = const Offset(0, 2),
    this.sigma = 3,
  });

  final double radius;
  final Color color;
  final Offset offset;
  final double sigma;

  @override
  void paint(Canvas canvas, Size size) {
    final box = RRect.fromRectAndRadius(
      Offset.zero & size,
      Radius.circular(radius),
    );
    // A thick frame around the box, with the box cut out of it.
    final frame = Path()
      ..fillType = PathFillType.evenOdd
      ..addRect(box.outerRect.inflate(sigma * 3 + offset.distance))
      ..addRRect(box.shift(offset));
    canvas.save();
    canvas.clipRRect(box);
    canvas.drawPath(
      frame,
      Paint()
        ..color = color
        ..maskFilter = MaskFilter.blur(BlurStyle.normal, sigma),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant InnerShadowPainter old) =>
      old.radius != radius ||
      old.color != color ||
      old.offset != offset ||
      old.sigma != sigma;
}

// Usage
const SizedBox(
  width: 100,
  height: 100,
  child: CustomPaint(painter: InnerShadowPainter(radius: 12)),
)`}</code>
      </pre>
      <p>
        Here <code>sigma</code> is the CSS blur divided by 2, because{" "}
        <code>MaskFilter.blur</code> takes sigma directly. In the test, the
        pixel just inside the top edge was darkened, while the centre and the
        area outside the box stayed white.
      </p>

      <h2>Text shadows</h2>
      <p>
        CSS <code>text-shadow</code> maps to <code>TextStyle.shadows</code>,
        which takes <code>Shadow</code>, not <code>BoxShadow</code>. Use the
        same blur conversion. <code>Shadow</code> has no spread: passing{" "}
        <code>spreadRadius</code> fails with &quot;The named parameter
        &apos;spreadRadius&apos; isn&apos;t defined&quot;.
      </p>
      <pre tabIndex={0}>
        <code>{`Text(
  'Shadowed',
  style: TextStyle(
    fontSize: 32,
    shadows: [
      Shadow(
        color: Color(0x66000000),
        offset: Offset(0, 2),
        blurRadius: 4,
      ),
    ],
  ),
)`}</code>
      </pre>

      <h2>Testing shadows in widget tests</h2>
      <p>
        <code>flutter_test</code> sets <code>debugDisableShadows</code> to{" "}
        <code>true</code>, which draws every shadow as a solid, unblurred shape.
        That keeps golden images stable, but it means a test sees a hard edge
        instead of your blur. To check the real blur, set it to{" "}
        <code>false</code> before pumping the widget, and set it back to{" "}
        <code>true</code> before the test ends. Otherwise the test fails with
        &quot;The value of a painting debug variable was changed by the
        test.&quot;
      </p>
      <pre tabIndex={0}>
        <code>{`testWidgets('card shadow is blurred', (tester) async {
  debugDisableShadows = false;
  await tester.pumpWidget(/* ... */);
  // read pixels or compare a golden here
  debugDisableShadows = true;
});`}</code>
      </pre>

      <h2>Skip the arithmetic</h2>
      <p>
        Paste the CSS into the{" "}
        <Link href="/tools/flutter-box-shadow/">
          Flutter BoxShadow generator
        </Link>
        . It converts the blur and the colours, splits layered shadows, warns
        about <code>inset</code>, and shows a preview drawn the way Flutter
        paints it. For drawing custom shapes, see{" "}
        <Link href="/guides/svg-to-flutter-custompainter-vs-flutter-svg/">
          SVG to Flutter: CustomPainter vs flutter_svg
        </Link>
        .
      </p>
    </GuideLayout>
  );
}
