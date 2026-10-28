"use client";

import { useEffect, useState } from "react";
import { isOwnerBrowser, OWNER_KEY } from "@/lib/owner";
import { safeLocalStorage } from "./Analytics";
import { Button } from "./ui";

/** Switches the owner exclusion on or off for this browser. */
export function OwnerToggle() {
  // null until mounted: storage is readable only in the browser.
  const [excluded, setExcluded] = useState<boolean | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is known only in the browser
    setExcluded(isOwnerBrowser(safeLocalStorage()));
  }, []);

  if (excluded === null) return null;

  const toggle = () => {
    const storage = safeLocalStorage();
    try {
      if (excluded) storage?.removeItem(OWNER_KEY);
      else storage?.setItem(OWNER_KEY, "1");
    } catch {
      return;
    }
    setExcluded(isOwnerBrowser(storage));
  };

  return (
    <div className="mt-6 rounded-lg border border-border bg-bg-subtle p-4">
      <p className="font-medium">
        {excluded
          ? "This browser is excluded: no ads, no analytics."
          : "This browser is counted like any visitor."}
      </p>
      <div className="mt-3">
        <Button onClick={toggle}>
          {excluded ? "Count this browser again" : "Exclude this browser"}
        </Button>
      </div>
    </div>
  );
}
