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
