// Text served to crawlers: robots.txt, llms.txt and llms-full.txt. Pure
// functions so the route handlers stay one line and the output is unit-tested.
import type { GuideMeta, ToolMeta } from "./site";

/**
 * AI crawlers and answer engines that get an explicit allow group. The
 * wildcard group already allows everything, but naming the agents makes the
 * intent readable and keeps the site eligible for AI answers if a future
 * wildcard rule ever changes.
 */
export const AI_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

/**
 * robots.txt. Content-Signal (https://contentsignals.org/) states how the
 * content may be used: appearing in search results and being quoted in AI
 * answers is allowed. Training is left unstated, which expresses no
 * preference either way.
 */
export function buildRobotsTxt(sitemapUrl: string): string {
  const group = (agent: string) => [
    `User-Agent: ${agent}`,
    "Content-Signal: search=yes,ai-input=yes",
    "Allow: /",
    "",
  ];
  return [
    ...group("*"),
    ...AI_AGENTS.flatMap(group),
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
    "## Catalog",
    "",
    "### Tools",
    "",
    ...tools.map((t) => line(t.name, `/tools/${t.slug}/`, t.description)),
    "",
    "### Guides",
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

/**
 * llms-full.txt: the same catalog with longer, self-contained descriptions so
 * a model can answer questions about a tool without fetching the page. It is
 * generated from the same registries as llms.txt and the sitemap.
 */
export function buildLlmsFullTxt(options: {
  siteName: string;
  description: string;
  absoluteUrl: (path: string) => string;
  tools: ToolMeta[];
  guides: GuideMeta[];
}): string {
  const { siteName, description, absoluteUrl, tools, guides } = options;
  return [
    `# ${siteName}`,
    "",
    `> ${description}`,
    "",
    `${siteName} is a free collection of developer tools at ${absoluteUrl("/")}. Every tool runs entirely in the browser: input is never uploaded, logged or stored. No account is required.`,
    "",
    "## Tools",
    "",
    ...tools.flatMap((t) => [
      `### ${t.name}`,
      "",
      `URL: ${absoluteUrl(`/tools/${t.slug}/`)}`,
      "",
      `Category: ${t.category}`,
      "",
      `${t.description} ${t.summary}`,
      "",
    ]),
    "## Guides",
    "",
    ...guides.flatMap((g) => [
      `### ${g.title}`,
      "",
      `URL: ${absoluteUrl(`/guides/${g.slug}/`)}`,
      "",
      `Last reviewed: ${g.updated}`,
      "",
      g.description,
      "",
    ]),
    "## About",
    "",
    `URL: ${absoluteUrl("/about/")}`,
    "",
    `Who runs ${siteName} and how the tools are built.`,
    "",
    "## Privacy",
    "",
    `URL: ${absoluteUrl("/privacy/")}`,
    "",
    "What the site collects and what it never collects.",
    "",
  ].join("\n");
}
