"use client";

import { useEffect, useState } from "react";

/**
 * Current time, refreshed every `intervalMs`. Returns null during static
 * prerendering and the first client render so markup matches on hydration.
 */
export function useNow(intervalMs = 1000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync to the clock once mounted
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Local date-time with the zone name, e.g. "Jan 1, 2026, 7:00:00 AM GMT+7". */
export function formatLocal(date: Date): string {
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    timeZoneName: "short",
  });
}

export function localZoneName(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "local time";
}
