import { NEWSLETTER_ENABLED, NEWSLETTER_FORM_ACTION } from "@/lib/newsletter";

/**
 * The email signup form.
 *
 * It posts to Buttondown's `embed-subscribe` endpoint, which returns the
 * confirmation page. The endpoint must be the `action` of a plain HTML form
 * and must not be called with `fetch`: a subscriber sometimes has to follow
 * Buttondown's response to finish a CAPTCHA check or to see a validation
 * error. That is why this is a plain form and not a React submit handler.
 *
 * No script from Buttondown is loaded, so the site's Content-Security-Policy
 * only needs `form-action` widened, not `script-src`.
 */
export function NewsletterForm({
  source,
  className = "",
}: {
  /** Where the reader subscribed, for Buttondown's tag field. */
  source?: string;
  className?: string;
}) {
  if (!NEWSLETTER_ENABLED) return null;

  return (
    <form
      action={NEWSLETTER_FORM_ACTION}
      method="post"
      className={`not-prose flex flex-col gap-3 sm:flex-row sm:items-start ${className}`}
    >
      {/* Buttondown tags the subscriber with where the signup came from. */}
      {source ? <input type="hidden" name="tag" value={source} /> : null}
      <label
        htmlFor={`newsletter-email-${source ?? "site"}`}
        className="sr-only"
      >
        Email address
      </label>
      <input
        id={`newsletter-email-${source ?? "site"}`}
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
        className="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-accent sm:w-72"
      />
      <button
        type="submit"
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-fg hover:opacity-90"
      >
        Subscribe
      </button>
    </form>
  );
}
