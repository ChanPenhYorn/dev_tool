import { AdSlot } from "@/components/AdSlot";
import { Breadcrumb } from "@/components/Breadcrumb";
import { GuideDirectory } from "@/components/GuideDirectory";
import { JsonLd } from "@/components/JsonLd";
import { NewsletterBlock } from "@/components/NewsletterBlock";
import { guideListSchema } from "@/lib/itemList";
import { pageMetadata } from "@/lib/metadata";
import { GUIDE_GROUPS, GUIDE_SEARCH_ENTRIES } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Developer Guides",
  description:
    "Tested guides for API debugging: JSON errors, Flutter JSON serialization, JSON diffs, JWTs, URL encoding, timestamps and UTC.",
  path: "/guides/",
});

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <JsonLd data={guideListSchema()} />
      <Breadcrumb
        items={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides/" },
        ]}
      />
      <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
        Guides
      </h1>
      <p className="mt-2 text-fg-muted">
        Short, practical explanations of the problems these tools help with.
        Examples are checked against real runtimes.
      </p>
      <AdSlot placement="top" />
      <div className="mt-8">
        <GuideDirectory
          guides={GUIDE_SEARCH_ENTRIES}
          groupOrder={GUIDE_GROUPS.map((group) => group.heading)}
        />
      </div>
      <AdSlot placement="page" />
      <NewsletterBlock source="guides-index" className="mt-8" />
    </div>
  );
}
