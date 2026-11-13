"use client";

import { useMemo, useState } from "react";
import {
  dateToTimestamps,
  parseIsoDate,
  relativeTime,
  timestampToDate,
  toLocalIso,
  UNIT_LABELS,
  type Unit,
} from "@/lib/tools/timestamp";
import { Alert, Button, CopyButton, Segmented } from "../ui";
import { formatLocal, localZoneName, useNow } from "../useNow";

type UnitChoice = Unit | "auto";

export function TimestampConverter() {
  const now = useNow(1000);
  const [tsInput, setTsInput] = useState("");
  const [unit, setUnit] = useState<UnitChoice>("auto");
  const [dateInput, setDateInput] = useState("");
  const [zone, setZone] = useState<"utc" | "local">("utc");

  const tsResult = useMemo(
    () => (tsInput.trim() ? timestampToDate(tsInput, unit) : null),
    [tsInput, unit],
  );
  const dateResult = useMemo(
    () => (dateInput.trim() ? parseIsoDate(dateInput, zone) : null),
    [dateInput, zone],
  );

  const nowStamps = now ? dateToTimestamps(now) : null;

  return (
    <div className="space-y-10">
      <div className="grid gap-3 rounded-lg border border-border bg-bg-subtle p-4 sm:grid-cols-3">
        <NowCell
          label="Current Unix time (seconds)"
          value={nowStamps ? String(nowStamps.s) : "—"}
        />
        <NowCell
          label="Milliseconds"
          value={nowStamps ? String(nowStamps.ms) : "—"}
        />
        <NowCell
          label="UTC"
          value={now ? now.toISOString().replace(/\.\d{3}Z$/, "Z") : "—"}
        />
      </div>

      <section aria-labelledby="ts-to-date" className="space-y-4">
        <h2 id="ts-to-date" className="text-lg font-semibold">
          Timestamp to date
        </h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="ts-input" className="sr-only">
            Unix timestamp
          </label>
          <input
            id="ts-input"
            inputMode="numeric"
            value={tsInput}
            onChange={(e) => setTsInput(e.target.value)}
            placeholder="e.g. 1700000000 or 1700000000000"
            spellCheck={false}
            autoComplete="off"
            aria-invalid={tsResult?.ok === false || undefined}
            aria-describedby="ts-status"
            className="h-9 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 font-mono text-[13px]"
          />
          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={() => nowStamps && setTsInput(String(nowStamps.s))}
              disabled={!nowStamps}
            >
              Now
            </Button>
            <Button
              variant="ghost"
              onClick={() => setTsInput("")}
              disabled={tsInput === ""}
            >
              Clear
            </Button>
          </div>
        </div>
        <Segmented<UnitChoice>
          label="Unit"
          value={unit}
          onChange={setUnit}
          options={[
            { value: "auto", label: "Auto-detect" },
            { value: "s", label: "Seconds" },
            { value: "ms", label: "Milliseconds" },
            { value: "us", label: "Microseconds" },
            { value: "ns", label: "Nanoseconds" },
          ]}
        />
        <div id="ts-status" aria-live="polite" className="space-y-2">
          {tsResult?.ok === false && (
            <Alert tone="error">{tsResult.error}</Alert>
          )}
          {tsResult?.ok && (
            <p className="text-sm text-fg-muted">
              Interpreted as{" "}
              <strong className="text-fg">{UNIT_LABELS[tsResult.unit]}</strong>
              {unit === "auto" && " (auto-detected from the number of digits)"}.
              {tsResult.truncated &&
                " Precision below one millisecond is not shown."}
            </p>
          )}
        </div>
        {/* Outside the live region: the relative time changes every second. */}
        {tsResult?.ok && (
          <ResultTable
            rows={[
              ["UTC (ISO 8601)", tsResult.date.toISOString()],
              ["UTC (HTTP date)", tsResult.date.toUTCString()],
              [
                `Local (${localZoneName()})`,
                now ? formatLocal(tsResult.date) : "",
              ],
              ["Local (ISO 8601)", now ? toLocalIso(tsResult.date) : ""],
              ["Relative", now ? relativeTime(tsResult.date, now) : ""],
              ["Seconds", String(dateToTimestamps(tsResult.date).s)],
              ["Milliseconds", String(tsResult.date.getTime())],
            ]}
          />
        )}
      </section>

      <section aria-labelledby="date-to-ts" className="space-y-4">
        <h2 id="date-to-ts" className="text-lg font-semibold">
          Date to timestamp
        </h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="date-input" className="sr-only">
            Date and time in ISO 8601 format
          </label>
          <input
            id="date-input"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            placeholder="e.g. 2024-03-15T09:30:00Z or 2024-03-15 16:30"
            spellCheck={false}
            autoComplete="off"
            aria-invalid={dateResult?.ok === false || undefined}
            aria-describedby="date-status"
            className="h-9 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 font-mono text-[13px]"
          />
          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={() => now && setDateInput(now.toISOString())}
              disabled={!now}
            >
              Now
            </Button>
            <Button
              variant="ghost"
              onClick={() => setDateInput("")}
              disabled={dateInput === ""}
            >
              Clear
            </Button>
          </div>
        </div>
        <Segmented<"utc" | "local">
          label="If no offset is given, treat as"
          value={zone}
          onChange={setZone}
          options={[
            { value: "utc", label: "UTC" },
            {
              value: "local",
              label: now ? `Local (${localZoneName()})` : "Local time",
            },
          ]}
        />
        <div id="date-status" aria-live="polite" className="space-y-2">
          {dateResult?.ok === false && (
            <Alert tone="error">{dateResult.error}</Alert>
          )}
          {dateResult?.ok && (
            <ResultTable
              rows={[
                ["Unix seconds", String(dateToTimestamps(dateResult.date).s)],
                ["Unix milliseconds", String(dateResult.date.getTime())],
                ["UTC (ISO 8601)", dateResult.date.toISOString()],
                [
                  `Local (${localZoneName()})`,
                  now ? formatLocal(dateResult.date) : "",
                ],
              ]}
            />
          )}
        </div>
      </section>
    </div>
  );
}

function NowCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-fg-muted">{label}</p>
      <p
        className="mt-0.5 truncate font-mono text-lg tabular-nums"
        aria-live="off"
      >
        {value}
      </p>
    </div>
  );
}

function ResultTable({ rows }: { rows: [string, string][] }) {
  return (
    <div
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-border"
    >
      <table className="w-full text-left text-sm">
        <tbody>
          {rows
            .filter(([, v]) => v !== "")
            .map(([label, value]) => (
              <tr
                key={label}
                className="border-t border-border first:border-t-0"
              >
                <th
                  scope="row"
                  className="w-48 px-3 py-2 font-normal text-fg-muted"
                >
                  {label}
                </th>
                <td className="px-3 py-2 font-mono text-[13px] break-all">
                  {value}
                </td>
                <td className="w-24 px-2 py-1 text-right">
                  <CopyButton text={value} />
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
