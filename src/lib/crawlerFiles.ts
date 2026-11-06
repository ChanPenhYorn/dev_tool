// Text served to crawlers: robots.txt and llms.txt. Pure functions so the
// route handlers stay one line and the output is unit-tested.
import type { GuideMeta, ToolMeta } from "./site";

/**
 * robots.txt. Content-Signal (https://contentsignals.org/) states how the
 * content may be used: appearing in search results and being quoted in AI
 * answers is allowed. Training is left unstated, which expresses no
 * preference either way.
 */
export function buildRobotsTxt(sitemapUrl: string): string {
  return [
    "User-Agent: *",
    "Content-Signal: search=yes,ai-input=yes",
    "Allow: /",
    "",
    `Sitemap: ${sitemapUrl}`,
    "",
  ].join("\n");
}

/**
 * llms.txt (https://llmstxt.org/): a short Markdown index of the site for
 * language models. It is a community proposal, not a standard that search
 * engines are known to read.
 */
export function buildLlmsTxt(options: {
  siteName: string;
  description: string;
  absoluteUrl: (path: string) => string;
  tools: ToolMeta[];
  guides: GuideMeta[];
}): string {
  const { siteName, description, absoluteUrl, tools, guides } = options;
  const line = (title: string, path: string, text: string) =>
    `- [${title}](${absoluteUrl(path)}): ${text}`;
  return [
    `# ${siteName}`,
    "",
    `> ${description}`,
    "",
    "Every tool runs entirely in the browser: input is never uploaded, logged or stored. Guides contain code that was run on the runtime they name before publishing.",
    "",
    "## Tools",
    "",
    ...tools.map((t) => line(t.name, `/tools/${t.slug}/`, t.description)),
    "",
    "## Guides",
    "",
    ...guides.map((g) => line(g.title, `/guides/${g.slug}/`, g.description)),
    "",
    "## Optional",
    "",
    line(
      "About",
      "/about/",
      `Who runs ${siteName} and how the tools are built.`,
    ),
    line(
      "Privacy",
      "/privacy/",
      "What the site collects and what it never collects.",
    ),
    "",
  ].join("\n");
}
