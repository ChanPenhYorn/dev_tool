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
      <p>Bug reports, corrections and suggestions for new tools are welcome.</p>
      {CONTACT_EMAIL ? (
        <p>
          Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      ) : (
        <p>A contact address will be published here shortly.</p>
      )}
      <h2>When reporting a bug</h2>
      <ul>
        <li>Name the tool and describe what you expected and what happened.</li>
        <li>Include your browser and operating system.</li>
        <li>
          If possible, include a <strong>minimal, non-sensitive</strong> example
          input. Never send real tokens, passwords or customer data.
        </li>
      </ul>
    </ProsePage>
  );
}
