"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  compileRegex,
  FLAG_INFO,
  hasNestedQuantifier,
  highlightSegments,
  MAX_MATCHES,
  MAX_TEXT_LENGTH,
  REGEX_EXAMPLES,
  REGEX_FLAGS,
  runRegex,
  type RegexInput,
  type RegexMatch,
  type RegexResult,
} from "@/lib/tools/regex";
import { Alert, Button, CopyButton, TextArea } from "../ui";

/** A run taking longer than this is stopped by terminating the worker. */
export const TIMEOUT_MS = 2000;
const SLOW_NOTICE_MS = 300;
const TABLE_ROWS = 200;

type Outcome =
  | { kind: "done"; result: RegexResult }
  | { kind: "timeout" }
  | { kind: "failed"; message: string };

/**
 * Runs the pattern in a Web Worker and terminates it after TIMEOUT_MS.
 * JavaScript cannot interrupt a running RegExp, so a worker that can be
 * thrown away is the only way to keep the page responsive. Without Worker
 * support (tests), it runs on the main thread.
 */
function useRegexRun(input: RegexInput | null) {
  const [state, setState] = useState<{
    input: RegexInput;
    outcome: Outcome;
  } | null>(null);
  const [slowFor, setSlowFor] = useState<RegexInput | null>(null);
  const worker = useRef<Worker | null>(null);

  useEffect(() => () => worker.current?.terminate(), []);

  useEffect(() => {
    if (!input) return;
    let watchdog: ReturnType<typeof setTimeout> | undefined;
    let busy = false;
    const finish = (outcome: Outcome) => {
      busy = false;
      clearTimeout(watchdog);
      setState({ input, outcome });
    };
    const slow = setTimeout(() => setSlowFor(input), SLOW_NOTICE_MS);
    // Large text waits for typing to pause; small text runs at once.
    const start = setTimeout(
      () => {
        if (typeof Worker === "undefined") {
          finish({ kind: "done", result: runRegex(input) });
          return;
        }
        const w = (worker.current ??= new Worker(
          new URL("./regex.worker.ts", import.meta.url),
          { type: "module" },
        ));
        w.onmessage = (e: MessageEvent<{ result: RegexResult }>) =>
          finish({ kind: "done", result: e.data.result });
        w.onerror = (e) => {
          e.preventDefault();
          w.terminate();
          worker.current = null;
          finish({
            kind: "failed",
            message: "The background matcher could not start.",
          });
        };
        busy = true;
        w.postMessage({ id: 0, input });
        watchdog = setTimeout(() => {
          w.terminate();
          worker.current = null;
          finish({ kind: "timeout" });
        }, TIMEOUT_MS);
      },
      input.text.length > 20_000 ? 150 : 0,
    );
    return () => {
      clearTimeout(start);
      clearTimeout(slow);
      clearTimeout(watchdog);
      // A run still in progress is for stale input; drop it.
      if (busy) {
        worker.current?.terminate();
        worker.current = null;
      }
    };
  }, [input]);

  if (!input) return { outcome: null, pending: false, slow: false };
  const pending = state?.input !== input;
  return {
    outcome: state?.outcome ?? null,
    pending,
    slow: pending && slowFor === input,
  };
}

