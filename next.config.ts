import type { NextConfig } from "next";

// Fully static export: every route is prerendered to HTML at build time and
// all tool processing happens in the browser. No server runtime is needed.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    // Pin the root: a stray lockfile in a parent directory confuses detection.
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
