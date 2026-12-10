import Link from "next/link";
import { ProsePage } from "@/components/ProsePage";
import { pageMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description: `Terms of use for ${SITE_NAME}: free browser-based developer tools provided as is, with your input processed on your device.`,
  path: "/terms/",
});

export default function Page() {
  return (
    <ProsePage title="Terms of Use" updated="2026-12-10">
      <h2>Use of the tools</h2>
      <p>
        {SITE_NAME} provides free developer utilities. You may use them for
        personal and commercial work. You are responsible for the data you enter
        and for checking that results are correct before relying on them. The
        tools run in your browser; no software is installed on your machine by
        this site.
      </p>
      <h2>Your input and output</h2>
      <p>
        The text, files and tokens you paste into a tool stay in your browser
        session: they are not uploaded to, stored by or transmitted to this site
        or anyone else. Code that a tool generates for you (Dart models,
        painters, colour constants) is yours to use in your own projects,
        personal or commercial, with no attribution required.
      </p>
      <h2>Site content</h2>
      <p>
        The guides, explanatory text and tool implementations on this site are
        the operator&apos;s work. You may quote short passages with a link back
        to the page, and you may freely use anything the tools produce for you.
        Republishing the guides in bulk, or copying the site&apos;s text for
        another website, is not permitted.
      </p>
      <h2>No warranty</h2>
      <p>
        The tools and guides are provided &quot;as is&quot;, without warranty of
        any kind, express or implied, including fitness for a particular purpose
        and accuracy. Each page documents what was tested and what was not, but
        versions change. In particular, the JWT decoder does not verify
        signatures and must not be used to decide whether a token is
        trustworthy.
      </p>
      <h2>Limitation of liability</h2>
      <p>
        To the extent permitted by law, the operator of this site is not liable
        for any loss or damage arising from use of, or inability to use, the
        site or its content.
      </p>
      <h2>Acceptable use</h2>
      <p>
        Do not attempt to disrupt the site, overload its hosting, or use
        automated means to access it in a way that degrades the service for
        others.
      </p>
      <h2>Advertising and affiliate links</h2>
      <p>
        The site may show clearly labelled advertising, including advertising
        served by third-party networks such as Google AdSense, and some guides
        may contain disclosed affiliate links. Advertisements are kept away from
        tool input and output areas. Advertising partners may use cookies
        subject to your consent choices; see the{" "}
        <Link href="/privacy/">privacy policy</Link> for what is collected and
        how consent works. Sponsored or affiliate recommendations are the
        operator&apos;s own judgement and are labelled as such.
      </p>
      <h2>Third-party links</h2>
      <p>
        Links to other websites are provided for convenience. Their content and
        policies are their own.
      </p>
      <h2>Changes</h2>
      <p>
        These terms may be updated. Continued use after changes means you accept
        the revised terms.
      </p>
    </ProsePage>
  );
}
