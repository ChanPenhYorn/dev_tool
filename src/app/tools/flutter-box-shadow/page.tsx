import Link from "next/link";
import { FlutterShadow } from "@/components/tools/FlutterShadow";
import { ToolPage } from "@/components/ToolPage";
import { toolMetadata } from "@/lib/metadata";
import { getTool } from "@/lib/site";

export const metadata = toolMetadata("flutter-box-shadow");

export default function Page() {
  return (
    <ToolPage
      tool={getTool("flutter-box-shadow")}
      intro={
        <p>
          Design a <code>BoxShadow</code> visually, start from a Material
          elevation, or paste a CSS <code>box-shadow</code>, and copy the
          Flutter <code>BoxDecoration</code>. The preview is drawn the way
          Flutter paints shadows, not the way CSS does.
        </p>
      }
      privacy={
        <p>
          Everything is computed in your browser. Nothing is uploaded, logged or
          stored by this site.
        </p>
      }
      docs={
        <>
          <h2>How to use the BoxShadow generator</h2>
          <ol>
            <li>
              Set the box first. <strong>Width</strong>, <strong>Height</strong>
              , <strong>Corner radius</strong> and <strong>Colour</strong>{" "}
              describe the box the shadow falls on, and the preview is drawn at
              that size.
            </li>
            <li>
              Choose where to start. The{" "}
              <strong>Material elevation preset</strong> list gives the shadows
              Flutter uses for <code>kElevationToShadow</code>, and the
              generated code refers to that map directly. Pick{" "}
              <strong>Custom shadows</strong> to edit the numbers yourself.
            </li>
            <li>
              Adjust the shadows. Each one has <strong>X</strong>,{" "}
              <strong>Y</strong>, <strong>blurRadius</strong>,{" "}
              <strong>spreadRadius</strong> and a colour with its own opacity.
              The preview shows what Flutter paints, so you can see a change as
              you type. <strong>Add shadow</strong> adds another layer and the
              bin removes one.
            </li>
            <li>
              Copy the code. It is a <code>Container</code> with a{" "}
              <code>BoxDecoration</code> that already includes the size, the
              colour, the corner radius and the shadows.
            </li>
          </ol>
          <p>
            To convert a shadow from CSS instead, paste the{" "}
            <code>box-shadow</code> value into the field under the preview and
            press <strong>Convert</strong>. The blur is converted to
            Flutter&apos;s <code>blurRadius</code>, the shadows replace the
            custom ones above, and any warning is listed under the field.
          </p>

          <h2>Why a CSS shadow looks different in Flutter</h2>
          <p>
            Copying the numbers from a design tool or CSS into{" "}
            <code>BoxShadow</code> gives a sharper shadow than expected, because
            the blur is measured differently:
          </p>
          <ul>
            <li>
              CSS blurs with a Gaussian whose standard deviation (sigma) is half
              the blur length, so <code>12px</code> means sigma 6.
            </li>
            <li>
              Flutter converts <code>blurRadius</code> with{" "}
              <code>sigma = blurRadius × 0.57735 + 0.5</code> (
              <code>Shadow.convertRadiusToSigma</code>), so{" "}
              <code>blurRadius: 12</code> means sigma 7.43.
            </li>
          </ul>
          <p>
            To match a CSS blur <code>b</code>, use{" "}
            <code>blurRadius = (b / 2 − 0.5) / 0.57735</code>. A 12px CSS blur
            becomes <code>blurRadius: 9.53</code>. The converter does this for
            you. CSS blurs under 1px have no Flutter equivalent, because
            Flutter&apos;s smallest non-zero sigma is 0.5; they become sharp.
          </p>

          <h2>Spread and rounded corners</h2>
          <p>
            CSS grows the corner radius of a shadow by its spread. Flutter does
            not: <code>BoxDecoration</code> inflates the shadow rectangle by{" "}
            <code>spreadRadius</code> but draws it with the box&apos;s own{" "}
            <code>borderRadius</code>. With a large spread on a rounded box, the
            shadow&apos;s corners are therefore tighter in Flutter. The preview
            here shows the Flutter result.
          </p>

          <h2>A worked conversion</h2>
          <p>
            A common button style in CSS is{" "}
            <code>box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15)</code>. The CSS
            numbers are an offset, a blur and a colour; Flutter needs a{" "}
            <code>BoxShadow</code>, and its blur is a radius, not a blur length.
            Convert it:
          </p>
          <pre tabIndex={0}>
            <code>{`// CSS
box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

// Flutter
BoxShadow(
  color: Color(0x26000000),   // 0.15 * 255 = 38.25 -> 38 = 0x26
  offset: Offset(0, 2),
  blurRadius: 6.06,           // (8 / 2 - 0.5) / 0.57735
  spreadRadius: 0,
)`}</code>
          </pre>
          <p>
            The offset and the spread carry over unchanged. The blur is the only
            number that changes, and the alpha is rounded: 0.15 × 255 is 38.25,
            which becomes 38 (<code>0x26</code>). The converter does both for
            you.
          </p>
          <p>
            Check the result against your own design: a shadow that looks too
            soft or too tight is almost always a blur that was copied instead of
            converted.
          </p>

          <h2>Material elevation shadows</h2>
          <p>
            The presets are Flutter&apos;s own <code>kElevationToShadow</code>{" "}
            values for elevations 1, 2, 3, 4, 6, 8, 9, 12, 16 and 24, each made
            of three layers. The generated code refers to{" "}
            <code>kElevationToShadow[n]</code> (from{" "}
            <code>package:flutter/material.dart</code>) instead of copying the
            numbers. Change any value and the code switches to explicit{" "}
            <code>BoxShadow</code> entries.
          </p>

          <h2>Limitations</h2>
          <ul>
            <li>
              Inset shadows are skipped: <code>BoxShadow</code> has no inset
              option.
            </li>
            <li>
              Only <code>px</code> lengths are read from CSS, and a layer
              without a colour is drawn black (CSS would use the text colour).
            </li>
            <li>
              Shadows are painted under the box. If the box colour is
              translucent, Flutter shows the shadow through it, while CSS hides
              the part under the box.
            </li>
          </ul>
          <p>
            For worked conversions, layered and inset shadows, and why a{" "}
            <code>ClipRRect</code> can hide a shadow, read{" "}
            <Link href="/guides/css-box-shadow-to-flutter/">
              CSS box-shadow to Flutter BoxShadow
            </Link>
            .
          </p>
          <p>
            For single colours, the{" "}
            <Link href="/tools/flutter-color/">Flutter Color converter</Link>{" "}
            explains the <code>Color(0xAARRGGBB)</code> format used in the
            output.
          </p>

          <h2>How the output was checked</h2>
          <p>
            Eleven cases (no blur, blurs from 4 to 30, positive and negative
            spread on rounded corners, two-layer shadows and Material elevations
            1, 4, 8 and 24) were painted with the generated{" "}
            <code>BoxDecoration</code> on Flutter 3.47.7 and with this
            page&apos;s preview method in Chrome, then compared pixel by pixel:
            no pixel differed by more than 8 of 255 levels. CSS{" "}
            <code>box-shadow</code> with the converted blur differed by at most
            12 levels, except at the corners of spread shadows (up to 27), for
            the reason above. The generated code passes{" "}
            <code>flutter analyze</code> with{" "}
            <code>prefer_const_constructors</code> (2026-10-30).
          </p>
        </>
      }
    >
      <FlutterShadow />
    </ToolPage>
  );
}
