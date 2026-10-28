import { ImageResponse } from "next/og";
import { OG_IMAGE } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

// Shared link-preview image, rendered to out/og.png at build time.
export const dynamic = "force-static";

const TOOLS = [
  "JSON",
  "JSON Diff",
  "JSON to Dart",
  "JWT",
  "Regex",
  "URL",
  "Base64",
  "Timestamps",
];

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#0f1115",
        color: "#e7e9ee",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <svg width="96" height="96" viewBox="0 0 32 32">
          <rect width="32" height="32" rx="7" fill="#2357d9" />
          <path
            d="M11 10l-5 6 5 6M21 10l5 6-5 6M18 8l-4 16"
            fill="none"
            stroke="#fff"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div style={{ fontSize: 64 }}>{SITE_NAME}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 60, lineHeight: 1.15 }}>
          Free developer tools that run in your browser
        </div>
        <div style={{ fontSize: 32, color: "#9aa1ad" }}>
          No sign-up. Your input never leaves your device.
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {TOOLS.map((t) => (
          <div
            key={t}
            style={{
              fontSize: 24,
              padding: "6px 16px",
              borderRadius: 999,
              border: "2px solid #2a2f3a",
              color: "#7ea2ff",
            }}
          >
            {t}
          </div>
        ))}
      </div>
    </div>,
    { width: OG_IMAGE.width, height: OG_IMAGE.height },
  );
}
