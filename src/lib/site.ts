// Site-wide configuration and the tool/guide registries that drive the
// homepage, navigation, sitemap and internal links.

/**
 * Canonical origin. Set NEXT_PUBLIC_SITE_URL at build time once a domain is
 * chosen; the placeholder keeps builds working but must not be deployed.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com"
).replace(/\/$/, "");

export const SITE_NAME = "DevPenh";
export const SITE_TAGLINE =
  "Fast, private developer tools that run in your browser";
export const SITE_DESCRIPTION =
  "Free JSON formatter, JSON diff, JSON to Dart, JWT decoder, URL encoder and Unix timestamp converter. All processing happens locally in your browser.";

/** Optional public contact address. Leave empty until one exists. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

export type ToolCategory = "JSON" | "Encoding" | "Auth" | "Time";

export interface ToolMeta {
  slug: string;
  name: string;
  /** Used as <title>; keep under ~60 characters. */
  title: string;
  /** Used as meta description; keep under ~155 characters. */
  description: string;
  summary: string;
  category: ToolCategory;
  keywords: string[];
}

export const TOOLS: ToolMeta[] = [
  {
    slug: "json-formatter",
    name: "JSON Formatter & Validator",
    title: "JSON Formatter, Validator & Repair – Fix Invalid JSON",
    description:
      "Format, validate and repair JSON in your browser. Exact error locations, plus one-click repair of Flutter/Dart map logs, single quotes and trailing commas.",
    summary:
      "Pretty-print, validate and repair JSON, including Flutter log output.",
    category: "JSON",
    keywords: [
      "json formatter",
      "json validator",
      "json beautifier",
      "pretty print json",
      "minify json",
      "json repair",
      "fix json",
      "flutter",
      "dart map to json",
    ],
  },
  {
    slug: "json-diff",
    name: "JSON Diff",
    title: "JSON Diff – Compare JSON, Ignore Array Order or Keys",
    description:
      "Compare two JSON documents and see every added, removed and changed value by path. Ignore array order, match items by id or skip keys. Runs locally.",
    summary: "Compare two JSON documents and list every difference by path.",
    category: "JSON",
    keywords: [
      "json diff",
      "compare json",
      "json compare",
      "json difference",
      "json compare ignore order",
      "compare json ignore array order",
    ],
  },
  {
    slug: "json-to-dart",
    name: "JSON to Dart",
    title: "JSON to Dart – Null-Safe Flutter Model Generator",
    description:
      "Generate null-safe Dart model classes with fromJson and toJson from a JSON response, as plain Dart or json_serializable. Runs in your browser.",
    summary:
      "Turn a JSON response into null-safe Dart classes for Flutter apps.",
    category: "JSON",
    keywords: [
      "json to dart",
      "json to dart converter",
      "flutter json to model",
      "dart model generator",
      "json_serializable",
      "null safety",
    ],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    title: "JWT Decoder – Inspect Token Header, Payload and Expiry",
    description:
      "Decode a JSON Web Token locally to read its header, claims and expiry. The token never leaves your browser. Decoding is not verification.",
    summary:
      "Read a JWT's header, claims and expiry without sending it anywhere.",
    category: "Auth",
    keywords: [
      "jwt decoder",
      "decode jwt",
      "jwt parser",
      "jwt viewer",
      "json web token",
    ],
  },
  {
    slug: "url-encoder",
    name: "URL Encoder & Decoder",
    title: "URL Encoder & Decoder – Percent-Encode Text and Parse URLs",
    description:
      "Percent-encode or decode text as a URL component, full URI or form value, and break a URL into its parts and query parameters.",
    summary: "Percent-encode or decode text and inspect URL query parameters.",
    category: "Encoding",
    keywords: [
      "url encode",
      "url decode",
      "percent encoding",
      "urlencode online",
      "query string parser",
    ],
  },
  {
    slug: "timestamp-converter",
    name: "Unix Timestamp Converter",
    title: "Unix Timestamp Converter – Epoch to Date and Back",
    description:
      "Convert Unix timestamps in seconds, milliseconds, microseconds or nanoseconds to UTC and local time, and convert dates back to epoch time.",
    summary:
      "Convert epoch seconds or milliseconds to UTC/local dates and back.",
    category: "Time",
    keywords: [
      "unix timestamp converter",
      "epoch converter",
      "timestamp to date",
      "epoch time",
    ],
  },
];

