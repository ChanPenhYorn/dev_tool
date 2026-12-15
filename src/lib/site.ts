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
export const SITE_TAGLINE = "Free developer tools that run in your browser";
/** Named on /about/, in guide bylines and as the guides' schema.org author. */
export const AUTHOR_NAME = "Yorn Chanpenh";
/** Public profiles that identify the same author and brand. */
export const PROFILES = [
  "https://dev.to/chanpenh",
  "https://devpenh.hashnode.dev/",
  "https://medium.com/@yornchanpenh666",
  "https://github.com/ChanPenhYorn",
];
export const SITE_DESCRIPTION =
  "Free JSON formatter, JSON diff, JWT decoder, regex tester and more, plus Flutter tools: JSON to Dart, hex to Color, SVG to CustomPainter. All in-browser.";

/** Optional public contact address. Leave empty until one exists. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

/**
 * Optional PayPal support link, for example `https://paypal.me/yourname` or a
 * `https://www.paypal.com/donate?...` button URL. Leave empty until an account
 * exists; `/support/` then explains that contributions are not open yet.
 */
export const PAYPAL_URL = (process.env.NEXT_PUBLIC_PAYPAL_URL ?? "").trim();
export const PAYPAL_ENABLED = PAYPAL_URL.length > 0;

export type ToolCategory =
  "JSON" | "Text" | "Encoding" | "Auth" | "Time" | "Flutter";

export interface ToolMeta {
  slug: string;
  name: string;
  /** Used as <title>; keep under ~60 characters. */
  title: string;
  /** Used as meta description; keep under ~155 characters. */
  description: string;
  summary: string;
  category: ToolCategory;
  /** ISO date the tool was published, used by the homepage. */
  added: string;
  keywords: string[];
}

