"use client";

import { Undo2, Wand2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { takeHandoff } from "@/lib/handoff";
import { isBoolean, oneOf, type PrefSchema } from "@/lib/prefs";
import { parseJson } from "@/lib/tools/json";
import { repairJson } from "@/lib/tools/jsonRepair";
import { generateDart, type DartStyle } from "@/lib/tools/jsonToDart";
import { Alert, Button, CopyButton, Segmented, TextArea } from "../ui";
import { usePrefs } from "../usePrefs";

const EXAMPLE = `{
  "id": 1024,
  "full_name": "Ada Lovelace",
  "email": null,
  "rating": 4.8,
  "is_verified": true,
  "tags": ["admin", "editor"],
  "address": { "city": "Phnom Penh", "postal_code": "12000" },
  "orders": [
    { "id": 1, "total": 25, "items": [{ "sku": "A-1", "qty": 2 }] },
    { "id": 2, "total": 12.5, "items": [], "coupon": "SAVE10" }
  ]
}`;

// What Flutter's debugPrint/print shows for a Map: no quotes anywhere.
const BROKEN_EXAMPLE = `Body: {id: 1024, name: Ada Lovelace, roles: [admin, editor], address: {city: Phnom Penh}}`;

const VALID_NAME = /^[A-Za-z][A-Za-z0-9]*$/;

type Prefs = { style: DartStyle; allNullable: boolean };
const DEFAULT_PREFS: Prefs = { style: "plain", allNullable: false };
const PREF_SCHEMA: PrefSchema<Prefs> = {
  style: oneOf("plain", "json_serializable", "freezed"),
  allNullable: isBoolean,
};

export function JsonToDart() {
  const [input, setInput] = useState("");
  const [rootName, setRootName] = useState("User");
  const [{ style, allNullable }, setPrefs] = usePrefs(
    "json-to-dart",
    DEFAULT_PREFS,
    PREF_SCHEMA,
  );
  const setStyle = (v: DartStyle) => setPrefs({ style: v });
  const setAllNullable = (v: boolean) => setPrefs({ allNullable: v });
  const [repair, setRepair] = useState<
    | { state: "done"; previous: string }
    | { state: "failed"; error: string }
    | null
  >(null);

  // JSON sent from the formatter ("Generate Dart model"); memory only.
  useEffect(() => {
    const text = takeHandoff("json-to-dart");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- handed over during client navigation
    if (text !== null) setInput(text);
  }, []);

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
    setRepair({ state: "done", previous: input });
    setInput(r.output);
  };

  const nameOk = VALID_NAME.test(rootName);

  const result = useMemo(() => {
    if (input.trim() === "") return null;
    const parsed = parseJson(input);
    if (!parsed.ok)
      return { ok: false as const, parse: parsed.error, message: null };
    const name = nameOk ? rootName : "Root";
    const r = generateDart(input, { rootName: name, style, allNullable });
    return r.ok
      ? { ok: true as const, code: r.code, classCount: r.classCount }
      : { ok: false as const, parse: null, message: r.error };
  }, [input, rootName, nameOk, style, allNullable]);

  const output = result?.ok ? result.code : "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-fg-muted">Root class</span>
          <input
            type="text"
            value={rootName}
            onChange={(e) => setRootName(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={!nameOk || undefined}
            aria-describedby="dart-status"
            className={`h-9 w-36 rounded-md border bg-surface px-2 font-mono text-[13px] ${
              nameOk ? "border-border" : "border-danger"
            }`}
          />
        </label>
        <Segmented<DartStyle>
          label="Style"
          value={style}
          onChange={setStyle}
          options={[
            { value: "plain", label: "Plain Dart" },
            { value: "json_serializable", label: "json_serializable" },
            { value: "freezed", label: "freezed" },
          ]}
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={allNullable}
            onChange={(e) => setAllNullable(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          Make all fields nullable
        </label>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea
          id="dart-input"
          label="JSON input"
          value={input}
          onChange={changeInput}
          placeholder='Paste a JSON response, e.g. {"id": 1, "name": "Ada"}'
          invalid={result?.ok === false}
          describedBy="dart-status"
          rows={18}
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
                Flutter log example
              </Button>
              <Button
                variant="ghost"
                onClick={() => changeInput("")}
                disabled={input === ""}
              >
                Clear
              </Button>
            </>
          }
        />
        <TextArea
          id="dart-output"
          label="Dart code"
          value={output}
          readOnly
          rows={18}
          placeholder="Generated Dart classes appear here."
          actions={<CopyButton text={output} />}
        />
      </div>

      <div id="dart-status" className="space-y-2" aria-live="polite">
        {!nameOk && (
          <Alert tone="warning">
            The root class name must start with a letter and contain only
            letters and digits. Using <code className="font-mono">Root</code>{" "}
            for now.
          </Alert>
        )}
        {result === null && (
          <p className="text-sm text-fg-muted">
            Paste JSON or load the example to get started.
          </p>
        )}
        {result?.ok === false && result.parse && (
          <Alert tone="error">
            <strong>Invalid JSON</strong>
            {result.parse.line !== undefined && (
              <>
                {" "}
                at line {result.parse.line}, column {result.parse.column}
              </>
            )}
            : {result.parse.message}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button variant="secondary" onClick={runRepair}>
                <Wand2 className="h-4 w-4" aria-hidden />
                Try to repair
              </Button>
              <span className="text-fg-muted">
                Fixes Dart/Flutter map output, single quotes, unquoted keys,
                trailing commas and comments. Runs on your device.
              </span>
            </div>
          </Alert>
        )}
        {result?.ok === false && result.message && (
          <Alert tone="error">{result.message}</Alert>
        )}
        {repair?.state === "failed" && (
          <Alert tone="warning">{repair.error}</Alert>
        )}
        {repair?.state === "done" && (
          <Alert tone="info">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p>
                <strong>Repaired.</strong> Unquoted log values are guessed, so
                check the field types before using the classes.
              </p>
              <Button
                variant="ghost"
                onClick={() => changeInput(repair.previous)}
              >
                <Undo2 className="h-4 w-4" aria-hidden />
                Undo
              </Button>
            </div>
          </Alert>
        )}
        {result?.ok && (
          <Alert tone="success">
            Generated {result.classCount}{" "}
            {result.classCount === 1 ? "class" : "classes"}.
            {style === "json_serializable" &&
              " Run dart run build_runner build to create the .g.dart file."}
            {style === "freezed" &&
              " Run dart run build_runner build to create the .freezed.dart and .g.dart files."}
          </Alert>
        )}
      </div>
    </div>
  );
}
