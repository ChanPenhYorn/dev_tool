import Link from "next/link";
import { ProsePage } from "@/components/ProsePage";
import { pageMetadata } from "@/lib/metadata";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact DevPenh – Report a Bug or Suggest a Tool",
  description: `How to contact ${SITE_NAME} to report a bug, suggest a correction to a guide or ask a question about the tools.`,
  path: "/contact/",
});

export default function Page() {
  return (
    <ProsePage title="Contact">
      <p>
        Bug reports, corrections and suggestions for new tools are welcome.
        Everything on this site is maintained by one developer, so a specific
        report gets a faster answer than a general one.
      </p>
      {CONTACT_EMAIL ? (
        <p>
          Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      ) : (
        <p>A contact address will be published here shortly.</p>
      )}
      <h2>What to write about</h2>
      <ul>
        <li>
          <strong>Bugs:</strong> a tool produced wrong output, an error message
          was confusing, or something broke in your browser.
        </li>
        <li>
          <strong>Corrections:</strong> a guide example, error message or
          version claim that no longer matches what you see.
        </li>
        <li>
          <strong>Suggestions:</strong> a tool or conversion that is missing.
          Describe the input you would paste and the output you would want.
        </li>
        <li>
          <strong>Privacy questions:</strong> anything about what the site
          collects; the <Link href="/privacy/">privacy policy</Link> answers
          most of it.
        </li>
      </ul>
      <h2>When reporting a bug</h2>
      <ul>
        <li>Name the tool and describe what you expected and what happened.</li>
        <li>Include your browser and operating system.</li>
        <li>
          If possible, include a <strong>minimal, non-sensitive</strong> example
          input. Never send real tokens, passwords or customer data.
        </li>
      </ul>
      <h2>What happens next</h2>
      <p>
        Reports are read personally and usually answered within a few days;
        there is no ticket queue. Because the tools run in your browser, most
        problems can be reproduced from your description alone — nothing you
        paste in an email is executed or stored anywhere by this site. If a
        report turns into a fix, the page affected is updated the same week
        where possible.
      </p>
    </ProsePage>
  );
}
