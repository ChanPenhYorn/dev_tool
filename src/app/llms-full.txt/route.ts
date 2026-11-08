import { buildLlmsFullTxt } from "@/lib/crawlerFiles";
import {
  absoluteUrl,
  GUIDES,
  SITE_DESCRIPTION,
  SITE_NAME,
  TOOLS,
} from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const body = buildLlmsFullTxt({
    siteName: SITE_NAME,
    description: SITE_DESCRIPTION,
    absoluteUrl,
    tools: TOOLS,
    guides: GUIDES,
  });
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
