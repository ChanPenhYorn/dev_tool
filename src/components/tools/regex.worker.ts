// Runs patterns off the main thread so a slow one can be stopped by
// terminating the worker. Input is only held for the duration of a run.
import { runRegex, type RegexInput } from "@/lib/tools/regex";

self.onmessage = (e: MessageEvent<{ id: number; input: RegexInput }>) => {
  self.postMessage({ id: e.data.id, result: runRegex(e.data.input) });
};
