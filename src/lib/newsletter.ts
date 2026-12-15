// The email newsletter.
//
// Buttondown hosts the list. The site never sends an email and never sees an
// address: the form posts straight to Buttondown, which hosts the
// confirmation page. That keeps the tools' promise that nothing you type
// leaves the browser true for the tools, and keeps the newsletter the one
// deliberate exception, described on /privacy/.
//
// The username is the public list URL, https://buttondown.com/<username>.

/** The Buttondown account that owns the list. */
export const NEWSLETTER_USERNAME = "devpenh";

/**
 * Where the form posts. Buttondown's embed-subscribe endpoint must be the
 * `action` of a plain HTML form and must not be called with `fetch`, because
 * a subscriber sometimes has to follow the response to finish a CAPTCHA check
 * or to see a validation error.
 */
export const NEWSLETTER_FORM_ACTION = `https://buttondown.com/api/emails/embed-subscribe/${NEWSLETTER_USERNAME}`;

/** The public subscribe page, for people who prefer it to the inline form. */
export const NEWSLETTER_URL = `https://buttondown.com/${NEWSLETTER_USERNAME}`;

/** The RSS feed, for readers who would rather not use email at all. */
export const NEWSLETTER_RSS_URL = `${NEWSLETTER_URL}/rss`;

/**
 * Whether to show the form. Set NEXT_PUBLIC_NEWSLETTER=0 to remove it
 * without a code change, for example if the list ever has to be paused.
 */
export const NEWSLETTER_ENABLED = process.env.NEXT_PUBLIC_NEWSLETTER !== "0";
