import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { JsonLd } from "@/components/JsonLd";
import { ToolDirectory } from "@/components/ToolDirectory";
import { toolListSchema } from "@/lib/itemList";
import { pageMetadata } from "@/lib/metadata";
import { TOOLS } from "@/lib/site";

export const metadata = pageMetadata({
  title: "All Developer Tools",
  description:
    "Browser-based developer tools: JSON formatter, JSON diff, JWT decoder, regex tester, URL, Base64 and timestamp converters, and Flutter code generators.",
  path: "/tools/",
});

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <JsonLd data={toolListSchema()} />
      <Breadcrumb
        items={[
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools/" },
        ]}
      />
      <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
        All tools
      </h1>
      <p className="mt-2 max-w-2xl text-fg-muted">
        Every tool runs locally in your browser. New tools are added only when
        they work reliably.
      </p>

      <section className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-fg-muted">
            JSON and APIs
          </h2>
          <p className="mt-2 text-sm text-fg-muted">
            Format, validate and compare JSON, explain the exact errors V8
            throws, turn JSON into Dart models or a JSON Schema, and inspect the
            claims inside a JWT.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-fg-muted">
            Flutter and Dart
          </h2>
          <p className="mt-2 text-sm text-fg-muted">
            Generate Dart code from designs: colours as{" "}
            <code>Color(0xAARRGGBB)</code>, CSS shadows as{" "}
            <code>BoxShadow</code>, and SVG icons as a{" "}
            <code>CustomPainter</code> that needs no third-party package.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-fg-muted">
            Encoding and text
          </h2>
          <p className="mt-2 text-sm text-fg-muted">
            Percent-encode and decode URLs with the same rules as
            JavaScript&apos;s built-in functions, convert Base64 for tokens and
            data URIs, and test regular expressions with live matches.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-fg-muted">
            Time
          </h2>
          <p className="mt-2 text-sm text-fg-muted">
            Convert Unix timestamps to readable dates in any time zone and back,
            including the millisecond and second formats different APIs use.
          </p>
        </div>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-lg font-semibold">How these tools work</h2>
        <p className="mt-2 text-sm text-fg-muted">
          Each tool is a single page that does its work in JavaScript on your
          device: tokens, JSON payloads and files you paste are not uploaded to
          a server, which makes them safe for real configuration files and
          tokens that would not belong in an online form. Every page documents
          the exact behaviour — which mode to pick for URL encoding, how JSON
          diff matches array items, which SVG features are skipped — and its
          limitations, so the output is never a surprise. Flutter code that the
          generators produce was run on a real Flutter SDK and compared against
          browser rendering before it was published; each page states what was
          tested and when.
        </p>
        <p className="mt-3 text-sm text-fg-muted">
          The <Link href="/guides/">guides</Link> explain the same problems in
          depth: the JSON error messages that appear in production, JWT
          debugging, and the differences between CSS and Flutter that this
          directory&apos;s converters exist to bridge.
        </p>
      </section>

      <div className="mt-8">
        <ToolDirectory tools={TOOLS} />
      </div>
    </div>
  );
}
