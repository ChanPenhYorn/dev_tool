import Link from "next/link";
import { SvgToFlutter } from "@/components/tools/SvgToFlutter";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("svg-to-flutter");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("svg-to-flutter")}
      intro={
        <p>
          Paste an SVG icon, or just its path data, and get a Flutter{" "}
          <code>CustomPainter</code> with the paths, colours and strokes as Dart
          code. No package is needed in your app.
        </p>
      }
      privacy={
        <p>
          SVG files are read and converted in your browser. Nothing is uploaded,
          logged or stored by this site, and the preview is shown as an image,
          so scripts inside an SVG never run.
        </p>
      }
      docs={
        <>
          <h2>How to use the SVG to Flutter converter</h2>
          <ol>
            <li>
              Paste the SVG markup, or just the path data if that is all you
              have. A file picker is next to the field for an <code>.svg</code>{" "}
              file. The <strong>Example</strong> button fills in a rounded
              square with a check mark, which has both a filled shape and a
              stroked one.
            </li>
            <li>
              Set the class name. It becomes the painter class, and it has to
              start with a capital letter and use only letters, digits and
              <code>_</code>. If it does not, the tool warns you and uses{" "}
              <code>SvgPainter</code> instead.
            </li>
            <li>
              Choose the number of decimals. The default of two keeps the file
              readable; more decimals are there for a large icon that has to
              match a design pixel for pixel.
            </li>
            <li>
              Copy the painter and use it with <code>CustomPaint</code>. The
              line under the field says how many shapes were found and what the{" "}
              <code>viewBox</code> is, and any feature that could not be
              converted is listed below it.
            </li>
          </ol>
          <p>
            The preview under the output is your SVG as the browser draws it,
            shown as an image so that no script inside the SVG can run. It is
            there for comparison: a feature listed in the warnings appears in
            the preview but not in the Flutter code.
          </p>

          <h2>How to use the output</h2>
          <pre tabIndex={0}>
            <code>{`CustomPaint(
  size: const Size(48, 48),
  painter: const IconPainter(),
)`}</code>
          </pre>
          <p>
            The painter scales the SVG&apos;s <code>viewBox</code> to the size
            you give it and centres it, like a browser does by default (
            <code>preserveAspectRatio=&quot;xMidYMid meet&quot;</code>). Without
            a <code>viewBox</code>, the <code>width</code> and{" "}
            <code>height</code> attributes are used, and for bare path data the
            path&apos;s own bounds.
          </p>

          <h2>A complete example</h2>
          <p>This icon, from a typical icon set, is the input:</p>
          <pre tabIndex={0}>
            <code>{`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
     fill="none" stroke="#1E88E5" stroke-width="2"
     stroke-linecap="round" stroke-linejoin="round">
  <path d="M11 10l-5 6 5 6M21 10l5 6-5 6M18 8l-4 16"/>
</svg>`}</code>
          </pre>
          <p>
            The tool turns it into a painter with one path. The relative
            commands (<code>l-5 6</code>) become absolute <code>lineTo</code>
            calls, and the SVG attributes become the paint settings:
          </p>
          <pre tabIndex={0}>
            <code>{`import 'dart:math' as math;

import 'package:flutter/widgets.dart';

class IconPainter extends CustomPainter {
  const IconPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final scale = math.min(size.width / 24, size.height / 24);
    canvas.translate((size.width - 24 * scale) / 2, (size.height - 24 * scale) / 2);
    canvas.scale(scale);

    final path0 = Path()
      ..moveTo(11, 10)
      ..lineTo(6, 16)
      ..lineTo(11, 22)
      ..moveTo(21, 10)
      ..lineTo(26, 16)
      ..lineTo(21, 22)
      ..moveTo(18, 8)
      ..lineTo(14, 24);

    canvas.drawPath(
      path0,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = const Color(0xFF1E88E5)
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}`}</code>
          </pre>
          <p>Use it like any other widget:</p>
          <pre tabIndex={0}>
            <code>{`CustomPaint(
  size: const Size(24, 24),
  painter: const IconPainter(),
)`}</code>
          </pre>
          <p>
            The <code>scale</code> and <code>translate</code> lines are what
            make the icon fill the box the way a browser does: the 24 × 24{" "}
            <code>viewBox</code> is scaled to fit the size you pass and centred,
            so a 48 × 48 box shows the same icon twice as large. To change the
            colour at runtime, keep the painter but pass the colour in, or edit
            the <code>Color</code> literal. To{" "}
            <Link href="/tools/flutter-color/">convert the colour</Link> to
            Flutter&apos;s <code>0xAARRGGBB</code> order, use the Flutter Color
            converter.
          </p>

          <h2>CustomPainter or flutter_svg?</h2>
          <p>
            To show many SVG files as they are, the <code>flutter_svg</code>{" "}
            package is usually simpler. Generated painter code is useful when
            you want no extra dependency, need to change or animate individual
            paths, or want to clip or hit-test with a <code>Path</code>. See the{" "}
            <Link href="/guides/svg-to-flutter-custompainter-vs-flutter-svg/">
              CustomPainter vs flutter_svg guide
            </Link>{" "}
            for tested examples of both.
          </p>

          <h2>What is converted</h2>
          <ul>
            <li>
              <code>&lt;path&gt;</code> with every command (
              <code>M L H V C S Q T A Z</code>, absolute and relative, compact
              numbers such as <code>.5.5</code> and arc flags such as{" "}
              <code>0110</code>), and <code>&lt;rect&gt;</code> (including
              rounded corners), <code>&lt;circle&gt;</code>,{" "}
              <code>&lt;ellipse&gt;</code>, <code>&lt;line&gt;</code>,{" "}
              <code>&lt;polyline&gt;</code> and <code>&lt;polygon&gt;</code>.
            </li>
            <li>
              Arcs become Flutter&apos;s <code>arcToPoint</code>, which uses the
              same endpoint parameters as SVG; smooth curves (<code>S</code>,{" "}
              <code>T</code>) are expanded to full curves.
            </li>
            <li>
              Fill and stroke colours (hex, <code>rgb()</code>,{" "}
              <code>hsl()</code>, names), <code>fill-rule</code>, stroke width,
              caps, joins and miter limit, and <code>opacity</code>,{" "}
              <code>fill-opacity</code> and <code>stroke-opacity</code>, from
              attributes or inline <code>style</code>, inherited through{" "}
              <code>&lt;g&gt;</code> groups.
            </li>
            <li>
              <code>transform</code> on any element (<code>matrix</code>,{" "}
              <code>translate</code>, <code>scale</code>, <code>rotate</code>,{" "}
              <code>skewX</code>, <code>skewY</code>), applied with{" "}
              <code>canvas.transform</code>.
            </li>
          </ul>

          <h2>What is not converted</h2>
          <p>The tool lists anything it skipped. In particular:</p>
          <ul>
            <li>
              Gradients and patterns (<code>url(#…)</code>): the shape uses its
              fallback colour, if any. Add a <code>Shader</code> by hand.
            </li>
            <li>
              Text: convert text to paths in your editor first (Inkscape: Path →
              Object to Path; Figma: Outline stroke or Flatten).
            </li>
            <li>
              <code>&lt;use&gt;</code>, <code>&lt;image&gt;</code>,{" "}
              <code>clip-path</code>, <code>mask</code>, filters, markers,
              dashed strokes and CSS in <code>&lt;style&gt;</code> blocks or
              classes.
            </li>
            <li>
              <code>currentColor</code> is drawn black. Group{" "}
              <code>opacity</code> is applied to each shape separately, so
              overlapping shapes inside a translucent group look slightly
              different.
            </li>
          </ul>
          <p>
            Colours in the output are <code>Color(0xAARRGGBB)</code> literals;
            the{" "}
            <Link href="/tools/flutter-color/">Flutter Color converter</Link>{" "}
            explains the format and converts single colours.
          </p>

          <h2>How the output was checked</h2>
          <p>
            Twelve test SVGs covering every path command, arcs with each flag
            combination, rotated and too-small radii, all basic shapes, nested
            transforms, inherited styles, opacity, <code>evenodd</code>, an
            offset <code>viewBox</code>, and Figma and Inkscape exports were
            converted, drawn by the generated painters on Flutter 3.47.7, and
            compared pixel by pixel with Chrome&apos;s rendering of the same
            files at 200 × 200 px. At most 0.6% of pixels differed, all on
            anti-aliased edges, with no pixel differing strongly. The generated
            code passes <code>flutter analyze</code> with{" "}
            <code>flutter_lints</code> and{" "}
            <code>prefer_const_constructors</code> (2026-10-30).
          </p>
        </>
      }
    >
      <SvgToFlutter />
    </ToolPage>
  );
}
