"use client";

import { useSearchParams } from "next/navigation";
import {
  useEffect,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { takeHandoff } from "@/lib/handoff";
import {
  findLossyNumbers,
  isTooDeep,
  parseJson,
  reformattedNumber,
  TOO_DEEP_MESSAGE,
} from "@/lib/tools/json";
import {
  diffJson,
  parseKeyList,
  preview,
  summarize,
  type ArrayMode,
  type DiffEntry,
  type DiffKind,
} from "@/lib/tools/jsonDiff";
import { Alert, Button, CopyButton, Segmented, TextArea } from "../ui";

const EXAMPLE_LEFT = `{
  "id": 42,
  "name": "Ada",
  "email": "ada@example.com",
  "roles": ["admin", "editor"],
  "settings": { "theme": "dark", "beta": false },
  "manager": null
}`;

const EXAMPLE_RIGHT = `{
  "id": "42",
  "name": "Ada",
  "roles": ["admin", "viewer", "billing"],
  "settings": { "theme": "light", "beta": false, "locale": "en-US" },
  "manager": null
}`;

const STAGING = `{
  "requestId": "staging-001",
  "updatedAt": "2026-11-09T02:00:00Z",
  "data": [
    { "id": 1, "name": "Desk lamp", "price": 24.5, "stock": 3 },
    { "id": 2, "name": "USB-C cable", "price": 5, "stock": 0 }
  ]
}`;

const PRODUCTION = `{
  "requestId": "production-021",
  "updatedAt": "2026-11-09T02:01:00Z",
  "data": [
    { "id": 2, "name": "USB-C cable", "price": 5.0, "stock": 0 },
    { "id": 1, "name": "Desk lamp", "price": 24.5, "stock": 4 }
  ]
}`;

const VOLATILE_KEYS = "requestId, updatedAt";

/** Rendering cap so huge diffs stay responsive; "Copy report" includes all. */
const MAX_ROWS = 1000;

const KIND_LABEL: Record<DiffKind, string> = {
  added: "Added",
  removed: "Removed",
  changed: "Changed",
  "type-changed": "Type changed",
};

const KIND_STYLE: Record<DiffKind, string> = {
  added: "bg-ok-soft text-ok",
  removed: "bg-danger-soft text-danger",
  changed: "bg-warn-soft text-warn",
  "type-changed": "bg-accent-soft text-accent",
};

export function JsonDiffWithExample() {
  const loadStagingExample =
    useSearchParams().get("example") === "staging-production";
  return (
    <JsonDiff
      key={String(loadStagingExample)}
      loadStagingExample={loadStagingExample}
    />
  );
}

export function JsonDiff({
  loadStagingExample = false,
}: {
  loadStagingExample?: boolean;
}) {
  const [stagingSide, setStagingSide] = useState<"left" | "right" | null>(
    loadStagingExample ? "left" : null,
  );
  const [left, setLeft] = useState(loadStagingExample ? STAGING : "");

  // JSON sent from another tool ("Compare with another JSON"); memory only.
  useEffect(() => {
    const text = takeHandoff("json-diff");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- handed over during client navigation
    if (!loadStagingExample && text !== null) setLeft(text);
  }, [loadStagingExample]);
  const [right, setRight] = useState(loadStagingExample ? PRODUCTION : "");
  const [filter, setFilter] = useState<DiffKind | "all">("all");
  const [arrayMode, setArrayMode] = useState<ArrayMode>(
    loadStagingExample ? "key" : "index",
  );
  const [arrayKey, setArrayKey] = useState("id");
  const [ignoreKeys, setIgnoreKeys] = useState(
    loadStagingExample ? VOLATILE_KEYS : "",
  );

  const state = useMemo(() => {
    if (left.trim() === "" || right.trim() === "") return null;
    const a = parseJson(left);
    const b = parseJson(right);
    if (!a.ok || !b.ok)
      return {
        ok: false as const,
        leftError: a.ok ? null : a.error,
        rightError: b.ok ? null : b.error,
        tooDeep: false,
      };
    let entries: DiffEntry[];
    try {
      entries = diffJson(a.value, b.value, {
        arrayMode,
        arrayKey: arrayKey.trim(),
        ignoreKeys: parseKeyList(ignoreKeys),
      });
    } catch (err) {
      if (!isTooDeep(err)) throw err;
      return {
        ok: false as const,
        leftError: null,
        rightError: null,
        tooDeep: true,
      };
    }
    const unsafe = [
      ...new Set([...findLossyNumbers(left), ...findLossyNumbers(right)]),
    ];
    return { ok: true as const, entries, counts: summarize(entries), unsafe };
  }, [left, right, arrayMode, arrayKey, ignoreKeys]);
  const ignoredCount = parseKeyList(ignoreKeys).length;

  const visible = state?.ok
    ? state.entries.filter((e) => filter === "all" || e.kind === filter)
    : [];
  const report = state?.ok ? toReport(state.entries) : "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="ghost"
          onClick={() => {
            setStagingSide(null);
            setLeft(EXAMPLE_LEFT);
            setRight(EXAMPLE_RIGHT);
          }}
        >
          Load example
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setStagingSide("left");
            setLeft(STAGING);
            setRight(PRODUCTION);
            setArrayMode("key");
            setArrayKey("id");
            setIgnoreKeys(VOLATILE_KEYS);
            setFilter("all");
          }}
        >
          Load staging vs. production example
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            if (stagingSide !== null) {
              setStagingSide(stagingSide === "left" ? "right" : "left");
            }
            setLeft(right);
            setRight(left);
          }}
          disabled={left === "" && right === ""}
        >
          Swap sides
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setStagingSide(null);
            setLeft("");
            setRight("");
            setFilter("all");
          }}
          disabled={left === "" && right === ""}
        >
          Clear
        </Button>
        {state?.ok && (
          <a
            href="#json-diff-results"
            className="self-center rounded px-3 py-2 text-sm font-medium text-accent underline"
          >
            {state.entries.length > 0
              ? "Jump to differences"
              : "Jump to results"}
          </a>
        )}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea
          id="diff-left"
          label={
            stagingSide
              ? stagingSide === "left"
                ? "Staging"
                : "Production"
              : "Original JSON"
          }
          value={left}
          onChange={setLeft}
          rows={12}
          invalid={state?.ok === false && state.leftError !== null}
          placeholder="Paste the original JSON"
        />
        <TextArea
          id="diff-right"
          label={
            stagingSide
              ? stagingSide === "right"
                ? "Staging"
                : "Production"
              : "Changed JSON"
          }
          value={right}
          onChange={setRight}
          rows={12}
          invalid={state?.ok === false && state.rightError !== null}
          placeholder="Paste the changed JSON"
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Segmented<ArrayMode>
          label="Arrays"
          value={arrayMode}
          onChange={setArrayMode}
          options={[
            { value: "index", label: "By position" },
            { value: "unordered", label: "Ignore order" },
            { value: "key", label: "Match by key" },
          ]}
        />
        {arrayMode === "key" && (
          <label className="flex items-center gap-2 text-sm">
            <span className="text-fg-muted">Key</span>
            <input
              type="text"
              value={arrayKey}
              onChange={(e) => setArrayKey(e.target.value)}
              spellCheck={false}
              autoComplete="off"
              placeholder="id"
              className="h-9 w-28 rounded-md border border-border bg-surface px-2 font-mono text-[13px]"
            />
          </label>
        )}
        <label className="flex items-center gap-2 text-sm">
          <span className="text-fg-muted">Ignore keys</span>
          <input
            type="text"
            value={ignoreKeys}
            onChange={(e) => setIgnoreKeys(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            placeholder="updatedAt, requestId"
            className="h-9 w-56 max-w-full rounded-md border border-border bg-surface px-2 font-mono text-[13px]"
          />
        </label>
      </div>

      <div
        id="json-diff-results"
        tabIndex={-1}
        aria-live="polite"
        className="scroll-mt-24 space-y-3"
      >
        {state === null && (
          <p className="text-sm text-fg-muted">
            Paste JSON into both boxes to compare them.
          </p>
        )}
        {state?.ok === false && (
          <div className="space-y-2">
            {state.leftError && (
              <ErrorLine side="Original" error={state.leftError} />
            )}
            {state.rightError && (
              <ErrorLine side="Changed" error={state.rightError} />
            )}
            {state.tooDeep && <Alert tone="error">{TOO_DEEP_MESSAGE}</Alert>}
          </div>
        )}
        {state?.ok && state.unsafe.length > 0 && (
          <Alert tone="warning">
            Numbers such as <code className="font-mono">{state.unsafe[0]}</code>{" "}
            cannot be stored exactly by JavaScript and change before comparing
            (to{" "}
            <code className="font-mono">
              {reformattedNumber(state.unsafe[0])}
            </code>
            ). Two different values can therefore look equal. Compare such
            values as strings.
          </Alert>
        )}
        {state?.ok && state.entries.length === 0 && (
          <Alert tone="success">
            No differences. Both documents contain the same data (key order is
            ignored
            {arrayMode === "unordered" && "; array order is ignored"}
            {arrayMode === "key" &&
              `; array items are matched by "${arrayKey.trim() || "value"}"`}
            {ignoredCount > 0 &&
              `; ${ignoredCount} ignored ${ignoredCount === 1 ? "key" : "keys"}`}
            ).
          </Alert>
        )}
        {state?.ok && state.entries.length > 0 && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <FilterChip
                active={filter === "all"}
                onClick={() => setFilter("all")}
              >
                All {state.entries.length}
              </FilterChip>
              {(Object.keys(KIND_LABEL) as DiffKind[]).map((k) => (
                <FilterChip
                  key={k}
                  active={filter === k}
                  onClick={() => setFilter(k)}
                  disabled={state.counts[k] === 0}
                >
                  {KIND_LABEL[k]} {state.counts[k]}
                </FilterChip>
              ))}
              <div className="ml-auto">
                <CopyButton text={report} label="Copy report" />
              </div>
            </div>
            <div
              tabIndex={0}
              className="overflow-x-auto rounded-lg border border-border"
            >
              <table className="w-full min-w-[40rem] text-left text-sm">
                <caption className="sr-only">
                  Differences between the two JSON documents
                </caption>
                <thead className="bg-bg-subtle text-fg-muted">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Change
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Path
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Original
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Changed
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.slice(0, MAX_ROWS).map((e, i) => (
                    <tr
                      key={`${e.path}-${i}`}
                      className="border-t border-border align-top"
                    >
                      <td className="px-3 py-2">
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 text-xs font-medium ${KIND_STYLE[e.kind]}`}
                        >
                          {KIND_LABEL[e.kind]}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-mono text-[13px] break-all">
                        {e.path}
                      </td>
                      <td className="px-3 py-2 font-mono text-[13px] break-all text-fg-muted">
                        {preview(e.left)}
                      </td>
                      <td className="px-3 py-2 font-mono text-[13px] break-all">
                        {preview(e.right)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {visible.length > MAX_ROWS && (
              <p className="text-sm text-fg-muted">
                Showing the first {MAX_ROWS} of {visible.length} differences.
                Use &ldquo;Copy report&rdquo; to get the full list.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ErrorLine({
  side,
  error,
}: {
  side: string;
  error: { message: string; line?: number; column?: number };
}) {
  return (
    <Alert tone="error">
      <strong>{side} JSON is invalid</strong>
      {error.line !== undefined &&
        ` at line ${error.line}, column ${error.column}`}
      : {error.message}
    </Alert>
  );
}

function FilterChip({
  active,
  children,
  ...props
}: {
  active: boolean;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 text-sm disabled:opacity-40 ${
        active
          ? "border-accent bg-accent text-accent-fg"
          : "border-border bg-surface text-fg-muted hover:text-fg"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

function toReport(entries: DiffEntry[]): string {
  return entries
    .map((e) => {
      const l = e.left === undefined ? "" : JSON.stringify(e.left);
      const r = e.right === undefined ? "" : JSON.stringify(e.right);
      if (e.kind === "added") return `+ ${e.path}: ${r}`;
      if (e.kind === "removed") return `- ${e.path}: ${l}`;
      return `~ ${e.path}: ${l} -> ${r}`;
    })
    .join("\n");
}
