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
    <ProsePage title="Terms of Use" updated="2026-10-23">
      <h2>Use of the tools</h2>
      <p>
        {SITE_NAME} provides free developer utilities. You may use them for
        personal and commercial work. You are responsible for the data you enter
        and for checking that results are correct before relying on them.
      </p>
      <h2>No warranty</h2>
      <p>
        The tools and guides are provided &quot;as is&quot;, without warranty of
        any kind, express or implied, including fitness for a particular purpose
        and accuracy. In particular, the JWT decoder does not verify signatures
        and must not be used to decide whether a token is trustworthy.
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
