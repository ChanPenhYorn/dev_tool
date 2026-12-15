import { NewsletterForm } from "./NewsletterForm";
import { NEWSLETTER_ENABLED } from "@/lib/newsletter";

/**
 * The newsletter sign-up block, with the copy that explains what it is.
 *
 * It appears on the homepage, the guides index and every guide. A reader who
 * just fixed a JSON error with one of the tools, or who finished a guide, has
 * no other way back to this site — there is no account and no cookie. The
 * list is the one thing that turns a one-time visit into a return visit.
 */
export function NewsletterBlock({
  source,
  title = "Get the new guides by email",
  description = "One email when a guide is published. No product news, no tracking pixels in the email, unsubscribe in one click.",
  className = "",
}: {
  /** Where the reader subscribed, for Buttondown's tag field. */
  source: string;
  title?: string;
  description?: string;
  className?: string;
}) {
  if (!NEWSLETTER_ENABLED) return null;

  return (
    <section
      aria-labelledby={`newsletter-${source}`}
      className={`rounded-lg border border-border bg-bg-subtle p-5 ${className}`}
    >
      <h2
        id={`newsletter-${source}`}
        className="text-base font-semibold tracking-tight"
      >
        {title}
      </h2>
      <p className="mt-1 text-sm text-fg-muted">{description}</p>
      <NewsletterForm source={source} className="mt-3" />
      <p className="mt-2 text-xs text-fg-muted">
        We store your address to send these emails and nothing else. See the{" "}
        <a href="/privacy/" className="text-accent underline">
          privacy policy
        </a>
        .
      </p>
    </section>
  );
}
