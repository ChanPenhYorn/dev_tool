"use client";

import { useMemo, useState } from "react";
import { decode, encode, parseUrl, type EncodeMode } from "@/lib/tools/url";
import { Alert, Button, CopyButton, Segmented, TextArea } from "../ui";

const EXAMPLE_TEXT =
  "name=Ada Lovelace&city=Phnom Penh&note=50% off & free shipping ✓";
const EXAMPLE_URL =
  "https://api.example.com/v1/search?q=caf%C3%A9%20near%20me&tags=food&tags=coffee&page=2#results";

const MODE_HELP: Record<EncodeMode, string> = {
  component:
    "encodeURIComponent: escapes everything except A–Z a–z 0–9 - _ . ! ~ * ' ( ). Use for a single query value or path segment.",
  uri: "encodeURI: keeps characters that structure a URL (: / ? # & = etc.). Use for a whole URL that only needs spaces and non-ASCII escaped.",
  form: "application/x-www-form-urlencoded: like a component, but spaces become +. Matches HTML form submissions and URLSearchParams.",
};

export function UrlEncoder() {
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  const [mode, setMode] = useState<EncodeMode>("component");
  const [input, setInput] = useState("");
  const [urlInput, setUrlInput] = useState("");

  const result = useMemo(() => {
    if (input === "") return null;
    return direction === "encode" ? encode(input, mode) : decode(input, mode);
  }, [input, direction, mode]);

  const parsed = useMemo(
    () => (urlInput.trim() ? parseUrl(urlInput) : null),
    [urlInput],
  );
  const output = result?.ok ? result.value : "";

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Segmented
            label="Direction"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "encode", label: "Encode" },
              { value: "decode", label: "Decode" },
            ]}
          />
          <Segmented<EncodeMode>
            label="Mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "component", label: "Component" },
              { value: "uri", label: "Full URI" },
              { value: "form", label: "Form (+)" },
            ]}
          />
        </div>
        <p className="text-sm text-fg-muted">{MODE_HELP[mode]}</p>

        <div className="grid gap-4 lg:grid-cols-2">
          <TextArea
            id="url-input"
            label={direction === "encode" ? "Text to encode" : "Text to decode"}
            value={input}
            onChange={setInput}
            rows={8}
            invalid={result?.ok === false}
            describedBy="url-status"
            placeholder={
              direction === "encode"
                ? "e.g. hello world & more"
                : "e.g. hello%20world%20%26%20more"
            }
            actions={
              <>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setDirection("encode");
                    setInput(EXAMPLE_TEXT);
                  }}
                >
                  Example
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    if (result?.ok) {
                      setInput(result.value);
                      setDirection(
                        direction === "encode" ? "decode" : "encode",
                      );
                    }
                  }}
                  disabled={!result?.ok}
                  title="Use the result as the new input and switch direction"
                >
                  Swap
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
          <TextArea
            id="url-output"
            label="Result"
            value={output}
            readOnly
            rows={8}
            placeholder="The result appears here as you type."
            actions={<CopyButton text={output} />}
          />
        </div>
        <div id="url-status" aria-live="polite">
          {result?.ok === false && <Alert tone="error">{result.error}</Alert>}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">URL parser</h2>
          <p className="text-sm text-fg-muted">
            Split an absolute URL into its components and see each query
            parameter decoded.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="url-parse" className="sr-only">
            URL to parse
          </label>
          <input
            id="url-parse"
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/path?key=value"
            spellCheck={false}
            autoComplete="off"
            className="h-9 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 font-mono text-[13px]"
          />
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setUrlInput(EXAMPLE_URL)}>
              Example
            </Button>
            <Button
              variant="ghost"
              onClick={() => setUrlInput("")}
              disabled={urlInput === ""}
            >
              Clear
            </Button>
          </div>
        </div>
        <div aria-live="polite">
          {parsed?.ok === false && <Alert tone="error">{parsed.error}</Alert>}
          {parsed?.ok && (
            <div className="grid gap-4 lg:grid-cols-2">
              <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 rounded-lg border border-border p-3 text-sm">
                {(
                  [
                    ["Protocol", parsed.url.protocol],
                    ["Username", parsed.url.username],
                    ["Password", parsed.url.password ? "•••• (present)" : ""],
                    ["Host", parsed.url.hostname],
                    ["Port", parsed.url.port || "(default)"],
                    ["Path", parsed.url.pathname],
                    ["Query", parsed.url.search],
                    ["Fragment", parsed.url.hash],
                  ] as const
                )
                  .filter(([, v]) => v !== "")
                  .map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-fg-muted">{k}</dt>
                      <dd className="font-mono text-[13px] break-all">{v}</dd>
                    </div>
                  ))}
              </dl>
              <div
                tabIndex={0}
                className="overflow-x-auto rounded-lg border border-border"
              >
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">
                    Decoded query parameters
                  </caption>
                  <thead className="bg-bg-subtle text-fg-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">
                        Parameter
                      </th>
                      <th scope="col" className="px-3 py-2 font-medium">
                        Decoded value
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.url.params.length === 0 && (
                      <tr>
                        <td colSpan={2} className="px-3 py-2 text-fg-muted">
                          No query parameters.
                        </td>
                      </tr>
                    )}
                    {parsed.url.params.map(([k, v], i) => (
                      <tr key={`${k}-${i}`} className="border-t border-border">
                        <td className="px-3 py-2 font-mono text-[13px] break-all">
                          {k}
                        </td>
                        <td className="px-3 py-2 font-mono text-[13px] break-all">
                          {v}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
