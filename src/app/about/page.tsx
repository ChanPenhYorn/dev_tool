import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ProsePage } from "@/components/ProsePage";
import { pageMetadata } from "@/lib/metadata";
import {
  AUTHOR_NAME,
  PAYPAL_ENABLED,
  PROFILES,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

export const metadata = pageMetadata({
  title: "About DevPenh – Free Browser Developer Tools",
  description: `${SITE_NAME} is a small set of free developer tools that run entirely in your browser.`,
  path: "/about/",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          mainEntity: {
            "@type": "Person",
            name: AUTHOR_NAME,
            url: `${SITE_URL}/about/`,
            jobTitle: "Independent developer",
            description: `Independent developer in Cambodia. Builds ${SITE_NAME}, free browser-based tools for JSON, Flutter/Dart and API debugging.`,
            sameAs: PROFILES,
          },
        }}
      />
      <ProsePage title={`About ${SITE_NAME}`}>
        <p>
          {SITE_NAME} is a small collection of free utilities for everyday
          development work: formatting and comparing JSON, generating Dart
          models, inspecting JWTs, testing regular expressions, URL and Base64
          encoding, and converting timestamps. It is built and maintained by{" "}
          {AUTHOR_NAME}, an independent developer in Cambodia, who also writes
          the guides.
        </p>
        <h2>Principles</h2>
        <ul>
          <li>
            <strong>Local processing.</strong> Tools run in your browser. Input
            is not sent to a server operated by this site.
          </li>
          <li>
            <strong>Correctness over features.</strong> Each tool documents its
            exact behaviour and limitations, such as how arrays are compared or
            when numbers lose precision.
          </li>
          <li>
            <strong>No accounts.</strong> There is nothing to sign up for.
          </li>
          <li>
            <strong>Open-source foundations.</strong> The site is built with
            open-source software including Next.js, React, Tailwind CSS and
            Lucide icons.
          </li>
        </ul>
        <h2>Funding</h2>
        <p>
          The site may show clearly labelled advertising, and some guides
          recommend relevant products through disclosed affiliate links, to
          cover its costs. These are always kept away from tool input and
          output. See the <Link href="/privacy/">privacy policy</Link> for
          details.
        </p>
        {PAYPAL_ENABLED && (
          <p>
            Running the site is also supported by voluntary contributions. If
            you would like to say thanks, see{" "}
            <Link href="/support/">support</Link>.
          </p>
        )}
        <h2>Uptime</h2>
        <p>
          The site and one tool page are checked every five minutes by
          UptimeRobot. Current status and history are on the{" "}
          <a href="https://stats.uptimerobot.com/u2PfEmJr1e">
            public status page
          </a>
          .
        </p>
        <h2>Feedback</h2>
        <p>
          Found a bug or an incorrect explanation? Please{" "}
          <Link href="/contact/">get in touch</Link>.
        </p>
      </ProsePage>
    </>
  );
}
