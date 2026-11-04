/**
 * Passes tool input from one tool to another during in-app navigation, for
 * example "JSON formatter → Generate Dart model". The text is held only in
 * this module's memory: it is never written to local storage, session
 * storage, the URL or the network, and it is gone after a reload. The target
 * reads it once, so going back and forth does not reload stale input.
 */
/** Each target is also the tool's slug, so it doubles as its route. */
export type HandoffTarget =
  "json-to-dart" | "json-diff" | "json-to-json-schema";

const pending = new Map<HandoffTarget, string>();

/** Queue text for the target tool's next mount. Replaces earlier text. */
export function setHandoff(target: HandoffTarget, text: string): void {
  pending.set(target, text);
}

/** Return the queued text for the target once, then forget it. */
export function takeHandoff(target: HandoffTarget): string | null {
  const text = pending.get(target);
  pending.delete(target);
  return text ?? null;
}
