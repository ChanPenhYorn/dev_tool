# The newsletter — 2026-12-15

The site had no way to reach a reader again. No account, no cookie, no email
capture: a reader who fixed a JSON error with the formatter and left had one
option, which was to remember the URL. Everything in this document is about
closing that gap.

## Why Buttondown

| Option | Free tier | Embed | Verdict |
| --- | --- | --- | --- |
| **Buttondown** | 100 subscribers, no card | Plain HTML form, no third-party script | **Chosen.** |
| EmailOctopus | 2,500 subscribers | JavaScript form, needs `script-src` | Larger free tier, but it would have meant loading a third-party script on every page and widening the CSP far more than `form-action`. |

Buttondown's `embed-subscribe` endpoint is the `action` of a plain HTML form
and must not be called with `fetch` — a subscriber sometimes has to follow
Buttondown's response to finish a CAPTCHA check or to see a validation error.
That is why the form is a plain form and not a React submit handler, and why
no script from Buttondown is loaded at all.

The free tier covers the first 100 subscribers at no cost. Tagging, analytics,
automations and multiple newsletters are paid add-ons, so the list stays
within the free plan while it is small.

## What was set up

| Item | Value |
| --- | --- |
| Account | `REDACTED_PERSONAL_EMAIL`, signed in with Google |
| Username | `devpenh` — `chanpenh` was already taken |
| Public page | https://buttondown.com/devpenh |
| Form endpoint | `https://buttondown.com/api/emails/embed-subscribe/devpenh` |
| RSS | https://buttondown.com/devpenh/rss |
| Portal | https://buttondown.com/portal |
| From name | DevPenh |
| Mailing address | Phnom Penh, Cambodia |
| Public subscriptions | On |
| Welcome email | On |
| First email | "DevPenh: new guides, in your inbox", sent 2026-12-15 |

## Where the form appears

| Placement | `tag` |
| --- | --- |
| Homepage | `homepage` |
| Guides index | `guides-index` |
| Every guide | `guide-<slug>` |

The tag is a hidden `input` named `tag`, which Buttondown applies to the
subscriber and auto-creates if the tag does not exist yet. It is how a later
email can go to just the people who subscribed from a guide.

`src/lib/newsletter.ts` holds the configuration. Set `NEXT_PUBLIC_NEWSLETTER=0`
to remove the form without a code change.

## The Content-Security-Policy

`form-action 'self' https://buttondown.com` is the only directive that had to
change. `script-src` was left alone, because no Buttondown script is loaded.
The form posts from the reader's browser straight to Buttondown, so the
address never passes through this site or its host.

## The privacy policy

`/privacy/` now names the newsletter as the one deliberate exception to the
promise that nothing you type leaves the browser, in the summary list and in a
section of its own. It says what is sent (the address), where it goes
(Buttondown), what it is used for (sending the newsletter), and how to leave
(one-click unsubscribe, or the portal).

## What was verified

- The form renders on the homepage, the guides index and a guide, with the
  right action, method, tag and a distinct input id per placement.
- The live form was submitted from the browser and Buttondown answered
  "You've successfully subscribed to DevPenh!".
- The subscriber appeared in the dashboard as **Regular** (confirmed), with
  `"source": "embedded_form"` and `"tags": ["homepage"]` in the API record.
- The first email went out: status `sent`, and it is in the public archive
  at https://buttondown.com/devpenh/archive/.

**Note on the list endpoint:** `GET /v1/subscribers` reports `"tags": []` for
this subscriber, but `GET /v1/subscribers/{id}` reports `"tags": ["homepage"]`.
The single-subscriber endpoint is the accurate one.

## Two things left for the owner

1. **The full street address.** CAN-SPAM requires a valid postal address in
   commercial email, and "Phnom Penh, Cambodia" is not one. The street
   address is a personal detail, so it was not guessed or published; it is
   the one field the owner has to fill in.
2. **A sending domain.** Emails currently go out from Buttondown's shared
   sender (`newsletter@buttondown.email`). Setting `mail.devpenh.com` as a
   sending domain in Buttondown's domain settings, then adding the DNS
   records it gives, makes the mail pass deliverability checks more often.
   Cloudflare already hosts the domain, so the records can be added there.

## Why the free tier is enough for now

At the site's measured traffic — about 300–450 human pageviews a month, of
which roughly 20 come from Google — a signup rate in the low single digits
per hundred visitors would put the list under 100 subscribers for months. The
paid add-ons only matter once there is a list worth segmenting.