export function RegexTester() {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("");
  const [replacement, setReplacement] = useState("");

  const compiled = useMemo(
    () => (pattern === "" ? null : compileRegex(pattern, flags)),
    [pattern, flags],
  );
  const tooLong = text.length > MAX_TEXT_LENGTH;
  const runnable = compiled?.ok === true && text !== "" && !tooLong;
  const input = useMemo(
    () => (runnable ? { pattern, flags, text, replacement } : null),
    [runnable, pattern, flags, text, replacement],
  );
  const { outcome, pending, slow } = useRegexRun(input);
  const result =
    runnable && outcome?.kind === "done" && outcome.result.ok
      ? outcome.result
      : null;

  const toggleFlag = (f: string) =>
    setFlags((cur) =>
      REGEX_FLAGS.filter((x) =>
        x === f ? !cur.includes(x) : cur.includes(x),
      ).join(""),
    );

  const loadExample = (id: string) => {
    const ex = REGEX_EXAMPLES.find((e) => e.id === id);
    if (!ex) return;
    setPattern(ex.pattern);
    setFlags(ex.flags);
    setText(ex.text);
    setReplacement(ex.replacement ?? "");
  };

  const reset = () => {
    setPattern("");
    setFlags("g");
    setText("");
    setReplacement("");
  };

  const literal = compiled?.ok ? compiled.regex.toString() : "";
  const nested = compiled?.ok === true && hasNestedQuantifier(pattern);
  const matchedText = result
    ? result.matches.map((m) => m.text).join("\n")
    : "";

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <label htmlFor="regex-pattern" className="text-sm font-medium">
            Regular expression
          </label>
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="regex-example">
              Load an example
            </label>
            <select
              id="regex-example"
              value=""
              onChange={(e) => loadExample(e.target.value)}
              className="h-9 max-w-full rounded-md border border-border bg-surface px-2 text-sm"
            >
              <option value="" disabled>
                Load an example…
              </option>
              {REGEX_EXAMPLES.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </select>
            <Button
              variant="ghost"
              onClick={reset}
              disabled={
                pattern === "" &&
                text === "" &&
                replacement === "" &&
                flags === "g"
              }
            >
              Clear
            </Button>
          </div>
        </div>
        <div
          className={`flex items-center rounded-lg border bg-surface font-mono text-[15px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
            compiled?.ok === false ? "border-danger" : "border-border"
          }`}
        >
          <span aria-hidden className="pl-3 text-fg-muted">
            /
          </span>
          <input
            id="regex-pattern"
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            placeholder="e.g. (\d{4})-(\d{2})-(\d{2})"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-invalid={compiled?.ok === false || undefined}
            aria-describedby="regex-pattern-status"
            className="h-11 min-w-0 flex-1 bg-transparent px-1 outline-none"
          />
          <span aria-hidden className="pr-3 text-fg-muted">
            /{flags}
          </span>
        </div>
        <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <legend className="sr-only">Flags</legend>
          <span aria-hidden className="text-sm text-fg-muted">
            Flags
          </span>
          {REGEX_FLAGS.map((f) => (
            <label
              key={f}
              className="flex items-center gap-1.5 text-sm"
              title={FLAG_INFO[f].help}
            >
              <input
                type="checkbox"
                checked={flags.includes(f)}
                onChange={() => toggleFlag(f)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <code className="font-mono">{f}</code>
              <span className="text-fg-muted">{FLAG_INFO[f].name}</span>
            </label>
          ))}
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={pattern} label="Copy pattern" />
          <CopyButton text={literal} label="Copy as /regex/" />
        </div>
        <div id="regex-pattern-status" className="space-y-2">
          {compiled?.ok === false && (
            <Alert tone="error">
              <strong>Invalid pattern:</strong> {compiled.error}
            </Alert>
          )}
          {nested && (
            <Alert tone="warning">
              This pattern repeats a group that itself contains a repeat, such
              as <code className="font-mono">(a+)+</code>. That shape can take
              exponential time on text that almost matches. If matching is slow,
              remove the outer repeat or make the inner part more specific.
            </Alert>
          )}
        </div>
      </div>

      <TextArea
        id="regex-text"
        label="Test text"
        value={text}
        onChange={setText}
        rows={8}
        invalid={tooLong}
        describedBy="regex-status"
        placeholder="Paste the text to search. Line breaks and Unicode are kept as they are."
        actions={
          <span className="text-xs text-fg-muted">
            {text.length.toLocaleString("en-US")} /{" "}
            {MAX_TEXT_LENGTH.toLocaleString("en-US")} characters
          </span>
        }
      />

      <div id="regex-status" aria-live="polite" className="space-y-2">
        {pattern === "" && text === "" && (
          <p className="text-sm text-fg-muted">
            Type a pattern and some test text, or load an example. Matches
            update as you type.
          </p>
        )}
        {pattern === "" && text !== "" && (
          <p className="text-sm text-fg-muted">
            Type a pattern to search the text.
          </p>
        )}
        {compiled?.ok && text === "" && (
          <p className="text-sm text-fg-muted">
            Add some test text to see matches.
          </p>
        )}
        {tooLong && (
          <Alert tone="error">
            The test text is {text.length.toLocaleString("en-US")} characters.
            The limit is {MAX_TEXT_LENGTH.toLocaleString("en-US")}, to keep the
            page responsive.
          </Alert>
        )}
        {runnable && slow && <p className="text-sm text-fg-muted">Matching…</p>}
        {runnable && !pending && outcome?.kind === "timeout" && (
          <Alert tone="error">
            <strong>Stopped after {TIMEOUT_MS / 1000} seconds.</strong> The
            pattern is taking too long on this text, usually because of
            catastrophic backtracking. Try removing nested repeats like{" "}
            <code className="font-mono">(a+)+</code> or overlapping alternatives
            like <code className="font-mono">(a|a)*</code>.
          </Alert>
        )}
        {runnable && !pending && outcome?.kind === "failed" && (
          <Alert tone="error">{outcome.message}</Alert>
        )}
        {runnable && outcome?.kind === "done" && !outcome.result.ok && (
          <Alert tone="error">{outcome.result.error}</Alert>
        )}
        {result && <Summary result={result} global={flags.includes("g")} />}
      </div>

      {result && result.matches.length > 0 && (
        <>
          <section
            aria-labelledby="regex-highlight-heading"
            className="space-y-1.5"
          >
            <h2 id="regex-highlight-heading" className="text-sm font-medium">
              Highlighted matches
            </h2>
            <pre
              tabIndex={0}
              className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-bg-subtle p-3 font-mono text-[13px] leading-relaxed"
            >
              {highlightSegments(text, result.matches).map((s, i) =>
                s.match === undefined ? (
                  s.text
                ) : s.text === "" ? (
                  <span
                    key={i}
                    title={`Empty match ${s.match + 1}`}
                    className="mx-px inline-block h-[1.1em] w-0 border-l-2 border-accent align-text-bottom"
                  />
                ) : (
                  <mark
                    key={i}
                    title={`Match ${s.match + 1}`}
                    className={`rounded-sm text-fg ${
                      s.match % 2
                        ? "bg-warn-soft ring-1 ring-warn/40"
                        : "bg-accent-soft ring-1 ring-accent/40"
                    }`}
                  >
                    {s.text}
                  </mark>
                ),
              )}
            </pre>
          </section>

          <MatchTable matches={result.matches} copyText={matchedText} />
        </>
      )}

      <section aria-labelledby="regex-replace-heading" className="space-y-3">
        <h2 id="regex-replace-heading" className="text-sm font-medium">
          Replace
        </h2>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="regex-replacement" className="text-sm text-fg-muted">
            Replacement text. Use <code className="font-mono">$1</code>,{" "}
            <code className="font-mono">$&lt;name&gt;</code> and{" "}
            <code className="font-mono">$&amp;</code> for groups and the whole
            match. Leave empty to delete matches.
          </label>
          <input
            id="regex-replacement"
            type="text"
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className="h-10 rounded-lg border border-border bg-surface px-3 font-mono text-[13px]"
          />
        </div>
        <TextArea
          id="regex-replaced"
          label="Replacement preview"
          value={result ? result.replaced : ""}
          readOnly
          rows={6}
          placeholder={
            flags.includes("g")
              ? "The text with every match replaced appears here."
              : "The text with the first match replaced appears here. Turn on g to replace all."
          }
          actions={
            <CopyButton
              text={result ? result.replaced : ""}
              label="Copy result"
            />
          }
        />
        {result && result.matches.length > 0 && replacement === "" && (
          <p className="text-sm text-fg-muted">
            The replacement is empty, so the preview shows the text with the
            matches deleted.
          </p>
        )}
      </section>
    </div>
  );
}

function Summary({
  result,
  global,
}: {
  result: Extract<RegexResult, { ok: true }>;
  global: boolean;
}) {
  const n = result.matches.length;
  if (n === 0) return <Alert tone="info">No matches.</Alert>;
  return (
    <Alert tone="success">
      {result.truncated
        ? `Showing the first ${MAX_MATCHES.toLocaleString("en-US")} matches; there are more. The replacement preview covers all of them.`
        : `${n} ${n === 1 ? "match" : "matches"}`}
      {!result.truncated &&
        result.groupCount > 0 &&
        `, ${result.groupCount} capture ${result.groupCount === 1 ? "group" : "groups"}`}
      {!result.truncated && "."}
      {!global && " Only the first match is found without the g flag."}
    </Alert>
  );
}

function MatchTable({
  matches,
  copyText,
}: {
  matches: RegexMatch[];
  copyText: string;
}) {
  const shown = matches.slice(0, TABLE_ROWS);
  return (
    <section aria-labelledby="regex-matches-heading" className="space-y-1.5">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
        <h2 id="regex-matches-heading" className="text-sm font-medium">
          Match details
        </h2>
        <CopyButton text={copyText} label="Copy matches" />
      </div>
      <div
        tabIndex={0}
        className="overflow-x-auto rounded-lg border border-border"
      >
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="bg-bg-subtle text-fg-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                #
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Line:col
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Index
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Match
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Groups
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((m, i) => (
              <tr key={i} className="border-t border-border align-top">
                <td className="px-3 py-2 text-fg-muted">{i + 1}</td>
                <td className="whitespace-nowrap px-3 py-2 font-mono text-[13px]">
                  {m.line}:{m.column}
                </td>
                <td className="whitespace-nowrap px-3 py-2 font-mono text-[13px]">
                  {m.index}–{m.end}
                </td>
                <td className="px-3 py-2">
                  <Shown value={m.text} />
                </td>
                <td className="px-3 py-2">
                  {m.groups.length === 0 ? (
                    <span className="text-fg-muted">–</span>
                  ) : (
                    <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5">
                      {m.groups.map((g) => (
                        <div key={g.index} className="contents">
                          <dt className="font-mono text-[13px] text-fg-muted">
                            {g.name ? `${g.index} ${g.name}` : g.index}
                          </dt>
                          <dd>
                            {g.value === undefined ? (
                              <span className="text-fg-muted">not matched</span>
                            ) : (
                              <Shown value={g.value} />
                            )}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {matches.length > TABLE_ROWS && (
        <p className="text-sm text-fg-muted">
          The table lists the first {TABLE_ROWS} matches. All of them are
          highlighted above and included in Copy matches.
        </p>
      )}
    </section>
  );
}

/** Shows a matched string with whitespace made visible. */
function Shown({ value }: { value: string }) {
  if (value === "") return <span className="text-fg-muted">(empty)</span>;
  return (
    <code className="whitespace-pre-wrap font-mono text-[13px] [overflow-wrap:anywhere]">
      {value.replace(/\n/g, "↵\n").replace(/\t/g, "→")}
    </code>
  );
}
