"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadPrefs, savePrefs, type PrefSchema } from "@/lib/prefs";
import { safeLocalStorage } from "./Analytics";

/**
 * Tool settings that persist in this browser (see src/lib/prefs.ts). Renders
 * the defaults first so prerendered markup matches, then applies the stored
 * values after mount. Only call `update` with option values, never input.
 */
export function usePrefs<T extends Record<string, unknown>>(
  tool: string,
  defaults: T,
  schema: PrefSchema<T>,
): [T, (patch: Partial<T>) => void] {
  const [prefs, setPrefs] = useState(defaults);
  // The caller's defaults and schema are module constants; keep the first.
  const init = useRef({ defaults, schema });

  useEffect(() => {
    const { defaults: d, schema: s } = init.current;
    setPrefs(loadPrefs(safeLocalStorage(), tool, d, s));
  }, [tool]);

  const update = useCallback(
    (patch: Partial<T>) => {
      setPrefs((prev) => {
        const next = { ...prev, ...patch };
        savePrefs(safeLocalStorage(), tool, next);
        return next;
      });
    },
    [tool],
  );

  return [prefs, update];
}
