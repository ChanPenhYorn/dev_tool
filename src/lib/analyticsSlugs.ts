import type { ToolCategory } from "./site";

/**
 * Slugs analytics events may carry. A copy of the TOOLS and GUIDES slugs in
 * site.ts, kept separate so client bundles don't include the full registries
 * (about 6 KB gzipped per page). analytics.test.ts fails when this list and
 * site.ts drift apart.
 */
export const ANALYTICS_TOOL_CATEGORIES: Record<string, ToolCategory> = {
  "json-formatter": "JSON",
  "json-diff": "JSON",
  "json-to-dart": "JSON",
  "json-to-json-schema": "JSON",
  "flutter-color": "Flutter",
  "svg-to-flutter": "Flutter",
  "flutter-box-shadow": "Flutter",
  "jwt-decoder": "Auth",
  "regex-tester": "Text",
  "url-encoder": "Encoding",
  "base64-encoder": "Encoding",
  "timestamp-converter": "Time",
};

export const ANALYTICS_GUIDE_SLUGS: readonly string[] = [
  "how-to-debug-api-responses",
  "compare-json-files",
  "compare-api-responses-staging-production",
  "deep-compare-objects-javascript",
  "javascript-regex-flags",
  "url-encoding-explained",
  "base64-vs-base64url",
  "jwt-decoding-vs-verification",
  "jwt-expiration-exp-iat-nbf",
  "debug-401-unauthorized-jwt",
  "format-validate-json",
  "common-json-errors",
  "how-to-monitor-an-api-endpoint",
  "print-dart-map-as-json",
  "flutter-json-type-errors",
  "flutter-datetime-json",
  "json-to-dart-null-safety",
  "flutter-json-serialization",
  "flutter-color-from-hex",
  "svg-to-flutter-custompainter-vs-flutter-svg",
  "jsonwebtoken-errors",
  "json-parse-object-object-not-valid-json",
  "css-box-shadow-to-flutter",
  "validate-json-schema-ajv",
  "convert-local-time-to-utc",
  "unix-timestamps-explained",
];
