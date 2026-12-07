"use client";

import { useEffect, useRef } from "react";
import { ensureGa, track } from "@/lib/ga";

/**
 * Invisible marker placed after a guide's article. Sends guide_read once per
 * page view when the reader scrolls to the end of the article. Does nothing
 * unless GA4 runs.
 */
export function GuideReadTracker({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !ensureGa() || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        track("guide_read", { guide_slug: slug });
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [slug]);
  return <div ref={ref} aria-hidden className="h-px" />;
}
