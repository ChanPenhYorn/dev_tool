"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { ensureGa, track } from "@/lib/ga";

const ToolSlugContext = createContext<string | null>(null);

/** The slug of the tool page this component renders in, or null. */
export function useToolSlug(): string | null {
  return useContext(ToolSlugContext);
}

/** Per-page-view flags, so each event fires at most once per tool visit. */
const sent = new Map<string, Set<string>>();

/** Fires an event once per tool page view. Exported for CopyButton. */
export function trackOnce(key: string, slug: string, send: () => void): void {
  const done = sent.get(slug) ?? new Set<string>();
  if (done.has(key)) return;
  done.add(key);
  sent.set(slug, done);
  send();
}

/**
 * Wraps a tool UI. Sends tool_open on mount, tool_used on the first edit or
 * option change, and tool_error the first time the tool shows an error
 * alert. Only the slug is sent: the listeners read event types and ARIA
 * roles, never input values or alert text. Does nothing unless GA4 runs.
 */
export function ToolTracker({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    sent.delete(slug);
    if (!root || !ensureGa()) return;
    track("tool_open", { tool_slug: slug });

    const onUse = () =>
      trackOnce("used", slug, () => track("tool_used", { tool_slug: slug }));
    root.addEventListener("input", onUse);
    root.addEventListener("change", onUse);

    const checkError = () => {
      if (root.querySelector('[role="alert"]')) {
        trackOnce("error", slug, () =>
          track("tool_error", { tool_slug: slug, success: false }),
        );
      }
    };
    const observer = new MutationObserver(checkError);
    observer.observe(root, { childList: true, subtree: true });

    return () => {
      root.removeEventListener("input", onUse);
      root.removeEventListener("change", onUse);
      observer.disconnect();
    };
  }, [slug]);

  return (
    <ToolSlugContext.Provider value={slug}>
      <div ref={ref}>{children}</div>
    </ToolSlugContext.Provider>
  );
}
