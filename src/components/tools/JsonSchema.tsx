"use client";

import { Undo2, Wand2 } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { takeHandoff } from "@/lib/handoff";
import { isBoolean, oneOf, type PrefSchema } from "@/lib/prefs";
import { parseJson } from "@/lib/tools/json";
import { repairJson } from "@/lib/tools/jsonRepair";
import {
  generateSchema,
  type RequiredMode,
  type SchemaDraft,
} from "@/lib/tools/jsonSchema";
import { Alert, Button, CopyButton, Segmented, TextArea } from "../ui";
import { usePrefs } from "../usePrefs";

const EXAMPLE = `[
  {
    "id": 1024,
    "name": "Ada Lovelace",
    "email": "ada@example.com",
    "rating": 4,
    "created_at": "2026-11-04T09:30:00Z",
    "tags": ["admin", "editor"],
    "address": { "city": "Phnom Penh", "postal_code": "12000" }
  },
  {
    "id": 1025,
    "name": "Alan Turing",
    "email": null,
    "rating": 4.5,
    "created_at": "2026-11-03T18:05:12Z",
    "tags": [],
    "address": { "city": "London" },
    "nickname": "Prof"
  }
]`;

// What Flutter's debugPrint/print shows for a Map: no quotes anywhere.
const BROKEN_EXAMPLE = `Body: {id: 1024, name: Ada Lovelace, roles: [admin, editor], address: {city: Phnom Penh}}`;

type Prefs = {
  draft: SchemaDraft;
  required: RequiredMode;
  noAdditional: boolean;
  formats: boolean;
  examples: boolean;
};
const DEFAULT_PREFS: Prefs = {
  draft: "2020-12",
  required: "inferred",
  noAdditional: false,
  formats: false,
  examples: false,
};
const PREF_SCHEMA: PrefSchema<Prefs> = {
  draft: oneOf("2020-12", "draft-07"),
  required: oneOf("inferred", "none"),
  noAdditional: isBoolean,
  formats: isBoolean,
  examples: isBoolean,
};

function Check({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[var(--accent)]"
      />
      {children}
    </label>
  );
}

export function JsonSchema() {
  const [input, setInput] = useState("");
  const [title, setTitle] = useState("");
  const [prefs, setPrefs] = usePrefs(
    "json-to-json-schema",
    DEFAULT_PREFS,
    PREF_SCHEMA,
  );
  const [repair, setRepair] = useState<
    | { state: "done"; previous: string }
    | { state: "failed"; error: string }
    | null
  >(null);

  // JSON sent from the formatter ("Generate JSON Schema"); memory only.
  useEffect(() => {
    const text = takeHandoff("json-to-json-schema");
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

  const result = useMemo(() => {
    if (input.trim() === "") return null;
    const parsed = parseJson(input);
    if (!parsed.ok)
      return { ok: false as const, parse: parsed.error, message: null };
    const r = generateSchema(input, { ...prefs, title });
    return r.ok
      ? { ok: true as const, schema: r.schema }
      : { ok: false as const, parse: null, message: r.error };
  }, [input, title, prefs]);

  const output = result?.ok ? result.schema : "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="text-fg-muted">Title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional"
            spellCheck={false}
            autoComplete="off"
            className="h-9 w-36 rounded-md border border-border bg-surface px-2 text-[13px]"
          />
        </label>
        <Segmented<SchemaDraft>
          label="Draft"
          value={prefs.draft}
          onChange={(v) => setPrefs({ draft: v })}
          options={[
            { value: "2020-12", label: "2020-12" },
            { value: "draft-07", label: "Draft-07" },
          ]}
        />
        <Segmented<RequiredMode>
          label="Required"
          value={prefs.required}
          onChange={(v) => setPrefs({ required: v })}
          options={[
            { value: "inferred", label: "Keys in every sample" },
            { value: "none", label: "None" },
          ]}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Check
          checked={prefs.noAdditional}
          onChange={(v) => setPrefs({ noAdditional: v })}
        >
          No extra keys (additionalProperties: false)
        </Check>
        <Check
          checked={prefs.formats}
          onChange={(v) => setPrefs({ formats: v })}
        >
          Detect string formats
        </Check>
        <Check
          checked={prefs.examples}
          onChange={(v) => setPrefs({ examples: v })}
        >
          Include examples (copies values from your JSON)
        </Check>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea
          id="schema-input"
          label="JSON input"
          value={input}
          onChange={changeInput}
          placeholder='Paste sample JSON, e.g. {"id": 1, "name": "Ada"}'
          invalid={result?.ok === false}
          describedBy="schema-status"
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
                Broken example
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
          id="schema-output"
          label="JSON Schema"
          value={output}
          readOnly
          rows={18}
          placeholder="The generated schema appears here."
          actions={<CopyButton text={output} />}
        />
      </div>

      <div id="schema-status" className="space-y-2" aria-live="polite">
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
                check the types in the schema before using it.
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
            Generated a{" "}
            {prefs.draft === "2020-12" ? "draft 2020-12" : "draft-07"} schema.
            Check the types and required keys against your API before relying on
            it.
          </Alert>
        )}
      </div>
    </div>
  );
}