export function getTool(slug: string): ToolMeta {
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}

export interface GuideMeta {
  slug: string;
  title: string;
  description: string;
  /** ISO date the guide was first published. */
  published: string;
  /** ISO date the guide was last reviewed. */
  updated: string;
  relatedTools: string[];
}

export const GUIDES: GuideMeta[] = [
  {
    slug: "how-to-debug-api-responses",
    title: "How to Debug API Responses: A Practical Workflow",
    description:
      "A step-by-step workflow for failing API calls: status codes, headers, HTML-instead-of-JSON errors, response diffs, JWTs, timestamps and URL encoding.",
    published: "2026-10-23",
    updated: "2026-10-23",
    relatedTools: [
      "json-formatter",
      "json-diff",
      "jwt-decoder",
      "timestamp-converter",
      "url-encoder",
    ],
  },
  {
    slug: "compare-json-files",
    title: "How to Compare Two JSON Files (and What Counts as a Difference)",
    description:
      "Why text diffs mislead for JSON, how key order, array order, null and type changes should be treated, and how to compare JSON with jq, Node.js and Python.",
    published: "2026-10-23",
    updated: "2026-10-23",
    relatedTools: ["json-diff", "json-formatter"],
  },
  {
    slug: "url-encoding-explained",
    title: "URL Encoding Explained with Practical Examples",
    description:
      "How percent-encoding works, encodeURIComponent vs encodeURI, plus signs vs %20, double encoding and decoding errors, with tested JavaScript, Python and curl examples.",
    published: "2026-10-23",
    updated: "2026-10-23",
    relatedTools: ["url-encoder"],
  },
  {
    slug: "jwt-decoding-vs-verification",
    title: "JWT Decoding vs. Signature Verification",
    description:
      "Why anyone can read a JWT, what decoding does and does not prove, and how servers should actually verify tokens.",
    published: "2026-10-23",
    updated: "2026-10-23",
    relatedTools: ["jwt-decoder", "timestamp-converter"],
  },
  {
    slug: "format-validate-json",
    title: "How to Format and Validate JSON (Browser, jq, Python, Node.js)",
    description:
      "Formatting vs validation, indentation and minifying, sorting keys, how formatters can change numbers, and tested commands to validate JSON in the terminal, code and CI.",
    published: "2026-10-28",
    updated: "2026-10-28",
    relatedTools: ["json-formatter", "json-diff"],
  },
  {
    slug: "common-json-errors",
    title: "Common JSON Syntax Errors and How to Fix Them",
    description:
      "Trailing commas, single quotes, unquoted keys, raw line breaks and other mistakes that make JSON.parse fail, with fixes.",
    published: "2026-10-23",
    updated: "2026-10-23",
    relatedTools: ["json-formatter", "json-diff"],
  },
  {
    slug: "flutter-json-errors",
    title: `Flutter JSON Errors: "is not a subtype" and FormatException`,
    description:
      "Fix Dart and Flutter JSON errors: List<dynamic> is not a subtype of Map<String, dynamic>, int is not a subtype of double, Null is not a subtype of String, and FormatException.",
    published: "2026-10-28",
    updated: "2026-10-28",
    relatedTools: ["json-to-dart", "json-formatter"],
  },
  {
    slug: "unix-timestamps-explained",
    title: "Unix Timestamps Explained: Seconds, Milliseconds and Time Zones",
    description:
      "What epoch time is, how to tell seconds from milliseconds, and how to convert timestamps to UTC correctly in common languages.",
    published: "2026-10-23",
    updated: "2026-10-23",
    relatedTools: ["timestamp-converter", "jwt-decoder"],
  },
];

/** The hub article every other guide links back to. */
export const PILLAR_GUIDE = "how-to-debug-api-responses";

export function getGuide(slug: string): GuideMeta {
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) throw new Error(`Unknown guide: ${slug}`);
  return guide;
}

export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;
