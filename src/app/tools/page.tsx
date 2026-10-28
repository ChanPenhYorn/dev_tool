import { ToolDirectory } from "@/components/ToolDirectory";
import { pageMetadata } from "@/lib/metadata";
import { TOOLS } from "@/lib/site";

export const metadata = pageMetadata({
  title: "All Developer Tools",
  description:
    "Browser-based developer tools: JSON formatter and validator, JSON diff, JSON to Dart, JWT decoder, regex tester, URL encoder, Base64 and Unix timestamp converter.",
  path: "/tools/",
});

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        All tools
      </h1>
      <p className="mt-2 max-w-2xl text-fg-muted">
        Every tool runs locally in your browser. New tools are added only when
        they work reliably.
      </p>
      <div className="mt-6">
        <ToolDirectory tools={TOOLS} />
      </div>
    </div>
  );
}
