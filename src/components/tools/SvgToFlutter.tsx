"use client";

import { useMemo, useState } from "react";
import { svgToFlutter } from "@/lib/tools/svgToFlutter";
import { Alert, Button, CopyButton, TextArea } from "../ui";

const EXAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
  <rect x="4" y="4" width="40" height="40" rx="8" fill="#1E88E5"/>
  <path d="M14 25L21 32L35 17" stroke="white" stroke-width="4"
        stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/** Larger files are still converted, but slowly and with huge output. */
const MAX_FILE_BYTES = 2 * 1024 * 1024;

export function SvgToFlutter() {
  const [input, setInput] = useState("");
  const [className, setClassName] = useState("IconPainter");
  const [precision, setPrecision] = useState(2);
  const [fileError, setFileError] = useState<string | null>(null);

  const result = useMemo(
    () =>
      input.trim() === ""
        ? null
        : svgToFlutter(input, { className, precision }),
    [input, className, precision],
  );

  // The original is shown through <img>, where scripts never run.
  const previewSrc = useMemo(() => {
    const text = input.trim();
    if (!result?.ok) return null;
    const svg = text.startsWith("<")
      ? text
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${result.viewBox.join(" ")}"><path d="${text.replace(/"/g, "")}"/></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, [input, result]);

  async function readFile(f: File) {
    setFileError(null);
    if (f.size > MAX_FILE_BYTES) {
      setFileError(
        "This file is larger than 2 MB. Simplify it in your editor first.",
      );
      return;
    }
    try {
      setInput(await f.text());
    } catch {
      setFileError("The file could not be read.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Class name
          <input
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            className="h-9 w-48 rounded-md border border-border bg-surface px-3 font-mono text-[13px]"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Decimals
          <select
            value={precision}
            onChange={(e) => setPrecision(Number(e.target.value))}
            className="h-9 rounded-md border border-border bg-surface px-2 text-sm"
          >
            {[0, 1, 2, 3, 4].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <input
          type="file"
          accept=".svg,image/svg+xml"
          aria-label="Open an SVG file"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void readFile(f);
          }}
          className="block text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-surface file:px-3 file:py-1.5 file:text-sm"
        />
      </div>
      {className !== "" && !/^[A-Z][A-Za-z0-9_]*$/.test(className) && (
        <Alert tone="warning">
          A Dart class name starts with a capital letter and uses only letters,
          digits and _. SvgPainter is used instead.
        </Alert>
      )}
      {fileError && <Alert tone="error">{fileError}</Alert>}

      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea
          id="svg-input"
          label="SVG markup or path data"
          value={input}
          onChange={setInput}
          placeholder={'<svg viewBox="0 0 24 24">…</svg>  or  M12 2L2 22h20z'}
          invalid={result?.ok === false}
          describedBy="svg-status"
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
        <TextArea
          id="dart-output"
          label="Flutter CustomPainter"
          value={result?.ok ? result.code : ""}
          readOnly
          actions={<CopyButton text={result?.ok ? result.code : ""} />}
        />
      </div>

      <div id="svg-status" className="space-y-2">
        {result?.ok === false && <Alert tone="error">{result.error}</Alert>}
        {result?.ok && (
          <p className="text-sm text-fg-muted">
            {result.shapeCount} {result.shapeCount === 1 ? "shape" : "shapes"} ·
            viewBox {result.viewBox.map((n) => +n.toFixed(3)).join(" ")}
          </p>
        )}
        {result?.ok && result.warnings.length > 0 && (
          <Alert tone="warning">
            <ul className="list-disc space-y-1 pl-4">
              {result.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </Alert>
        )}
      </div>

      {previewSrc && (
        <figure className="space-y-2">
          <div
            className="flex h-48 items-center justify-center rounded-lg border border-border p-3"
            style={{
              backgroundImage:
                "conic-gradient(#ddd 25%, #fff 0 50%, #ddd 0 75%, #fff 0)",
              backgroundSize: "16px 16px",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewSrc}
              alt="Preview of the SVG as your browser draws it"
              className="h-full w-full object-contain"
            />
          </div>
          <figcaption className="text-sm text-fg-muted">
            Your SVG as the browser draws it, for comparison. Features listed in
            the warnings appear here but not in the Flutter code.
          </figcaption>
        </figure>
      )}
    </div>
  );
}
