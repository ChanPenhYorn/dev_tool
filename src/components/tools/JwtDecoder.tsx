"use client";

import { AlertTriangle } from "lucide-react";
import { useMemo, useState } from "react";
import {
  CLAIM_DESCRIPTIONS,
  decodeJwt,
  timeStatus,
  type TimeClaims,
} from "@/lib/tools/jwt";
import { relativeTime } from "@/lib/tools/timestamp";
import { Alert, Button, CopyButton, TextArea } from "../ui";
import { formatLocal, useNow } from "../useNow";

// HS256 token signed with a throwaway example secret. It is deliberately
// expired so the expiry display can be seen.
const EXAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEwMjQiLCJuYW1lIjoiQWRhIExvdmVsYWNlIiwiZW1haWwiOiJhZGFAZXhhbXBsZS5jb20iLCJyb2xlcyI6WyJhZG1pbiJdLCJpc3MiOiJodHRwczovL2F1dGguZXhhbXBsZS5jb20iLCJhdWQiOiJhcGkuZXhhbXBsZS5jb20iLCJpYXQiOjE3NjcyMjU2MDAsImV4cCI6MTc2NzIyOTIwMH0.7uKisKOPWZQmulPpw8XJRkDh2NB4cin34lb5mpaxaAI";

export function JwtDecoder() {
  const [input, setInput] = useState("");
  const now = useNow(1000);
  const result = useMemo(
    () => (input.trim() ? decodeJwt(input) : null),
    [input],
  );

  const headerJson = result?.ok
    ? JSON.stringify(result.jwt.header, null, 2)
    : "";
  const payloadJson = result?.ok
    ? typeof result.jwt.payload === "string"
      ? result.jwt.payload
      : JSON.stringify(result.jwt.payload, null, 2)
    : "";

  return (
    <div className="space-y-4">
      <Alert tone="warning">
        <span className="inline-flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            Decoding does <strong>not</strong> verify the signature. Anyone can
            create a token with any contents, so never trust decoded claims
            without verifying the token on your server.
          </span>
        </span>
      </Alert>

      <TextArea
        id="jwt-input"
        label="Encoded token"
        value={input}
        onChange={setInput}
        rows={5}
        invalid={result?.ok === false}
        describedBy="jwt-status"
        placeholder="Paste a JWT (eyJ...). A leading 'Bearer ' is removed automatically."
        actions={
          <>
            <Button variant="ghost" onClick={() => setInput(EXAMPLE)}>
              Example
            </Button>
            <Button
              variant="ghost"
              onClick={() => setInput("")}
              disabled={input === ""}
            >
              Clear
            </Button>
          </>
        }
      />

      <div id="jwt-status" aria-live="polite" className="space-y-2">
        {result === null && (
          <p className="text-sm text-fg-muted">
            Paste a token to see its header and payload.
          </p>
        )}
        {result?.ok === false && <Alert tone="error">{result.error}</Alert>}
        {result?.ok &&
          result.jwt.warnings.map((w) => (
            <Alert key={w} tone="warning">
              {w}
            </Alert>
          ))}
      </div>

      {/* Outside the live region: it re-renders every second. */}
      {result?.ok && result.jwt.claims && now && (
        <TimeSummary claims={result.jwt.claims} now={now} />
      )}

      {result?.ok && (
        <div className="grid gap-4 lg:grid-cols-2">
          <TextArea
            id="jwt-header"
            label="Header"
            value={headerJson}
            readOnly
            rows={6}
            actions={<CopyButton text={headerJson} />}
          />
          <TextArea
            id="jwt-payload"
            label="Payload"
            value={payloadJson}
            readOnly
            rows={12}
            actions={<CopyButton text={payloadJson} />}
          />
        </div>
      )}

      {result?.ok && (
        <ClaimsTable
          header={result.jwt.header}
          payload={result.jwt.payload}
          now={now}
        />
      )}

      {result?.ok && (
        <div className="text-sm">
          <p className="font-medium">Signature (base64url, not verified)</p>
          <p className="mt-1 break-all rounded-lg border border-border bg-bg-subtle p-3 font-mono text-[13px] text-fg-muted">
            {result.jwt.signature || "(empty)"}
          </p>
        </div>
      )}
    </div>
  );
}

function TimeSummary({ claims, now }: { claims: TimeClaims; now: Date }) {
  const status = timeStatus(claims, Math.floor(now.getTime() / 1000));
  switch (status.state) {
    case "expired":
      return (
        <Alert tone="error">
          Expired {relativeTime(new Date(claims.exp! * 1000), now)} (based on
          your device clock).
        </Alert>
      );
    case "not-yet-valid":
      return (
        <Alert tone="warning">
          Not valid yet: the &quot;nbf&quot; time is{" "}
          {relativeTime(new Date(claims.nbf! * 1000), now)}.
        </Alert>
      );
    case "valid-time":
      return (
        <Alert tone="info">
          Within its validity window; expires{" "}
          {relativeTime(new Date(claims.exp! * 1000), now)}. This is a time
          check only, not proof the token is genuine.
        </Alert>
      );
    case "no-expiry":
      return (
        <Alert tone="info">
          This token has no &quot;exp&quot; claim, so it does not expire by
          itself.
        </Alert>
      );
  }
}

function ClaimsTable({
  header,
  payload,
  now,
}: {
  header: Record<string, unknown>;
  payload: unknown;
  now: Date | null;
}) {
  const rows: { source: string; key: string; value: unknown }[] = [
    ...Object.entries(header).map(([key, value]) => ({
      source: "Header",
      key,
      value,
    })),
    ...(payload && typeof payload === "object" && !Array.isArray(payload)
      ? Object.entries(payload).map(([key, value]) => ({
          source: "Payload",
          key,
          value,
        }))
      : []),
  ];

  return (
    <div
      tabIndex={0}
      className="overflow-x-auto rounded-lg border border-border"
    >
      <table className="w-full min-w-[36rem] text-left text-sm">
        <caption className="sr-only">
          Decoded header parameters and payload claims
        </caption>
        <thead className="bg-bg-subtle text-fg-muted">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">
              Claim
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Value
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Meaning
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const isTime =
              r.source === "Payload" &&
              ["exp", "nbf", "iat"].includes(r.key) &&
              typeof r.value === "number";
            const date = isTime ? new Date((r.value as number) * 1000) : null;
            return (
              <tr
                key={`${r.source}-${r.key}`}
                className="border-t border-border align-top"
              >
                <td className="px-3 py-2 font-mono text-[13px]">
                  {r.key}
                  <span className="ml-2 text-xs text-fg-muted">{r.source}</span>
                </td>
                <td className="px-3 py-2 font-mono text-[13px] break-all">
                  {typeof r.value === "string"
                    ? r.value
                    : JSON.stringify(r.value)}
                  {date && !Number.isNaN(date.getTime()) && (
                    <span className="mt-1 block font-sans text-xs text-fg-muted">
                      {date.toISOString().replace(".000Z", "Z")} UTC
                      {now && (
                        <>
                          {" · "}
                          {formatLocal(date)} · {relativeTime(date, now)}
                        </>
                      )}
                    </span>
                  )}
                </td>
                <td className="px-3 py-2 text-fg-muted">
                  {CLAIM_DESCRIPTIONS[r.key] ?? "Custom claim"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
