import { OwnerToggle } from "@/components/OwnerToggle";
import { ProsePage } from "@/components/ProsePage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = {
  ...pageMetadata({
    title: "Exclude this browser",
    description: "Stop counting this browser in site analytics and ads.",
    path: "/exclude/",
  }),
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <ProsePage title="Exclude this browser">
      <p>
        For the site owner and testers. Excluding a browser stops it from
        loading ads and the analytics script on this site, so your own visits
        are not counted as page views or ad impressions, and you cannot click
        your own ads by accident.
      </p>
      <p>
        The choice is saved in this browser&apos;s local storage only. Repeat it
        in each browser and device you use. Clearing site data, or a private
        window, resets it.
      </p>
      <OwnerToggle />
    </ProsePage>
  );
}
