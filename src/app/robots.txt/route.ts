import { buildRobotsTxt } from "@/lib/crawlerFiles";
import { absoluteUrl } from "@/lib/site";

// A route handler instead of robots.ts, because the metadata API cannot emit
// the Content-Signal line.
export const dynamic = "force-static";

export function GET() {
  return new Response(buildRobotsTxt(absoluteUrl("/sitemap.xml")), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
