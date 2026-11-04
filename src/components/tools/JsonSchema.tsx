"use client";

import { RotateCcw, Undo2, Wand2 } from "lucide-react";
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
import { DRAFT_LABEL, validateJson } from "@/lib/tools/jsonSchemaValidate";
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

// A document that breaks the schema generated from EXAMPLE in several ways.
const INVALID_DOCUMENT = `[
  {
    "id": "1026",
    "name": "Grace Hopper",
    "email": "grace@example.com",
    "rating": 5,
    "created_at": "2026-11-05T08:00:00Z",
    "tags": ["admin", 7],
    "address": { "postal_code": "12000" }
  }
]`;

// What Flutter's debugPrint/print shows for a Map: no quotes anywhere.
const BROKEN_EXAMPLE = `Body: {id: 1024, name: Ada Lovelace, roles: [admin, editor], address: {city: Phnom Penh}}`;

type SchemaSource = "generated" | "mine";

type Prefs = {
  draft: SchemaDraft;
  validateWith: SchemaSource;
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
  validateWith: "generated",
};
const PREF_SCHEMA: PrefSchema<Prefs> = {
  draft: oneOf("2020-12", "draft-07"),
  required: oneOf("inferred", "none"),
  noAdditional: isBoolean,
  formats: isBoolean,
  examples: isBoolean,
  validateWith: oneOf("generated", "mine"),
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

  // Second step: validate another document. Kept in memory only.
  const [doc, setDoc] = useState("");
  const [mySchema, setMySchema] = useState("");
  const useMine = prefs.validateWith === "mine";

  const chooseSource = (v: SchemaSource) => {
    setPrefs({ validateWith: v });
    if (v === "mine" && mySchema === "") setMySchema(output);
  };

  const validation = useMemo(() => {
    if (doc.trim() === "") return null;
    const schemaText = useMine ? mySchema : output;
    if (schemaText.trim() === "") return { missingSchema: true as const };
    return validateJson(doc, schemaText);
  }, [doc, useMine, mySchema, output]);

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

      <section
        aria-labelledby="validate-heading"
        className="space-y-4 border-t border-border pt-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="validate-heading" className="text-base font-semibold">
            Validate JSON against this schema
          </h2>
          <Segmented<SchemaSource>
            label="Validate with"
            value={prefs.validateWith}
            onChange={chooseSource}
            options={[
              { value: "generated", label: "Generated schema" },
              { value: "mine", label: "My schema" },
            ]}
          />
        </div>

        <div className={useMine ? "grid gap-4 lg:grid-cols-2" : ""}>
          <TextArea
            id="validate-document"
            label="Document to validate"
            value={doc}
            onChange={setDoc}
            placeholder="Paste another JSON document, such as a newer API response."
            invalid={
              validation !== null &&
              "ok" in validation &&
              !validation.ok &&
              validation.source === "document"
            }
            describedBy="validate-status"
            rows={useMine ? 14 : 10}
            actions={
              <>
                <Button
                  variant="ghost"
                  onClick={() => setDoc(INVALID_DOCUMENT)}
                  title="A document with errors against the example's schema"
                >
                  Failing sample
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setDoc("")}
                  disabled={doc === ""}
                >
                  Clear document
                </Button>
              </>
            }
          />
          {useMine && (
            <TextArea
              id="validate-schema"
              label="Your schema"
              value={mySchema}
              onChange={setMySchema}
              placeholder="Paste or edit a JSON Schema."
              invalid={
                validation !== null &&
                "ok" in validation &&
                !validation.ok &&
                validation.source === "schema"
              }
              describedBy="validate-status"
              rows={14}
              actions={
                <Button
                  variant="ghost"
                  onClick={() => setMySchema(output)}
                  disabled={output === "" || mySchema === output}
                  title="Replace with the schema generated above"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden />
                  Use generated
                </Button>
              }
            />
          )}
        </div>

        <div id="validate-status" className="space-y-2" aria-live="polite">
          {validation === null && (
            <p className="text-sm text-fg-muted">
              Paste a JSON document to check it against{" "}
              {useMine ? "your schema" : "the generated schema"}.
            </p>
          )}
          {validation !== null && "missingSchema" in validation && (
            <Alert tone="warning">
              {useMine
                ? "Paste a schema, or choose Use generated."
                : "Generate a schema above first, or choose My schema to paste one."}
            </Alert>
          )}
          {validation !== null && "ok" in validation && !validation.ok && (
            <Alert tone="error">
              <strong>
                {validation.source === "schema"
                  ? useMine
                    ? "Problem in your schema"
                    : "Problem in the schema"
                  : "Problem in the document"}
              </strong>
              {validation.line !== undefined && (
                <>
                  {" "}
                  at line {validation.line}, column {validation.column}
                </>
              )}
              : {validation.message}
            </Alert>
          )}
          {validation !== null && "ok" in validation && validation.ok && (
            <>
              {validation.valid ? (
                <Alert tone="success">
                  <strong>Valid.</strong> The document matches the{" "}
                  {DRAFT_LABEL[validation.draft]} schema.
                </Alert>
              ) : (
                <Alert tone="error">
                  <strong>
                    {validation.total === 1
                      ? "1 problem"
                      : `${validation.total} problems`}
                  </strong>{" "}
                  against the {DRAFT_LABEL[validation.draft]} schema
                  {validation.total > validation.errors.length &&
                    ` (showing the first ${validation.errors.length})`}
                  .
                  <ol className="mt-2 space-y-1 text-fg">
                    {validation.errors.map((e, i) => (
                      <li key={i} className="break-words">
                        <code className="font-mono text-[13px]">{e.path}</code>
                        {" — "}
                        {e.message}{" "}
                        <span className="text-fg-muted">({e.keyword})</span>
                      </li>
                    ))}
                  </ol>
                </Alert>
              )}
              {!validation.draftFromSchema && (
                <p className="text-sm text-fg-muted">
                  The schema has no recognised <code>$schema</code>, so it was
                  read as draft 2020-12.
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
