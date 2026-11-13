"use client";

import { ArrowRight, Undo2, Wand2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { setHandoff, type HandoffTarget } from "@/lib/handoff";
import { isBoolean, oneOf, type PrefSchema } from "@/lib/prefs";
import {
  byteLength,
  findLossyNumbers,
  isTooDeep,
  reformattedNumber,
  TOO_DEEP_MESSAGE,
  formatJson,
  jsonStats,
  LARGE_INPUT_BYTES,
  minifyJson,
  parseJson,
  type Indent,
} from "@/lib/tools/json";
import { repairJson, type RepairMethod } from "@/lib/tools/jsonRepair";
import { Alert, Button, CopyButton, Segmented, TextArea } from "../ui";
import { usePrefs } from "../usePrefs";

const EXAMPLE = `{"id":12345678901234567890,"name":"Ada Lovelace","active":true,"roles":["admin","editor"],"profile":{"city":"Phnom Penh","languages":["en","km"],"lastLogin":null},"score":98.6}`;

// What Flutter's debugPrint/print shows for a Map: no quotes anywhere.
const BROKEN_EXAMPLE = `Body: {userId: 1024, name: Ada Lovelace, email: ada@example.com, roles: [admin, editor], verified: true, lastLogin: null}`;

type Mode = "format" | "minify";

type Prefs = { indent: Indent; sortKeys: boolean; mode: Mode };
const DEFAULT_PREFS: Prefs = { indent: 2, sortKeys: false, mode: "format" };
const PREF_SCHEMA: PrefSchema<Prefs> = {
  indent: oneOf(2, 4, "tab"),
  sortKeys: isBoolean,
  mode: oneOf("format", "minify"),
};

type Repair =
  | {
      state: "done";
      previous: string;
      methods: RepairMethod[];
      notes: string[];
    }
  | { state: "failed"; error: string };

const METHOD_LABEL: Record<RepairMethod, string> = {
  "dart-map": "Dart/Flutter map",
  jsonrepair: "JavaScript/Python syntax",
};

export function JsonFormatterWithExample() {
  const loadFlutterLog = useSearchParams().get("example") === "flutter-map";
  return (
    <JsonFormatter
      key={String(loadFlutterLog)}
      loadFlutterLog={loadFlutterLog}
    />
  );
}

export function JsonFormatter({
  loadFlutterLog = false,
}: {
  loadFlutterLog?: boolean;
}) {
  const [input, setInput] = useState(loadFlutterLog ? BROKEN_EXAMPLE : "");
  const [{ indent, sortKeys, mode }, setPrefs] = usePrefs(
    "json-formatter",
    DEFAULT_PREFS,
    PREF_SCHEMA,
  );
  const setIndent = (v: Indent) => setPrefs({ indent: v });
  const setSortKeys = (v: boolean) => setPrefs({ sortKeys: v });
  const setMode = (v: Mode) => setPrefs({ mode: v });
  const router = useRouter();

  // Sends the original text, not the reformatted output: JSON to Dart reads
  // number types from the raw text (1.0 stays a double) and large integers
  // would otherwise arrive rounded. Held in memory only (src/lib/handoff.ts).
  const sendTo = (target: HandoffTarget) => {
    setHandoff(target, input);
    router.push(`/tools/${target}/`);
  };
  const [repair, setRepair] = useState<Repair | null>(null);

  // Any manual edit or new example makes an earlier repair notice stale.
  const changeInput = (value: string) => {
    setInput(value);
    setRepair(null);
  };

  const runRepair = () => {
    const r = repairJson(input);
    if (!r.ok) {
      setRepair({ state: "failed", error: r.error });
      return;
    }
    setRepair({
      state: "done",
      previous: input,
      methods: r.methods,
      notes: r.notes,
    });
    setInput(r.output);
  };

  const result = useMemo(() => {
    if (input.trim() === "") return null;
    const parsed = parseJson(input);
    if (!parsed.ok)
      return { ok: false as const, error: parsed.error, tooDeep: false };
    try {
      const output =
        mode === "minify"
          ? minifyJson(parsed.value)
          : formatJson(parsed.value, { indent, sortKeys });
      return {
        ok: true as const,
        output,
        stats: jsonStats(parsed.value),
        unsafe: findLossyNumbers(input),
      };
    } catch (err) {
      if (!isTooDeep(err)) throw err;
      return {
        ok: false as const,
        error: { message: TOO_DEEP_MESSAGE },
        tooDeep: true,
      };
    }
  }, [input, indent, sortKeys, mode]);

  const size = useMemo(() => byteLength(input), [input]);
  const output = result?.ok ? result.output : "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Segmented<Mode>
          label="Output"
          value={mode}
          onChange={setMode}
          options={[
            { value: "format", label: "Pretty" },
            { value: "minify", label: "Minified" },
          ]}
        />
        {mode === "format" && (
          <>
            <Segmented<string>
              label="Indent"
              value={String(indent)}
              onChange={(v) =>
                setIndent(v === "tab" ? "tab" : (Number(v) as 2 | 4))
              }
              options={[
                { value: "2", label: "2 spaces" },
                { value: "4", label: "4 spaces" },
                { value: "tab", label: "Tab" },
              ]}
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={sortKeys}
                onChange={(e) => setSortKeys(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Sort keys A–Z
            </label>
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea
          id="json-input"
          label="JSON input"
          value={input}
          onChange={changeInput}
          placeholder='Paste JSON here, e.g. {"hello": "world"}'
          invalid={result?.ok === false}
          describedBy="json-status"
          actions={
            <>
              <Button variant="ghost" onClick={() => changeInput(EXAMPLE)}>
                Example
              </Button>
              <Button
                variant="ghost"
                onClick={() => changeInput(BROKEN_EXAMPLE)}
                title="Load a Flutter log line that is not valid JSON"
              >
                Broken example
              </Button>
              <Button
                variant="ghost"
                onClick={() => changeInput("")}
                disabled={input === ""}
              >
                Clear
              </Button>
              {result?.ok === false && (
                <Button variant="secondary" onClick={runRepair}>
                  <Wand2 className="h-4 w-4" aria-hidden />
                  Try to repair
                </Button>
              )}
              {result?.ok && (
                <a
                  href="#json-result"
                  className="self-center rounded px-3 py-2 text-sm font-medium text-accent underline lg:hidden"
                >
                  Jump to result
                </a>
              )}
            </>
          }
        />
        <div id="json-result" tabIndex={-1} className="min-w-0 scroll-mt-24">
          <TextArea
            id="json-output"
            label="Result"
            value={output}
            readOnly
            placeholder="Formatted JSON appears here."
            actions={<CopyButton text={output} />}
          />
        </div>
      </div>

      <div id="json-status" className="space-y-2" aria-live="polite">
        {result === null && (
          <p className="text-sm text-fg-muted">
            Paste JSON or load the example to get started.
          </p>
        )}
        {result?.ok === false && result.tooDeep && (
          <Alert tone="error">{result.error.message}</Alert>
        )}
        {result?.ok === false && !result.tooDeep && (
          <Alert tone="error">
            <strong>Invalid JSON</strong>
            {result.error.line !== undefined && (
              <>
                {" "}
                at line {result.error.line}, column {result.error.column}
              </>
            )}
            : {result.error.message}
            <p className="mt-2 text-fg-muted">
              Repair handles Dart/Flutter map output, single quotes, unquoted
              keys, trailing commas and comments. It runs on your device.
            </p>
          </Alert>
        )}
        {repair?.state === "failed" && (
          <Alert tone="warning">{repair.error}</Alert>
        )}
        {repair?.state === "done" && (
          <Alert tone="info">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p>
                <strong>Repaired</strong> (
                {repair.methods.map((m) => METHOD_LABEL[m]).join(" + ")}).
                Review the result before relying on it:
              </p>
              <Button
                variant="ghost"
                onClick={() => changeInput(repair.previous)}
              >
                <Undo2 className="h-4 w-4" aria-hidden />
                Undo
              </Button>
            </div>
            <ul className="mt-1 list-disc pl-5 text-fg-muted">
              {repair.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </Alert>
        )}
        {result?.ok && (
          <Alert tone="success">
            Valid JSON · {plural(result.stats.objects, "object")} ·{" "}
            {plural(result.stats.arrays, "array")} ·{" "}
            {plural(result.stats.keys, "key")} · depth {result.stats.maxDepth} ·{" "}
            {formatBytes(size)}
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => sendTo("json-to-dart")}
              >
                Generate Dart model
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button
                variant="secondary"
                onClick={() => sendTo("json-to-json-schema")}
              >
                Generate JSON Schema
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button variant="secondary" onClick={() => sendTo("json-diff")}>
                Compare with another JSON
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </div>
          </Alert>
        )}
        {result?.ok && result.unsafe.length > 0 && (
          <Alert tone="warning">
            Numbers such as{" "}
            <code className="font-mono">{result.unsafe[0]}</code> cannot be
            stored exactly by JavaScript and change in the output (it shows{" "}
            <code className="font-mono">
              {reformattedNumber(result.unsafe[0])}
            </code>
            ). Large IDs and high-precision values are safest as strings; do not
            rely on the reformatted value.
          </Alert>
        )}
        {size > LARGE_INPUT_BYTES && (
          <Alert tone="warning">
            This input is {formatBytes(size)}. Very large documents may make the
            page slow because everything is processed on your device.
          </Alert>
        )}
      </div>
    </div>
  );
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
