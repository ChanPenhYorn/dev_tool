import Link from "next/link";
import { GuideLayout } from "@/components/GuideLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGuide } from "@/lib/site";

const SLUG = "svg-to-flutter-custompainter-vs-flutter-svg";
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
        Flutter can draw an SVG through the <code>flutter_svg</code> package or
        through a <code>CustomPainter</code> generated from the path data. They
        look similar on screen, but they have different costs: one adds a
        dependency and keeps the SVG file; the other adds generated Dart code
        and gives you the <code>Path</code> directly.
      </p>
      <p>
        The Dart examples were checked with Flutter 3.47.9 / Dart 3.13.7 and
        flutter_svg 2.1.0. The <code>SvgPicture.string</code> widget test and
        the <code>CustomPainter</code> paint test pass <code>flutter test</code>
        .
      </p>

      <h2>Choose by what you need to change</h2>
      <table tabIndex={0}>
        <thead>
          <tr>
            <th>Need</th>
            <th>Use</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Display many SVG files as they are</td>
            <td>
              <code>flutter_svg</code>
            </td>
          </tr>
          <tr>
            <td>No extra package, or a small fixed icon set</td>
            <td>
              Generated <code>CustomPainter</code>
            </td>
          </tr>
          <tr>
            <td>Animate or change individual paths</td>
            <td>
              Generated <code>CustomPainter</code>
            </td>
          </tr>
          <tr>
            <td>Clip or hit-test with the shape</td>
            <td>
              Generated <code>CustomPainter</code>
            </td>
          </tr>
          <tr>
            <td>Text, gradients, filters or complex SVG features</td>
            <td>
              <code>flutter_svg</code>, after checking the file
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Option 1: flutter_svg</h2>
      <p>
        Add the package, put the file in <code>assets/</code>, and declare it in{" "}
        <code>pubspec.yaml</code>:
      </p>
      <pre tabIndex={0}>
        <code>{`flutter pub add flutter_svg

# pubspec.yaml
flutter:
  assets:
    - assets/icons/`}</code>
      </pre>
      <p>Then render it like any other widget:</p>
      <pre tabIndex={0}>
        <code>{`import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

class CheckIcon extends StatelessWidget {
  const CheckIcon({super.key});

  @override
  Widget build(BuildContext context) {
    return SvgPicture.asset(
      'assets/icons/check.svg',
      width: 24,
      height: 24,
      colorFilter: const ColorFilter.mode(Colors.black, BlendMode.srcIn),
    );
  }
}`}</code>
      </pre>
      <p>
        <code>colorFilter</code> replaces the rendered colour, which is useful
        for theme colours. It applies to the whole picture, so it cannot tint
        separate parts differently. The same widget works with{" "}
        <code>SvgPicture.string(svgSource)</code> for a string.
      </p>

      <h2>Option 2: generated CustomPainter</h2>
      <p>
        Paste the SVG into the{" "}
        <Link href="/tools/svg-to-flutter/">SVG to Flutter converter</Link>. It
        produces a <code>Path</code> and a painter. A small painter looks like
        this:
      </p>
      <pre tabIndex={0}>
        <code>{`import 'package:flutter/material.dart';

class IconPainter extends CustomPainter {
  final Path path;
  final Color color;

  const IconPainter(this.path, {this.color = const Color(0xFF1E88E5)});

  @override
  void paint(Canvas canvas, Size size) {
    final scale = size.width / 24;
    canvas.scale(scale, scale);
    canvas.drawPath(path, Paint()..color = color);
  }

  @override
  bool shouldRepaint(covariant IconPainter oldDelegate) =>
      oldDelegate.path != path || oldDelegate.color != color;
}`}</code>
      </pre>
      <p>Use it inside a sized box so the 24-unit viewBox scales correctly:</p>
      <pre tabIndex={0}>
        <code>{`SizedBox(
  width: 24,
  height: 24,
  child: CustomPaint(
    painter: IconPainter(path),
  ),
)`}</code>
      </pre>
      <p>
        The converter handles paths, basic shapes, transforms and inherited
        styles. It skips text, gradients, patterns, <code>&lt;use&gt;</code>,
        images, masks, filters, markers and dashed strokes. The page lists every
        skipped feature, so check that list before replacing an existing SVG.
      </p>

      <h2>Colours are not the same format</h2>
      <p>
        Flutter uses <code>Color(0xAARRGGBB)</code>, with alpha first. An SVG
        colour such as <code>#1E88E5</code> becomes{" "}
        <code>Color(0xFF1E88E5)</code> when it is opaque. If the converter
        output has the wrong colour or alpha, use the{" "}
        <Link href="/tools/flutter-color/">Flutter Color converter</Link> to
        check the value.
      </p>

      <h2>When the SVG is not a good fit</h2>
      <ul>
        <li>
          <strong>Text:</strong> convert text to paths in the editor first.
          Neither approach treats a font as a portable shape.
        </li>
        <li>
          <strong>Gradients:</strong> the painter falls back to a solid colour;
          a <code>Shader</code> must be added by hand.
        </li>
        <li>
          <strong>Many changing icons:</strong> <code>flutter_svg</code> is
          usually simpler than regenerating painters.
        </li>
        <li>
          <strong>Animation:</strong> a painter gives you the <code>Path</code>{" "}
          and a <code>repaint</code> notifier, but you still write the animation
          controller and interpolation.
        </li>
      </ul>

      <h2>Test the rendered result</h2>
      <p>
        A widget test can confirm the widget builds and paints without throwing:
      </p>
      <pre tabIndex={0}>
        <code>{`testWidgets('renders the SVG icon', (tester) async {
  await tester.pumpWidget(
    MaterialApp(
      home: Scaffold(
        body: SvgPicture.string(
          svgSource,
          width: 24,
          height: 24,
        ),
      ),
    ),
  );

  expect(find.byType(SvgPicture), findsOneWidget);
});`}</code>
      </pre>
      <p>
        For a generated painter, draw it into a <code>PictureRecorder</code> and
        assert that painting completes; this catches malformed path data without
        needing a golden image:
      </p>
      <pre tabIndex={0}>
        <code>{`test('paints the generated path', () {
  final recorder = PictureRecorder();
  final canvas = Canvas(recorder);
  IconPainter(path).paint(canvas, const Size(24, 24));
  recorder.endRecording().dispose();
});`}</code>
      </pre>

      <h2>Start with the SVG converter</h2>
      <p>
        The <Link href="/tools/svg-to-flutter/">SVG to Flutter converter</Link>{" "}
        shows the generated path, the painter and the skipped-feature list. If
        the file uses unsupported features, keep it as an asset with{" "}
        <code>flutter_svg</code> instead of rewriting the missing parts by hand.
        For the full comparison of Flutter drawing options, see the{" "}
        <Link href="/guides/flutter-color-from-hex/">
          Flutter Color from hex guide
        </Link>{" "}
        and the{" "}
        <Link href="/guides/flutter-json-serialization/">
          Flutter JSON serialization guide
        </Link>
        .
      </p>
    </GuideLayout>
  );
}
