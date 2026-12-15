import { Coffee } from "lucide-react";
import Link from "next/link";
import { ProsePage } from "@/components/ProsePage";
import { pageMetadata } from "@/lib/metadata";
import {
  CONTACT_EMAIL,
  PAYPAL_ENABLED,
  PAYPAL_URL,
  SITE_NAME,
} from "@/lib/site";

export const metadata = {
  ...pageMetadata({
    title: "Support",
    description: `Support ${SITE_NAME} with a voluntary PayPal contribution. The tools stay free, need no account and run in your browser.`,
    path: "/support/",
  }),
  // While contributions are closed this page says so and offers nothing, so
  // it is thin content with no reason to be in the index. The sitemap already
  // leaves it out until a PayPal link exists; this keeps the page itself out
  // of search results too. Turning contributions back on restores both.
  robots: PAYPAL_ENABLED ? undefined : { index: false, follow: true },
};

export default function Page() {
  return (
    <ProsePage title={`Support ${SITE_NAME}`}>
      <p>
        Every tool here is free, needs no account and processes your input in
        your browser. There is no paid tier, and none is planned.
      </p>
      <p>
        If the site saves you time, you can buy the developer a coffee through
        PayPal. It is a voluntary thank-you for work already done — not a
        subscription and not payment for a service.
      </p>

      {PAYPAL_ENABLED ? (
        <p>
          <a
            href={PAYPAL_URL}
            className="cta"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Coffee className="h-4 w-4" aria-hidden />
            Buy me a coffee with PayPal
          </a>
        </p>
      ) : (
        <p>
          Contributions are not open yet. Until a link is published here, the
          best way to help is to{" "}
          <Link href="/contact/">report bugs and suggest tools</Link>.
        </p>
      )}

      <h2>What contributions pay for</h2>
      <ul>
        <li>The domain and hosting for this site.</li>
        <li>Time spent fixing bugs and keeping the tools correct.</li>
        <li>Writing the guides and documenting each tool&apos;s limits.</li>
      </ul>

      <h2>What they do not buy</h2>
      <ul>
        <li>Priority support, custom features or a service-level agreement.</li>
        <li>Influence over what the tools do with your input.</li>
        <li>Removal of advertising, if ads are ever enabled.</li>
      </ul>

      <h2>How the payment works</h2>
      <p>
        The button opens PayPal, which handles the whole transaction. This site
        never sees or stores your card number or bank details. PayPal will show
        the payment options available in your country, and a PayPal account is
        not always required. The amount is charged in the currency PayPal shows
        at checkout, and you can change it before confirming.
      </p>
      <p>
        Contributions are voluntary and are not refundable. They are a personal
        gift, not a charitable donation, so they are not tax-deductible. PayPal
        processes your data under its own{" "}
        <a href="https://www.paypal.com/privacy">privacy policy</a>; see this
        site&apos;s <Link href="/privacy/">privacy policy</Link> for what the
        site itself collects.
      </p>

      <h2>Other ways to help</h2>
      <ul>
        <li>
          Share a tool with someone who needs it. Search engines find this site
          mostly through links.
        </li>
        <li>
          {CONTACT_EMAIL ? (
            <>
              Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with
              bugs, wrong explanations or a tool you would use.
            </>
          ) : (
            <>
              Send bugs and suggestions through the{" "}
              <Link href="/contact/">contact page</Link>.
            </>
          )}
        </li>
        <li>
          Use a content blocker if you dislike ads. The tools work either way.
        </li>
      </ul>
    </ProsePage>
  );
}
