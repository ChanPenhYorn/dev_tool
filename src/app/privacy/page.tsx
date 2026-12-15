import Link from "next/link";
import { ConsentSettingsLink } from "@/components/ConsentSettingsLink";
import { ProsePage } from "@/components/ProsePage";
import { ADS_ENABLED, ADSENSE_ENABLED } from "@/lib/ads";
import { pageMetadata } from "@/lib/metadata";
import { GA4_ENABLED } from "@/lib/analytics";
import { ANALYTICS_TOKEN } from "@/lib/owner";
import { PAYPAL_ENABLED, SITE_NAME } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: `What data ${SITE_NAME} collects, how the browser-based tools handle your input, and your choices.`,
  path: "/privacy/",
});

export default function Page() {
  return (
    <ProsePage title="Privacy Policy" updated="2026-12-15">
      <h2>Summary</h2>
      <ul>
        <li>
          The tools process your input locally in your browser. It is not
          uploaded to or stored on our servers.
        </li>
        <li>
          The site has no accounts and the tool pages set no cookies.
          {ADS_ENABLED && " Adsterra's ad frame may set cookies."}
          {ADSENSE_ENABLED &&
            " Google's ad code on the homepage, guide index and guides may set cookies."}
        </li>
        {ADS_ENABLED || ADSENSE_ENABLED ? (
          <li>
            {ADS_ENABLED &&
              "Tool pages may show ads from Adsterra in an isolated frame that cannot read what you type."}
            {ADS_ENABLED && ADSENSE_ENABLED && " "}
            {ADSENSE_ENABLED &&
              "The homepage, guide index and guides may show ads from Google AdSense; Google's code never loads on a tool page."}
          </li>
        ) : (
          <li>
            No advertising scripts are currently enabled. This policy will be
            updated before any are.
          </li>
        )}
        <li>
          Our host, Cloudflare, measures page views and load times with
          Cloudflare Web Analytics. It never receives tool input.
        </li>
        <li>
          If you subscribe to the newsletter, your address goes to Buttondown,
          which hosts the list and sends the emails. Nothing else you type
          leaves your browser.
        </li>
      </ul>

      <h2>Tool input</h2>
      <p>
        Text you paste or type into a tool — JSON, tokens, URLs, timestamps — is
        processed by JavaScript running on your device. This site does not
        transmit that input to any server, does not log it and does not store
        it. Closing or reloading the page discards it.
      </p>
      <p>
        Local processing limits who can see your data, but it does not make
        sensitive data safe in every situation. Browser extensions, shared
        computers and your own clipboard can still expose it. Avoid pasting live
        credentials or personal data into any website, including this one.
      </p>

      <h2>Data stored in your browser</h2>
      <p>
        If you switch between light and dark themes, your choice is saved in
        your browser&apos;s local storage under the key <code>theme</code>. It
        never leaves your device and you can clear it at any time through your
        browser settings.
      </p>
      <p>
        If you use the <Link href="/exclude/">exclude page</Link>, the key{" "}
        <code>devpenh-owner</code> is saved the same way. While it is set, this
        site loads no ads and no analytics script in that browser.
      </p>

      <p>
        To let visited pages open offline and to allow installing the site as an
        app, a service worker saves this site&apos;s own files (pages, scripts,
        styles and icons) in your browser&apos;s cache storage. It never stores
        what you type or paste into a tool. Some tools also remember your option
        choices, such as indentation or output style, under keys starting with{" "}
        <code>devpenh-prefs:</code>; the input itself is not saved. Clearing
        site data in your browser removes all of this.
      </p>

      <h2>Hosting and server logs</h2>
      <p>
        Like any website, the pages are delivered by a hosting provider. When
        your browser requests a page, the provider may automatically process
        technical information such as your IP address, browser user agent, the
        URL requested and the time of the request, for security and to operate
        the service. These requests contain the page address only — never what
        you type into a tool. The hosting provider&apos;s own privacy policy
        applies to that processing.
      </p>
      <p>
        Fonts and all other assets are served from the same site. Apart from the
        analytics{ADS_ENABLED || ADSENSE_ENABLED ? " and advertising" : ""}{" "}
        described below, no third-party font or script services are contacted.
      </p>

      <h2>Analytics</h2>
      <p>
        The site is hosted on Cloudflare, which has{" "}
        <a href="https://developers.cloudflare.com/web-analytics/about/">
          Cloudflare Web Analytics
        </a>{" "}
        enabled for this domain.{" "}
        {ANALYTICS_TOKEN
          ? "Pages load a measurement script from "
          : "For visitors outside the European Union, Cloudflare adds a measurement script from "}
        <code>static.cloudflareinsights.com</code>
        {ANALYTICS_TOKEN ? "" : " to pages"}. It reports page-load timings along
        with the page address and referrer, your country, and your device type,
        browser and operating system. Cloudflare states that Web Analytics
        &quot;does not collect or use your visitors&apos; personal data&quot;.
      </p>
      <p>
        The script runs on this site&apos;s pages and reports only the data
        listed above. The tools never pass your input to it. A content blocker
        will stop it.
      </p>
      {GA4_ENABLED && (
        <>
          <p>
            The site also uses{" "}
            <a href="https://support.google.com/analytics/answer/6004245">
              Google Analytics 4
            </a>
            , loaded from <code>www.googletagmanager.com</code>, to count visits
            and see which tools are useful. Besides page views it records a few
            named actions: opening a tool, first editing a tool&apos;s input, a
            tool showing an error, copying a result, searching the tool list,
            and reaching the end of a guide. Each action carries only the tool
            or guide name, its category, and for searches the length of the
            search text. Your tool input, output and search text are never sent.
            Google signals and ad personalization are turned off.
          </p>
          <p>
            In the European Economic Area, the United Kingdom and Switzerland,
            Google Analytics stores no cookies unless you agree to them; until
            then it sends only cookieless measurements. Elsewhere it sets
            first-party cookies (<code>_ga</code>) to tell repeat visits apart.
            You can block it with a content blocker, Google&apos;s{" "}
            <a href="https://tools.google.com/dlpage/gaoptout">
              opt-out add-on
            </a>
            , or the opt-out described above.
          </p>
        </>
      )}

      <h2>Advertising</h2>
      {!ADS_ENABLED && !ADSENSE_ENABLED ? (
        <p>
          No advertising scripts are currently used. If that changes, this page
          will be updated before they are enabled to name the providers,
          describe what they collect, and explain how to consent or opt out
          where the law requires it.
        </p>
      ) : (
        <>
          {ADS_ENABLED && (
            <>
              <p>
                Tool pages show up to two ad units, labelled
                &quot;Advertisements&quot;, served by{" "}
                <a href="https://adsterra.com/privacy-policy/">Adsterra</a>. Ads
                are not shown on this page or on the terms and contact pages.
              </p>
              <p>
                Each Adsterra ad loads in a frame served from a separate
                address, <code>ads.devpenh.com</code>. Your browser keeps code
                from that address apart from the tool pages, so ad code cannot
                see anything you paste or type into a tool, and it cannot read
                the tool pages&apos; local storage. Ad code may set cookies and
                use storage within the ad frame. Your browser does contact
                Adsterra and the advertisers it works with to display the ad.
                They may receive your IP address, browser and device details and
                the address of the page, and may use cookies or similar
                technologies to deliver ads, limit how often you see them and
                measure clicks. Their own privacy policies apply to that
                processing.
              </p>
            </>
          )}
          {ADSENSE_ENABLED && (
            <>
              <p>
                The homepage, the guide index and the guides show ads served by
                Google AdSense. Google&apos;s ad code runs on those pages and is
                never loaded on a tool page, so it cannot see what you paste or
                type into a tool. Google and third-party vendors, including
                Google, use cookies to serve ads based on your prior visits to
                this and other websites. They may receive your IP address,
                browser and device details and the address of the page, and may
                use cookies or similar technologies to deliver ads, limit how
                often you see them and measure clicks.
              </p>
              <p>
                You can opt out of personalised advertising in{" "}
                <a href="https://adssettings.google.com/">
                  Google Ads Settings
                </a>{" "}
                and at{" "}
                <a href="https://www.aboutads.info/choices/">aboutads.info</a>.
                In the EEA, the UK and Switzerland, a consent message from
                Google&apos;s certified consent management platform appears
                before personalised ads are used.{" "}
                <a href="https://policies.google.com/technologies/partner-sites">
                  How Google uses information from sites that use its services
                </a>{" "}
                and the{" "}
                <a href="https://policies.google.com/privacy">
                  Google Privacy Policy
                </a>{" "}
                describe that processing in more detail.
              </p>
              <p>
                You can change your choice at any time with the{" "}
                <ConsentSettingsLink /> link at the bottom of this page. It
                reopens the consent message so you can withdraw or change what
                you agreed to.
              </p>
            </>
          )}
          <p>
            You can limit advertising cookies by blocking third-party cookies in
            your browser settings or by using a content blocker. The tools keep
            working either way.
          </p>
        </>
      )}

      <h2>Affiliate links</h2>
      <p>
        Some guides contain affiliate links, currently one link to UptimeRobot
        in{" "}
        <Link href="/guides/how-to-monitor-an-api-endpoint/">
          How to Monitor an API Endpoint for Free
        </Link>
        . If you buy a product after following such a link, the site may earn a
        commission, at no extra cost to you. Each link is disclosed where it
        appears. This site loads no affiliate scripts or tracking pixels; the
        merchant&apos;s own site may set cookies to record the referral after
        you follow the link.
      </p>

      <h2>Contributions</h2>
      {PAYPAL_ENABLED ? (
        <>
          <p>
            The <Link href="/support/">support page</Link> links to PayPal for
            voluntary contributions. Following that link leaves this site and
            the payment is handled entirely by PayPal, which receives your
            payment and account details. This site does not see or store card or
            bank numbers, and it receives no information about you beyond what
            PayPal includes in the payment notification (typically a name, an
            email address and the amount).
          </p>
          <p>
            PayPal sets its own cookies and collects data under its{" "}
            <a href="https://www.paypal.com/privacy">privacy policy</a>. Nothing
            on this site loads a PayPal script, cookie or pixel.
          </p>
        </>
      ) : (
        <p>
          The site does not currently accept contributions. If that changes,
          this page will describe how payments are handled before any link goes
          live.
        </p>
      )}

      <h2>Newsletter</h2>
      <p>
        The site offers a newsletter by email. If you subscribe, your email
        address is sent to <a href="https://buttondown.com">Buttondown</a>, the
        service that hosts the list, and it is used only to send that
        newsletter. Buttondown stores your address and the confirmation status;
        the site itself never receives it, and no list of addresses is kept
        here.
      </p>
      <p>
        Subscribing is optional and does not change what the tools do. Every
        email contains a one-click unsubscribe link, and you can also{" "}
        <a href="https://buttondown.com/portal">manage your subscription</a>{" "}
        without leaving the newsletter service. The emails contain no tracking
        pixels.
      </p>
      <p>
        The signup form is a plain HTML form that posts directly to Buttondown,
        so the address is not sent to this site or its host on the way. That is
        the one place on this site where something you type is transmitted to a
        third party, and it happens only when you choose to subscribe. Nothing
        you type into a tool is ever transmitted anywhere.
      </p>

      <h2>Children</h2>
      <p>
        This site is intended for software developers and is not directed at
        children.
      </p>

      <h2>Changes</h2>
      <p>
        Material changes to this policy will be reflected on this page with a
        new &quot;last updated&quot; date.
      </p>
    </ProsePage>
  );
}
