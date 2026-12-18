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
      "pretty print",
      "minify json",
      "minify",
      "json repair",
      "fix json",
      "fix invalid json",
      "json parser",
      "json syntax error",
      "unexpected token in json",
      "api response formatter",
      "format api response",
      "format json in browser without uploading",
      "format large json file",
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
      "json comparison",
      "compare two json files",
      "compare two json",
      "json diff tool",
      "semantic json diff",
      "json compare ignore order",
      "json diff ignore array order",
      "compare json ignore array order",
      "compare api responses",
      "diff json in javascript",
      "deep compare objects",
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
      "json to dart model",
      "dart model generator",
      "json to dart freezed",
      "freezed json generator",
      "json_serializable",
      "null safety",
      "dart class from json",
      "generate dart class from json",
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
      "infer json schema",
      "json schema from example",
      "validate json schema",
    ],
  },
  {
    slug: "flutter-color",
    name: "Flutter Color Converter",
    title: "Hex to Flutter Color Converter – Color(0xFF…)",
    description:
      "Convert hex, rgb(), hsl() and CSS names to Flutter Color(0xAARRGGBB), fromARGB and withValues, or Flutter colours back to CSS. Runs in your browser.",
    summary: "Convert hex and CSS colours to Flutter Color code and back.",
    category: "Flutter",
    added: "2026-10-30",
    keywords: [
      "hex to flutter color",
      "flutter color from hex",
      "flutter color code",
      "flutter color opacity",
      "withValues alpha",
      "withOpacity",
      "css to flutter color",
      "rgb to flutter color",
      "hsl to flutter color",
      "flutter color from css",
    ],
  },
  {
    slug: "svg-to-flutter",
    name: "SVG to Flutter CustomPainter",
    title: "SVG to Flutter CustomPainter – Path Converter",
    description:
      "Convert SVG icons or path data to a Flutter CustomPainter with Path code, colours and transforms. Checked against Chrome's rendering, in your browser.",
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
      "flutter_svg alternative",
      "svg icon to flutter",
      "custompainter generator",
    ],
  },
  {
    slug: "flutter-box-shadow",
    name: "Flutter BoxShadow Generator",
    title: "Flutter BoxShadow Generator – CSS Shadow Import",
    description:
      "Design Flutter BoxShadows with a live preview, use Material elevation presets, or convert CSS box-shadow with the correct blurRadius. Runs in your browser.",
    summary: "Design BoxShadows or convert CSS box-shadow to Flutter.",
    category: "Flutter",
    added: "2026-10-30",
    keywords: [
      "flutter box shadow generator",
      "flutter shadow generator",
      "css box shadow to flutter",
      "css box-shadow to flutter",
      "boxshadow blurradius",
      "kElevationToShadow",
      "flutter drop shadow",
      "flutter elevation shadow",
      "box shadow converter",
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
      "jwt token decoder",
      "jwt decode without secret",
      "is it safe to paste jwt",
      "jwt exp claim",
      "jwt expiration time",
      "jwt expired error",
      "jwt claims",
    ],
  },
  {
    slug: "regex-tester",
    name: "Regex Tester",
    title: "Regex Tester & Checker – Test Regex Online",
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
      "regex checker",
      "regex flags",
      "test regular expression",
      "javascript regex flags",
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
      "url encoder",
      "url decoder",
      "percent encoding",
      "urlencode online",
      "query string parser",
      "encodeuricomponent vs encodeuri",
      "url encode space",
      "decode query string parameters",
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
      "base64 encoder",
      "base64 decoder",
      "base64 string to bytes",
      "encode base64",
      "b64",
      "base64 file to text",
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
      "unix timestamp",
      "posix timestamp",
      "posix time",
      "epoch converter",
      "epoch to date",
      "timestamp to date",
      "epoch time",
      "current unix timestamp",
      "milliseconds to date",
      "unix time milliseconds",
      "convert timestamp to utc",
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
  /**
   * The <title> when the display title is too long to show in full. The
   * heading keeps the complete error message, because that is the exact
   * string a reader searches for, but a truncated <title> would cut the
   * error message itself.
   */
  metaTitle?: string;
  /**
   * Whether the <title> is used without the site-name suffix. A page whose
   * title is an exact error message keeps the whole message, because that is
   * the string a reader searched for.
   */
  absoluteTitle?: boolean;
  description: string;
  /** ISO date the guide was first published. */
  published: string;
  /** ISO date the guide was last reviewed. */
  updated: string;
  relatedTools: string[];
  /**
   * Extra search terms for this guide: the phrasings people search for that
   * the title and description do not contain. These drive the guide search
   * and nothing else.
   */
  keywords: string[];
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
    keywords: [
      "how to debug api response",
      "debug api responses",
      "api debugging workflow",
      "debug api call",
      "api response debugging",
      "troubleshoot api errors",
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
    keywords: [
      "compare two json files",
      "compare json files",
      "json file comparison",
      "diff two json files",
      "compare json online",
    ],
  },
  {
    slug: "compare-api-responses-staging-production",
    title: "Compare Staging and Production API Responses",
    description:
      "A repeatable response diff: strip volatile fields with jq, compare JSON by path, and separate real API changes from timestamps and array order.",
    published: "2026-11-04",
    updated: "2026-11-09",
    relatedTools: ["json-diff", "json-formatter", "jwt-decoder"],
    keywords: [
      "compare api responses staging production",
      "compare staging and production",
      "diff api responses between environments",
      "api response diff",
      "staging vs production api",
    ],
  },
  {
    slug: "deep-compare-objects-javascript",
    title: "Deep Compare Objects in JavaScript by Path",
    description:
      "Why === and JSON.stringify fail, when to use isDeepStrictEqual, assert or lodash isEqual, and a tested 30-line function that lists differences by path.",
    published: "2026-11-05",
    updated: "2026-11-08",
    relatedTools: ["json-diff", "json-formatter"],
    keywords: [
      "deep compare objects javascript",
      "diff json in javascript",
      "compare objects javascript",
      "json diff javascript",
      "isdeepequal",
    ],
  },
  {
    slug: "javascript-regex-flags",
    title: "JavaScript Regex Flags: g, i, m, s, u, v, y, d",
    description:
      "What each JavaScript regex flag changes, with tested examples: g with lastIndex and matchAll, m vs s, u and v for Unicode, sticky y, and d for indices.",
    published: "2026-11-05",
    updated: "2026-11-08",
    relatedTools: ["regex-tester"],
    keywords: [
      "javascript regex flags",
      "regex flags",
      "regex global multiline",
      "regex flag g i m s u v y d",
      "regex lastindex",
    ],
  },
  {
    slug: "url-encoding-explained",
    title: "URL Encoding: How to Encode Query Parameters",
    description:
      "Which function to use for URL encoding: encodeURIComponent vs encodeURI, %20 vs +, which characters get encoded, and how to avoid double encoding.",
    published: "2026-10-23",
    updated: "2026-12-15",
    relatedTools: ["url-encoder"],
    keywords: [
      "percent encoding",
      "encodeuricomponent vs encodeuri",
      "url encode space",
      "url encoding",
      "encode url parameter",
    ],
  },
  {
    slug: "base64-vs-base64url",
    title: "Base64 vs Base64URL: What Changes and Why",
    description:
      "Base64 and Base64URL use different alphabets. See why JWT and URL-safe data use - and _, when padding is optional, and how to decode both.",
    published: "2026-11-04",
    updated: "2026-11-04",
    relatedTools: ["base64-encoder", "jwt-decoder", "url-encoder"],
    keywords: [
      "base64 vs base64url",
      "base64url padding",
      "base64url alphabet",
      "url safe base64",
    ],
  },
  {
    slug: "jwt-decoding-vs-verification",
    title: "JWT Decoding vs. Signature Verification",
    description:
      "Why anyone can read a JWT, what decoding does and does not prove, and how servers should actually verify tokens.",
    published: "2026-10-23",
    updated: "2026-10-23",
    relatedTools: ["jwt-decoder", "timestamp-converter"],
    keywords: [
      "jwt decode vs verify",
      "jwt decoding vs verification",
      "verify jwt signature",
      "is decoding a jwt safe",
      "jwt signature verification",
      "is it safe to paste jwt",
      "safe to paste token online",
    ],
  },
  {
    slug: "jwt-expiration-exp-iat-nbf",
    title: "JWT Expiration Time: How to Check exp, iat and nbf",
    description:
      "How to get a JWT's expiration time and check if it is expired, why there is no default expiry, what exp, iat and nbf mean, and how to handle errors.",
    published: "2026-11-04",
    updated: "2026-12-15",
    relatedTools: ["jwt-decoder", "timestamp-converter"],
    keywords: [
      "how to get jwt token expiration time",
      "jwt default expiration time",
      "check jwt token expiration",
      "jwt exp claim",
      "tokenexpirederror",
    ],
  },
  {
    slug: "debug-401-unauthorized-jwt",
    title: "401 Unauthorized with a JWT? A Debugging Checklist",
    description:
      "Find why an API returns 401 for a JWT: missing Bearer prefix, quoted tokens, wrong secret or algorithm, aud and iss mismatches, expiry and CORS preflight.",
    published: "2026-11-05",
    updated: "2026-11-05",
    relatedTools: ["jwt-decoder", "timestamp-converter"],
    keywords: [
      "401 unauthorized jwt",
      "jwt token expired error",
      "debug 401",
      "403 vs 401",
      "jwt authentication error",
    ],
  },
  {
    slug: "format-validate-json",
    title: "How to Format and Validate JSON (jq, Python, Node)",
    description:
      "Pretty-print, minify and sort JSON, see how formatters change numbers, and validate JSON with tested jq, Python and Node.js commands, in code and in CI.",
    published: "2026-10-28",
    updated: "2026-10-28",
    relatedTools: ["json-formatter", "json-diff", "json-to-json-schema"],
    keywords: [
      "format json online",
      "validate json online",
      "pretty print json command",
      "jq format json",
      "validate json in ci",
    ],
  },
  {
    slug: "common-json-errors",
    title: "JSON.parse Errors: Unexpected Character and Fixes",
    description:
      "Fix JSON.parse unexpected character errors: trailing commas, single quotes, comments and undefined, with the exact Chrome, Safari and Python messages.",
    published: "2026-10-23",
    updated: "2026-12-15",
    relatedTools: ["json-formatter", "json-diff"],
    keywords: [
      "json parse unexpected character",
      "json trailing comma error",
      "json single quotes invalid",
      "unexpected end of json input",
      "json syntax error fix",
    ],
  },
  {
    slug: "how-to-monitor-an-api-endpoint",
    title: "How to Monitor an API Endpoint for Free",
    description:
      "What to check beyond uptime, tested curl, jq and Node.js check scripts, and the free tiers of UptimeRobot, Better Stack, Checkly and Uptime Kuma.",
    published: "2026-10-28",
    updated: "2026-10-28",
    relatedTools: ["json-formatter", "json-diff"],
    keywords: [
      "api monitoring tools",
      "monitor api endpoint",
      "api monitoring free",
      "uptime monitoring api",
      "monitor api for free",
    ],
  },
  {
    slug: "print-dart-map-as-json",
    title: "Flutter Dart Map to JSON with jsonEncode",
    description:
      "Convert a Dart Map to JSON in Flutter with jsonEncode, pretty-print with JsonEncoder, or repair a printed Map and generate a Dart model.",
    published: "2026-11-05",
    updated: "2026-11-09",
    relatedTools: ["json-formatter", "json-to-dart"],
    keywords: [
      "dart map to json",
      "flutter print json pretty",
      "jsonencode error",
      "dart map to json string",
      "print dart map as json",
    ],
  },
  {
    slug: "flutter-json-type-errors",
    title: `Flutter: type 'String' is not a subtype of type 'Map<String, dynamic>'`,
    metaTitle: `Flutter: 'String' is not a subtype of 'Map<String, dynamic>'`,
    absoluteTitle: true,
    description:
      "Why Flutter throws this and the fix: jsonDecode the body before fromJson, or decode twice for double-encoded JSON. Plus List<dynamic> and int errors.",
    published: "2026-10-28",
    updated: "2026-11-09",
    relatedTools: [
      "json-to-dart",
      "json-formatter",
      "json-diff",
      "flutter-color",
    ],
    keywords: [
      "type string is not a subtype of type map string dynamic",
      "flutter formatexception",
      "map string dynamic cast error",
      "flutter json type error",
      "list dynamic cast error",
    ],
  },
  {
    slug: "flutter-datetime-json",
    title: "Parse DateTime from JSON in Flutter and Dart",
    description:
      "Fix FormatException: Invalid date format and time zone bugs reading JSON dates in Flutter: ISO 8601 with and without offsets, Unix seconds vs milliseconds.",
    published: "2026-10-28",
    updated: "2026-10-28",
    relatedTools: ["json-to-dart", "timestamp-converter"],
    keywords: [
      "parse datetime from json flutter",
      "formatexception invalid date format",
      "flutter date from json",
      "dart datetime json",
    ],
  },
  {
    slug: "json-to-dart-null-safety",
    title: "JSON to Dart Models with Null Safety in Flutter",
    description:
      "Turn JSON into null-safe Dart classes with fromJson and toJson: required vs nullable fields, int vs double, nested lists, json_serializable and freezed.",
    published: "2026-11-04",
    updated: "2026-11-04",
    relatedTools: ["json-to-dart", "json-formatter"],
    keywords: [
      "json to dart null safety",
      "dart fromjson tojson",
      "flutter model null safety",
      "required vs nullable dart",
    ],
  },
  {
    slug: "flutter-json-serialization",
    title: "json_serializable vs freezed for Flutter JSON",
    description:
      "Compare json_serializable and freezed for Flutter JSON models: setup, nested classes, custom keys, equality, copyWith and build_runner fixes.",
    published: "2026-11-04",
    updated: "2026-11-08",
    relatedTools: ["json-to-dart", "json-formatter", "json-diff"],
    keywords: [
      "json_serializable vs freezed",
      "build_runner error",
      "freezed vs json_serializable",
      "flutter json model library",
    ],
  },
  {
    slug: "flutter-color-from-hex",
    title: "Flutter Color from Hex: 0xFF, Parsing and Opacity",
    description:
      "Turn #FF5722 into a Flutter Color: why 0xFF comes first, a hex string parser for #RGB and #RRGGBBAA, withValues instead of withOpacity, and Color to hex.",
    published: "2026-11-04",
    updated: "2026-11-04",
    relatedTools: ["flutter-color", "flutter-box-shadow", "json-to-dart"],
    keywords: [
      "flutter color from hex",
      "color 0xffaarrggbb",
      "flutter color opacity withvalues",
      "dart parse hex color",
    ],
  },
  {
    slug: "svg-to-flutter-custompainter-vs-flutter-svg",
    title: "SVG to Flutter: CustomPainter vs flutter_svg",
    description:
      "Choose between generated CustomPainter code and the flutter_svg package, with tested examples for icons, colors and animated paths.",
    published: "2026-11-04",
    updated: "2026-11-04",
    relatedTools: ["svg-to-flutter", "flutter-color", "flutter-box-shadow"],
    keywords: [
      "custompainter vs flutter_svg",
      "flutter_svg package",
      "svg icon in flutter",
      "generate custompainter code",
    ],
  },
  {
    slug: "jsonwebtoken-errors",
    title: "jsonwebtoken Errors: jwt malformed, invalid signature",
    metaTitle: "jsonwebtoken Errors: malformed, invalid signature",
    description:
      "Every jsonwebtoken verify and sign error with its cause: jwt malformed, invalid token, invalid signature, invalid algorithm, jwt expired, plus jose codes.",
    published: "2026-11-11",
    updated: "2026-11-11",
    relatedTools: ["jwt-decoder", "timestamp-converter", "base64-encoder"],
    keywords: [
      "jwt malformed",
      "invalid token",
      "invalid signature",
      "invalid algorithm",
      "jwt expired error",
    ],
  },
  {
    slug: "json-parse-object-object-not-valid-json",
    title: '"[object Object]" is not valid JSON: Fix "Unexpected token o"',
    metaTitle: '"[object Object]" is not valid JSON',
    description:
      'Why JSON.parse throws "[object Object]" is not valid JSON or "Unexpected token o", and the fix for fetch, axios, Express and localStorage.',
    published: "2026-11-11",
    updated: "2026-11-11",
    relatedTools: ["json-formatter"],
    keywords: [
      "json parse unexpected token o",
      "object object is not valid json",
      "json.parse unexpected character at line 2 column 1",
      "axios response data json parse",
    ],
  },
  {
    slug: "css-box-shadow-to-flutter",
    title: "CSS box-shadow to Flutter BoxShadow",
    description:
      "Convert CSS box-shadow to Flutter BoxShadow: the blur formula, layered and inset shadows, why ClipRRect hides a shadow, and Material elevation.",
    published: "2026-11-10",
    updated: "2026-11-10",
    relatedTools: ["flutter-box-shadow", "flutter-color"],
    keywords: [
      "css box-shadow to flutter",
      "boxshadow blurradius formula",
      "flutter box shadow from css",
      "material elevation to boxshadow",
    ],
  },
  {
    slug: "validate-json-schema-ajv",
    title: "Ajv: Validate JSON Schema in JavaScript with npm",
    description:
      "Validate JSON with the Ajv npm package: install, compile a schema, read validate.errors, add ajv-formats, and choose draft 2020-12 or draft-07.",
    published: "2026-11-04",
    updated: "2026-12-15",
    relatedTools: ["json-to-json-schema", "json-formatter"],
    keywords: [
      "ajv npm",
      "ajv validate",
      "ajv format",
      "validate json schema javascript",
      "ajv compile schema",
    ],
  },
  {
    slug: "convert-local-time-to-utc",
    title: "Convert Local Time to UTC Without DST Bugs",
    description:
      "Convert local date-times and zone names to UTC in JavaScript, Python and SQLite: offsets vs time zones, strings without offsets, DST gaps and overlaps.",
    published: "2026-10-28",
    updated: "2026-10-28",
    relatedTools: ["timestamp-converter"],
    keywords: [
      "convert local time to utc",
      "local time to utc javascript",
      "local time to utc python",
      "utc offset vs timezone",
    ],
  },
  {
    slug: "unix-timestamps-explained",
    title: "Unix (POSIX) Timestamps: Seconds vs Milliseconds",
    description:
      "What a Unix (POSIX) timestamp is, examples, how to tell seconds from milliseconds, and how to convert timestamps to UTC in JS, Python and SQL.",
    published: "2026-10-23",
    updated: "2026-11-06",
    relatedTools: ["timestamp-converter", "jwt-decoder"],
    keywords: [
      "unix timestamp explained",
      "posix timestamp seconds vs milliseconds",
      "how to tell seconds from milliseconds",
      "epoch time convert",
    ],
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
 * The guides grouped by topic.
 *
 * The homepage and the hub guide each held their own copy of this list, so
 * the three pages could disagree about which guide sits in which topic, and
 * a new guide had to be added to three places to be reachable. The guides
 * index had no grouping at all and listed all 26 guides in one flat run.
 *
 * The groups live here, so there is one list to keep correct.
 */
export const GUIDE_GROUPS: { heading: string; slugs: string[] }[] = [
  {
    heading: "JSON and API responses",
    slugs: [
      "how-to-debug-api-responses",
      "common-json-errors",
      "json-parse-object-object-not-valid-json",
      "format-validate-json",
      "compare-json-files",
      "deep-compare-objects-javascript",
      "compare-api-responses-staging-production",
      "validate-json-schema-ajv",
      "how-to-monitor-an-api-endpoint",
    ],
  },
  {
    heading: "Flutter and Dart",
    slugs: [
      "flutter-json-type-errors",
      "flutter-json-serialization",
      "json-to-dart-null-safety",
      "flutter-datetime-json",
      "print-dart-map-as-json",
      "flutter-color-from-hex",
      "css-box-shadow-to-flutter",
      "svg-to-flutter-custompainter-vs-flutter-svg",
    ],
  },
  {
    heading: "Auth and tokens",
    slugs: [
      "jwt-decoding-vs-verification",
      "jwt-expiration-exp-iat-nbf",
      "debug-401-unauthorized-jwt",
      "jsonwebtoken-errors",
    ],
  },
  {
    heading: "Encoding, time and text",
    slugs: [
      "url-encoding-explained",
      "base64-vs-base64url",
      "unix-timestamps-explained",
      "convert-local-time-to-utc",
      "javascript-regex-flags",
    ],
  },
];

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
  /** The topic the guide is listed under on the guides index. */
  group: string;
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
 * The guide registry as searchable entries. The keywords come from the guide's
 * own search terms, its title and the tools it covers, so a search for
 * "dart" finds the Dart guides even when the word is not in the title.
 */
export const GUIDE_SEARCH_ENTRIES: GuideSearchEntry[] = GUIDES.map((g) => ({
  slug: g.slug,
  name: g.title,
  summary: g.description,
  updated: g.updated,
  // The topic the guide is listed under on the guides index. A guide that
  // is in no group keeps an empty topic and is listed on its own.
  group:
    GUIDE_GROUPS.find((group) => group.slugs.includes(g.slug))?.heading ?? "",
  keywords: [
    ...g.keywords,
    ...g.title.toLowerCase().split(/\s+/),
    // Tool slugs carry the words a reader would search for, so split them:
    // "json-to-dart" must match a search for "dart".
    ...g.relatedTools.flatMap((tool) => tool.split("-")),
  ].filter((word) => word.length > 1 && !SEARCH_STOPWORDS[word]),
}));

export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;

/**
 * The guides that belong with a guide: the ones that cover the same tools.
 * The guides that share the most tools come first, so the closest guide is
 * the first one a reader sees.
 *
 * The pillar is the fallback. Every guide already links back to it in the
 * series line, so it is only listed when the guide has no sibling: the
 * regex guide covers a tool no other guide uses.
 */
export function relatedGuides(slug: string, limit = 4): GuideMeta[] {
  const guide = getGuide(slug);
  const shared = GUIDES.filter(
    (g) => g.slug !== slug && g.slug !== PILLAR_GUIDE,
  )
    .map((g) => {
      const common = g.relatedTools.filter((tool) =>
        guide.relatedTools.includes(tool),
      ).length;
      return { guide: g, common };
    })
    .filter((s) => s.common > 0)
    .sort((a, b) => b.common - a.common)
    .map((s) => s.guide);
  if (shared.length > 0) return shared.slice(0, limit);
  const pillar = getGuide(PILLAR_GUIDE);
  return pillar.slug === slug ? [] : [pillar];
}
