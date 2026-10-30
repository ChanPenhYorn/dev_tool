"use client";

import { useMemo, useState } from "react";
import { formatColor, parseColor, type Rgba } from "@/lib/tools/flutterColor";
import { Alert, Button, CopyButton } from "../ui";

const EXAMPLE = "#1E88E5";

const hex2 = (n: number) => n.toString(16).padStart(2, "0");

export function FlutterColor() {
  const [input, setInput] = useState("");
  // Opacity from the slider, in percent. Null keeps the input's own alpha.
  const [opacity, setOpacity] = useState<number | null>(null);

  const parsed = useMemo(
    () => (input.trim() === "" ? null : parseColor(input)),
    [input],
  );
  const color = useMemo<Rgba | null>(
    () =>
      parsed?.ok
        ? {
            ...parsed.color,
            a:
              opacity === null
                ? parsed.color.a
                : Math.round((opacity / 100) * 255),
          }
        : null,
    [parsed, opacity],
  );
  const outputs = useMemo(() => (color ? formatColor(color) : []), [color]);
  const alphaPercent = color ? Math.round((color.a / 255) * 100) : 100;

  const setText = (value: string) => {
    setInput(value);
    setOpacity(null);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label htmlFor="color-input" className="text-sm font-medium">
          Colour
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="color-input"
            value={input}
            onChange={(e) => setText(e.target.value)}
            placeholder="#1E88E5, rgb(30 136 229), hsl(208 79% 51%), Color(0xFF1E88E5), teal"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            aria-invalid={parsed?.ok === false || undefined}
            aria-describedby="color-status"
            className={`h-9 min-w-0 flex-1 rounded-md border bg-surface px-3 font-mono text-[13px] ${
              parsed?.ok === false ? "border-danger" : "border-border"
            }`}
          />
          <div className="flex gap-2">
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border bg-surface px-2 text-sm">
              <input
                type="color"
                value={
                  color
                    ? `#${hex2(color.r)}${hex2(color.g)}${hex2(color.b)}`
                    : "#1e88e5"
                }
                onChange={(e) => {
                  const keep = color && color.a !== 255 ? alphaPercent : null;
                  setInput(e.target.value.toUpperCase());
                  setOpacity(keep);
                }}
                className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
              />
              Pick
            </label>
            <Button variant="ghost" onClick={() => setText(EXAMPLE)}>
              Example
            </Button>
            <Button
              variant="ghost"
              onClick={() => setText("")}
              disabled={input === ""}
            >
              Clear
            </Button>
          </div>
        </div>
        <div id="color-status" className="space-y-2">
          {parsed?.ok === false && <Alert tone="error">{parsed.error}</Alert>}
          {parsed?.ok && parsed.warning && opacity === null && (
            <Alert tone="warning">{parsed.warning}</Alert>
          )}
          {parsed?.ok && (
            <p className="text-sm text-fg-muted">Read as {parsed.format}.</p>
          )}
        </div>
      </div>

      {color && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div
            className="h-24 w-full shrink-0 overflow-hidden rounded-lg border border-border sm:w-40"
            style={{
              backgroundImage:
                "conic-gradient(#ccc 25%, #fff 0 50%, #ccc 0 75%, #fff 0)",
              backgroundSize: "16px 16px",
            }}
          >
            <div
              className="h-full w-full"
              style={{
                backgroundColor: `rgb(${color.r} ${color.g} ${color.b} / ${color.a / 255})`,
              }}
              role="img"
              aria-label={`Colour preview, opacity ${alphaPercent}%`}
            />
          </div>
          <div className="flex-1 space-y-1.5">
            <label htmlFor="color-opacity" className="text-sm font-medium">
              Opacity: {alphaPercent}% (alpha {color.a}, 0x
              {hex2(color.a).toUpperCase()})
            </label>
            <input
              id="color-opacity"
              type="range"
              min={0}
              max={100}
              value={alphaPercent}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </div>
        </div>
      )}

      {outputs.length > 0 && (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {outputs.map((o) => (
            <li
              key={o.label}
              className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center"
            >
              <span className="w-56 shrink-0 text-sm text-fg-muted">
                {o.label}
              </span>
              <code className="min-w-0 flex-1 break-all font-mono text-[13px]">
                {o.code}
              </code>
              <CopyButton text={o.code} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
