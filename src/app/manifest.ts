import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

// Required for `output: "export"`: the manifest is emitted at build time.
export const dynamic = "force-static";

/**
 * Web app manifest. Without it, "Install app" and "Add to Home Screen" use a
 * generic shortcut with no proper icon, and the 192/512 PNGs in public/ are
 * never referenced by the page. The maskable icon has a full-bleed background
 * so Android can crop it to any shape without cutting the glyph.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} – ${SITE_TAGLINE}`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2357d9",
    lang: "en",
    dir: "ltr",
    categories: ["developer", "utilities", "productivity"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