export const TOOLS: ToolMeta[] = [
  {
    slug: "json-formatter",
    name: "JSON Formatter & Validator",
    title: "JSON Formatter & Validator – Fix Invalid JSON",
    description:
      "Format, validate and repair JSON in your browser. Exact error locations, plus one-click repair of Flutter/Dart map logs, single quotes and trailing commas.",
    summary:
      "Pretty-print, validate and repair JSON, including Flutter log output.",
    category: "JSON",
    added: "2026-10-23",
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
    title: "JSON Diff – Compare JSON, Ignore Array Order",
    description:
      "Compare two JSON documents and see every added, removed and changed value by path. Ignore array order, match items by ID or skip keys. Runs locally.",
    summary: "Compare two JSON documents and list every difference by path.",
    category: "JSON",
    added: "2026-10-23",
    keywords: [
      "json diff",
      "compare json",
      "json compare",
      "json difference",
      "json compare ignore order",
      "json diff ignore array order",
      "compare json ignore array order",
    ],
  },
  {
    slug: "json-to-dart",
    name: "JSON to Dart",
    title: "JSON to Dart – Null-Safe Flutter Model Generator",
    description:
      "Generate null-safe Dart model classes with fromJson and toJson from a JSON response, as plain Dart, json_serializable or freezed. Runs in your browser.",
    summary:
      "Turn a JSON response into null-safe Dart classes for Flutter apps.",
    category: "JSON",
    added: "2026-10-23",
    keywords: [
      "json to dart",
      "json to dart converter",
      "flutter json to model",
      "dart model generator",
      "json_serializable",
      "null safety",
      "json to dart freezed",
      "freezed json generator",
    ],
  },
  {
    slug: "json-to-json-schema",
    name: "JSON to JSON Schema",
    title: "JSON to JSON Schema Generator – Draft 2020-12",
    description:
      "Generate a JSON Schema (draft 2020-12 or draft-07) from sample JSON: types, required keys, nullable fields and merged arrays. Runs in your browser.",
    summary:
      "Infer a JSON Schema with types and required keys from sample JSON.",
    category: "JSON",
    added: "2026-11-04",
    keywords: [
      "json to json schema",
      "json schema generator",
      "json to json schema converter",
      "generate json schema from json",
      "json schema draft 2020-12",
      "json schema draft-07",
    ],
  },
  {
    slug: "flutter-color",
    name: "Flutter Color Converter",
    title: "Hex to Flutter Color Converter – Color(0xFF…) and CSS",
    description:
      "Convert hex, rgb(), hsl() and CSS names to Flutter Color(0xAARRGGBB), fromARGB, fromRGBO and withValues, or Flutter colours back to CSS. Runs in your browser.",
    summary: "Convert hex and CSS colours to Flutter Color code and back.",
    category: "Flutter",
    added: "2026-10-30",
    keywords: [
      "hex to flutter color",
      "flutter color from hex",
      "flutter color code",
      "flutter color opacity",
      "withValues alpha",
      "css to flutter color",
    ],
  },
  {
    slug: "svg-to-flutter",
    name: "SVG to Flutter CustomPainter",
    title: "SVG to Flutter CustomPainter – Path Converter",
    description:
      "Convert SVG icons or path data to a Flutter CustomPainter with Path code, colours, strokes and transforms. Checked against Chrome's rendering. Runs in your browser.",
    summary: "Turn an SVG icon or path into Flutter CustomPainter code.",
    category: "Flutter",
    added: "2026-10-30",
    keywords: [
      "svg to flutter",
      "svg to flutter path",
      "svg to custompainter",
      "svg to flutter code",
      "svg path converter",
      "flutter custom paint",
    ],
  },
  {
    slug: "flutter-box-shadow",
    name: "Flutter BoxShadow Generator",
    title: "Flutter BoxShadow Generator – CSS box-shadow to Flutter",
    description:
      "Design Flutter BoxShadows with a live preview, use Material elevation presets, or convert CSS box-shadow with the correct blurRadius. Runs in your browser.",
    summary: "Design BoxShadows or convert CSS box-shadow to Flutter.",
    category: "Flutter",
    added: "2026-10-30",
    keywords: [
      "flutter box shadow generator",
      "flutter shadow generator",
      "css box shadow to flutter",
      "boxshadow blurradius",
      "kElevationToShadow",
      "flutter drop shadow",
    ],
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    title: "JWT Decoder – Inspect Header, Payload and Expiry",
    description:
      "Decode a JSON Web Token locally to read its header, claims and expiry. The token never leaves your browser. Decoding is not verification.",
    summary:
      "Read a JWT's header, claims and expiry without sending it anywhere.",
    category: "Auth",
    added: "2026-10-23",
    keywords: [
      "jwt decoder",
      "decode jwt",
      "jwt parser",
      "jwt viewer",
      "json web token",
    ],
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    title: "Regex Tester & Checker – Test JavaScript Regex Online",
    description:
      "Free JavaScript regex checker: test regular expressions with live match highlighting, capture groups, flags and a replace preview. Nothing is uploaded.",
    summary:
      "Test a JavaScript regex with highlighted matches, groups and replace.",
    category: "Text",
    added: "2026-10-23",
    keywords: [
      "regex tester",
      "regular expression tester",
      "javascript regex",
      "regex replace",
      "capture groups",
      "regexp",
    ],
  },
  {
    slug: "url-encoder",
    name: "URL Encoder & Decoder",
    title: "URL Encoder & Decoder – Percent-Encode Online",
    description:
      "Percent-encode or decode text as a URL component, full URI or form value, and break a URL into its parts and query parameters.",
    summary: "Percent-encode or decode text and inspect URL query parameters.",
    category: "Encoding",
    added: "2026-10-23",
    keywords: [
      "url encode",
      "url decode",
      "percent encoding",
      "urlencode online",
      "query string parser",
    ],
  },
  {
    slug: "base64-encoder",
    name: "Base64 Encoder & Decoder",
    title: "Base64 Encode & Decode Online – UTF-8 and URL-safe",
    description:
      "Encode text or files to Base64 and decode it back, with UTF-8, URL-safe Base64URL, padding options, hex output for binary data and data URIs.",
    summary: "Encode and decode Base64 or Base64URL text and files.",
    category: "Encoding",
    added: "2026-10-28",
    keywords: [
      "base64 encode",
      "base64 decode",
      "base64url",
      "base64 to text",
      "image to base64",
      "data uri",
    ],
  },
  {
    slug: "timestamp-converter",
    name: "Unix / POSIX Timestamp Converter",
    title: "Unix / POSIX Timestamp Converter – Epoch to Date",
    description:
      "Convert Unix or POSIX timestamps in seconds, milliseconds, microseconds or nanoseconds to UTC and local time, and convert dates back to epoch time.",
    summary:
      "Convert epoch seconds or milliseconds to UTC/local dates and back.",
    category: "Time",
    added: "2026-10-23",
    keywords: [
      "unix timestamp converter",
      "posix timestamp",
      "posix time",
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
    title: "How to Compare Two JSON Files",
    description:
      "Why text diffs mislead for JSON, how key order, array order, null and type changes should be treated, and how to compare JSON with jq, Node.js and Python.",
    published: "2026-10-23",
    updated: "2026-10-28",
    relatedTools: ["json-diff", "json-formatter"],
  },
  {
    slug: "compare-api-responses-staging-production",
    title: "Compare Staging and Production API Responses",
    description:
      "A repeatable response diff: strip volatile fields with jq, compare JSON by path, and separate real API changes from timestamps and array order.",
    published: "2026-11-04",
    updated: "2026-11-09",
    relatedTools: ["json-diff", "json-formatter", "jwt-decoder"],
  },
  {
    slug: "deep-compare-objects-javascript",
    title: "Deep Compare Objects in JavaScript by Path",
    description:
      "Why === and JSON.stringify fail, when to use isDeepStrictEqual, assert or lodash isEqual, and a tested 30-line function that lists JSON differences by path.",
    published: "2026-11-05",
    updated: "2026-11-08",
    relatedTools: ["json-diff", "json-formatter"],
  },
  {
    slug: "javascript-regex-flags",
    title: "JavaScript Regex Flags: g, i, m, s, u, v, y, d",
    description:
      "What each JavaScript regex flag changes, with tested examples: g with lastIndex and matchAll, m vs s, u and v for Unicode, sticky y for tokenizers, and d for indices.",
    published: "2026-11-05",
    updated: "2026-11-08",
    relatedTools: ["regex-tester"],
  },
  {
    slug: "url-encoding-explained",
    title: "URL Encoding: Query Parameters and Special Characters",
    description:
      "What URL encoding is, which characters get encoded (with a table), how to encode query parameters, encodeURIComponent vs encodeURI, + vs %20 and double encoding.",
    published: "2026-10-23",
    updated: "2026-11-11",
    relatedTools: ["url-encoder"],
  },
  {
    slug: "base64-vs-base64url",
    title: "Base64 vs Base64URL: What Changes and Why",
    description:
      "Base64 and Base64URL use different alphabets. See why JWT and URL-safe data use - and _, when padding is optional, and how to decode both.",
    published: "2026-11-04",
    updated: "2026-11-04",
    relatedTools: ["base64-encoder", "jwt-decoder", "url-encoder"],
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
    slug: "jwt-expiration-exp-iat-nbf",
    title: "JWT Expiration Time: Check exp, iat and nbf",
    description:
      "How to get a JWT's expiration time and check if it is expired, why there is no default expiry, what exp, iat and nbf mean, and how to handle TokenExpiredError.",
    published: "2026-11-04",
    updated: "2026-11-16",
    relatedTools: ["jwt-decoder", "timestamp-converter"],
  },
  {
    slug: "debug-401-unauthorized-jwt",
    title: "401 Unauthorized with a JWT? A Debugging Checklist",
    description:
      "Find why an API returns 401 for a JWT: missing Bearer prefix, quoted tokens, wrong secret or algorithm, aud and iss mismatches, expiry and CORS preflight.",
    published: "2026-11-05",
    updated: "2026-11-05",
    relatedTools: ["jwt-decoder", "timestamp-converter"],
  },
  {
    slug: "format-validate-json",
    title: "How to Format and Validate JSON (jq, Python, Node)",
    description:
      "Pretty-print, minify and sort JSON, see how formatters change numbers, and validate JSON with tested jq, Python and Node.js commands, in code and in CI.",
    published: "2026-10-28",
    updated: "2026-10-28",
    relatedTools: ["json-formatter", "json-diff", "json-to-json-schema"],
  },
  {
    slug: "common-json-errors",
    title: "JSON.parse Errors: Unexpected Character and Other Fixes",
    description:
      "Fix JSON.parse errors such as unexpected character at line 1 column 1, trailing commas and single quotes, with the exact Chrome, Safari and Firefox messages.",
    published: "2026-10-23",
    updated: "2026-11-16",
    relatedTools: ["json-formatter", "json-diff"],
  },
  {
    slug: "how-to-monitor-an-api-endpoint",
    title: "How to Monitor an API Endpoint for Free",
    description:
      "What to check beyond uptime, tested curl, jq and Node.js check scripts, and the free tiers of UptimeRobot, Better Stack, Checkly and Uptime Kuma.",
    published: "2026-10-28",
    updated: "2026-10-28",
    relatedTools: ["json-formatter", "json-diff"],
  },
  {
    slug: "print-dart-map-as-json",
    title: "Flutter Dart Map to JSON with jsonEncode",
    description:
      "Convert a Dart Map to JSON in Flutter with jsonEncode, pretty-print with JsonEncoder, or repair a printed Map and generate a Dart model.",
    published: "2026-11-05",
    updated: "2026-11-09",
    relatedTools: ["json-formatter", "json-to-dart"],
  },
  {
    slug: "flutter-json-type-errors",
    title: `Flutter: type 'String' is not a subtype of type 'Map<String, dynamic>'`,
    description:
      "Why Flutter throws this and the fix: jsonDecode the body before fromJson, or decode twice for double-encoded JSON. Plus List<dynamic>, int vs double and Null errors.",
    published: "2026-10-28",
    updated: "2026-11-09",
    relatedTools: [
      "json-to-dart",
      "json-formatter",
      "json-diff",
      "flutter-color",
    ],
  },
  {
    slug: "flutter-datetime-json",
    title: "Parse DateTime from JSON in Flutter and Dart",
    description:
      "Fix FormatException: Invalid date format and time zone bugs when reading JSON dates in Flutter: ISO 8601 with and without offsets, Unix seconds vs milliseconds.",
    published: "2026-10-28",
    updated: "2026-10-28",
    relatedTools: ["json-to-dart", "timestamp-converter"],
  },
  {
    slug: "json-to-dart-null-safety",
    title: "JSON to Dart Models with Null Safety in Flutter",
    description:
      "Turn JSON into null-safe Dart classes with fromJson and toJson: required vs nullable fields, int vs double, nested lists, json_serializable and freezed.",
    published: "2026-11-04",
    updated: "2026-11-04",
    relatedTools: ["json-to-dart", "json-formatter"],
  },
  {
    slug: "flutter-json-serialization",
    title: "json_serializable vs freezed for Flutter JSON",
    description:
      "Compare json_serializable and freezed for Flutter JSON models: setup, nested classes, custom keys, equality, copyWith and build_runner fixes.",
    published: "2026-11-04",
    updated: "2026-11-08",
    relatedTools: ["json-to-dart", "json-formatter", "json-diff"],
  },
  {
    slug: "flutter-color-from-hex",
    title: "Flutter Color from Hex: 0xFF, Parsing and Opacity",
    description:
      "Turn #FF5722 into a Flutter Color: why 0xFF comes first, a hex string parser for #RGB and #RRGGBBAA, withValues instead of withOpacity, and Color to hex.",
    published: "2026-11-04",
    updated: "2026-11-04",
    relatedTools: ["flutter-color", "flutter-box-shadow", "json-to-dart"],
  },
  {
    slug: "svg-to-flutter-custompainter-vs-flutter-svg",
    title: "SVG to Flutter: CustomPainter vs flutter_svg",
    description:
      "Choose between generated CustomPainter code and the flutter_svg package, with tested examples for icons, colors and animated paths.",
    published: "2026-11-04",
    updated: "2026-11-04",
    relatedTools: ["svg-to-flutter", "flutter-color", "flutter-box-shadow"],
  },
  {
    slug: "jsonwebtoken-errors",
    title: "jsonwebtoken Errors: jwt malformed, invalid signature, jwt expired",
    description:
      "Every jsonwebtoken verify and sign error with its real cause: jwt malformed, invalid token, invalid signature, invalid algorithm, jwt expired and more, plus the jose equivalents.",
    published: "2026-11-11",
    updated: "2026-11-11",
    relatedTools: ["jwt-decoder", "timestamp-converter", "base64-encoder"],
  },
  {
    slug: "json-parse-object-object-not-valid-json",
    title: '"[object Object]" is not valid JSON: Fix "Unexpected token o"',
    description:
      'Why JSON.parse throws "[object Object]" is not valid JSON or "Unexpected token o in JSON at position 1", and the fix for fetch, axios, Express and localStorage. Tested in Chrome, Node and Safari\'s engine.',
    published: "2026-11-11",
    updated: "2026-11-11",
    relatedTools: ["json-formatter"],
  },
  {
    slug: "css-box-shadow-to-flutter",
    title: "CSS box-shadow to Flutter BoxShadow",
    description:
      "Convert CSS box-shadow to Flutter BoxShadow: the blur formula, layered and inset shadows, why ClipRRect hides a shadow, and Material elevation. Tested on Flutter 3.47.9.",
    published: "2026-11-10",
    updated: "2026-11-10",
    relatedTools: ["flutter-box-shadow", "flutter-color"],
  },
  {
    slug: "validate-json-schema-ajv",
    title: "Ajv: Validate JSON Schema in JavaScript (npm, Formats, Errors)",
    description:
      "Validate JSON with the Ajv npm package: install, compile a schema, read validate.errors, add ajv-formats, and choose draft 2020-12 or draft-07. Tested on Node.js 24.",
    published: "2026-11-04",
    updated: "2026-11-04",
    relatedTools: ["json-to-json-schema", "json-formatter"],
  },
  {
    slug: "convert-local-time-to-utc",
    title: "Convert Local Time to UTC Without DST Bugs",
    description:
      "Convert local date-times and zone names to UTC in JavaScript, Python and SQLite: offsets vs time zones, strings without offsets, DST gaps and overlaps.",
    published: "2026-10-28",
    updated: "2026-10-28",
    relatedTools: ["timestamp-converter"],
  },
  {
    slug: "unix-timestamps-explained",
    title: "Unix (POSIX) Timestamps: Seconds vs Milliseconds",
    description:
      "What a Unix (POSIX) timestamp is, examples, how to tell seconds from milliseconds, and how to convert timestamps to UTC in JS, Python and SQL.",
    published: "2026-10-23",
    updated: "2026-11-06",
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

/**
 * A guide in the shape the search module expects. Built on the server so the
 * client bundle does not carry the whole registry. `name` is the guide's
 * title and `summary` its description, named as the search module names them.
 */
export interface GuideSearchEntry {
  slug: string;
  name: string;
  summary: string;
  updated: string;
  /** Extra search terms derived from the title and the tools it covers. */
  keywords: string[];
}

/**
 * Words that carry no search intent on their own. They appear in most guide
 * titles, so leaving them in would match nearly every guide.
 */
const SEARCH_STOPWORDS: Record<string, true> = {
  a: true,
  an: true,
  and: true,
  the: true,
  to: true,
  of: true,
  in: true,
  for: true,
  on: true,
  with: true,
  your: true,
  vs: true,
};

/**
 * The guide registry as searchable entries. The keywords come from the guide
 * title and the tools it covers, so a search for "dart" finds the Dart
 * guides even when the word is not in the title.
 */
export const GUIDE_SEARCH_ENTRIES: GuideSearchEntry[] = GUIDES.map((g) => ({
  slug: g.slug,
  name: g.title,
  summary: g.description,
  updated: g.updated,
  keywords: [
    ...g.title.toLowerCase().split(/\s+/),
    // Tool slugs carry the words a reader would search for, so split them:
    // "json-to-dart" must match a search for "dart".
    ...g.relatedTools.flatMap((tool) => tool.split("-")),
  ].filter((word) => word.length > 1 && !SEARCH_STOPWORDS[word]),
}));

export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;
