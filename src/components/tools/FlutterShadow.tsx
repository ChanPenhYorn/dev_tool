"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Rgba } from "@/lib/tools/flutterColor";
import {
  boxDecorationDart,
  ELEVATION_SHADOWS,
  parseCssBoxShadow,
  previewLayers,
  type ShadowLayer,
} from "@/lib/tools/flutterShadow";
import { Alert, Button, CopyButton, TextArea } from "../ui";

const DEFAULT_LAYER: ShadowLayer = {
  x: 0,
  y: 4,
  blur: 12,
  spread: 0,
  color: { r: 0, g: 0, b: 0, a: 64 },
};

const hex2 = (n: number) => n.toString(16).padStart(2, "0");
const toHex = (c: Rgba) => `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`;
const fromHex = (hex: string, a: number): Rgba => ({
  r: parseInt(hex.slice(1, 3), 16),
  g: parseInt(hex.slice(3, 5), 16),
  b: parseInt(hex.slice(5, 7), 16),
  a,
});
const rgba = (c: Rgba) => `rgb(${c.r} ${c.g} ${c.b} / ${c.a / 255})`;

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-fg-muted">
      {label}
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const v = Number(e.target.value);
          if (Number.isFinite(v)) onChange(v);
        }}
        className="h-8 w-20 rounded-md border border-border bg-surface px-2 font-mono text-[13px] text-fg"
      />
    </label>
  );
}

function ColorField({
  label,
  color,
  onChange,
}: {
  label: string;
  color: Rgba;
  onChange: (c: Rgba) => void;
}) {
  const percent = Math.round((color.a / 255) * 100);
  return (
    <div className="flex items-end gap-2">
      <label className="flex flex-col gap-1 text-xs text-fg-muted">
        {label}
        <input
          type="color"
          value={toHex(color)}
          onChange={(e) => onChange(fromHex(e.target.value, color.a))}
          className="h-8 w-12 cursor-pointer rounded-md border border-border bg-surface p-0.5"
        />
      </label>
      <NumberField
        label="Opacity %"
        value={percent}
        min={0}
        max={100}
        onChange={(p) =>
          onChange({
            ...color,
            a: Math.round((Math.min(100, Math.max(0, p)) / 100) * 255),
          })
        }
      />
    </div>
  );
}

export function FlutterShadow() {
  const [width, setWidth] = useState(160);
  const [height, setHeight] = useState(100);
  const [radius, setRadius] = useState(12);
  const [boxColor, setBoxColor] = useState<Rgba>({
    r: 255,
    g: 255,
    b: 255,
    a: 255,
  });
  const [layers, setLayers] = useState<ShadowLayer[]>([DEFAULT_LAYER]);
  // Set while the layers are an untouched Material elevation preset.
  const [elevation, setElevation] = useState<number | null>(null);
  const [css, setCss] = useState("");
  const [cssResult, setCssResult] = useState<
    { error: string } | { warnings: string[] } | null
  >(null);

  const spec = { width, height, radius, color: boxColor, shadows: layers };
  const code = boxDecorationDart(spec, elevation ?? undefined);
  const preview = previewLayers(spec);

  const updateLayer = (i: number, patch: Partial<ShadowLayer>) => {
    setElevation(null);
    setLayers((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  };

  const importCss = () => {
    const r = parseCssBoxShadow(css);
    if (!r.ok) {
      setCssResult({ error: r.error });
      return;
    }
    setElevation(null);
    setLayers(r.layers);
    setCssResult({ warnings: r.warnings });
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-5">
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Box</legend>
            <div className="flex flex-wrap items-end gap-3">
              <NumberField
                label="Width"
                value={width}
                min={1}
                max={400}
                onChange={setWidth}
              />
              <NumberField
                label="Height"
                value={height}
                min={1}
                max={400}
                onChange={setHeight}
              />
              <NumberField
                label="Corner radius"
                value={radius}
                min={0}
                max={200}
                onChange={setRadius}
              />
              <ColorField
                label="Colour"
                color={boxColor}
                onChange={setBoxColor}
              />
            </div>
          </fieldset>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Material elevation preset
            <select
              value={elevation ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "") {
                  setElevation(null);
                  return;
                }
                const n = Number(v);
                setElevation(n);
                setLayers(ELEVATION_SHADOWS[n]);
              }}
              className="h-9 w-56 rounded-md border border-border bg-surface px-2 text-sm"
            >
              <option value="">Custom shadows</option>
              {Object.keys(ELEVATION_SHADOWS).map((e) => (
                <option key={e} value={e}>
                  kElevationToShadow[{e}]
                </option>
              ))}
            </select>
          </label>

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">Shadows</legend>
            {layers.map((l, i) => (
              <div
                key={i}
                className="flex flex-wrap items-end gap-3 rounded-lg border border-border p-3"
              >
                <NumberField
                  label="X"
                  value={l.x}
                  min={-100}
                  max={100}
                  onChange={(x) => updateLayer(i, { x })}
                />
                <NumberField
                  label="Y"
                  value={l.y}
                  min={-100}
                  max={100}
                  onChange={(y) => updateLayer(i, { y })}
                />
                <NumberField
                  label="blurRadius"
                  value={+l.blur.toFixed(2)}
                  min={0}
                  max={200}
                  step={0.5}
                  onChange={(blur) =>
                    updateLayer(i, { blur: Math.max(0, blur) })
                  }
                />
                <NumberField
                  label="spreadRadius"
                  value={l.spread}
                  min={-100}
                  max={100}
                  onChange={(spread) => updateLayer(i, { spread })}
                />
                <ColorField
                  label="Colour"
                  color={l.color}
                  onChange={(color) => updateLayer(i, { color })}
                />
                <Button
                  variant="ghost"
                  aria-label={`Remove shadow ${i + 1}`}
                  onClick={() => {
                    setElevation(null);
                    setLayers((ls) => ls.filter((_, j) => j !== i));
                  }}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            ))}
            <Button
              onClick={() => {
                setElevation(null);
                setLayers((ls) => [...ls, DEFAULT_LAYER]);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden />
              Add shadow
            </Button>
          </fieldset>
        </div>

        <div className="space-y-4">
          <div
            className="flex h-80 items-center justify-center overflow-hidden rounded-lg border border-border bg-white"
            role="img"
            aria-label="Preview of the box and its shadows, drawn the way Flutter paints them"
          >
            <div className="relative" style={{ width, height }}>
              {preview.map((l, i) => (
                <div
                  key={i}
                  className="absolute"
                  style={{
                    left: l.left,
                    top: l.top,
                    width: l.width,
                    height: l.height,
                    borderRadius: l.radius,
                    background: rgba(l.color),
                    filter: l.sigma > 0 ? `blur(${l.sigma}px)` : undefined,
                  }}
                />
              ))}
              <div
                className="absolute inset-0"
                style={{ borderRadius: radius, background: rgba(boxColor) }}
              />
            </div>
          </div>
          <TextArea
            id="shadow-dart"
            label="Flutter code"
            value={code}
            readOnly
            rows={12}
            actions={<CopyButton text={code} />}
          />
        </div>
      </div>

      <section aria-labelledby="css-import" className="space-y-3">
        <h2 id="css-import" className="text-lg font-semibold">
          Convert CSS box-shadow
        </h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="css-input" className="sr-only">
            CSS box-shadow
          </label>
          <input
            id="css-input"
            value={css}
            onChange={(e) => setCss(e.target.value)}
            placeholder="box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);"
            spellCheck={false}
            autoComplete="off"
            className="h-9 min-w-0 flex-1 rounded-md border border-border bg-surface px-3 font-mono text-[13px]"
          />
          <Button
            variant="primary"
            onClick={importCss}
            disabled={css.trim() === ""}
          >
            Convert
          </Button>
        </div>
        {cssResult && "error" in cssResult && (
          <Alert tone="error">{cssResult.error}</Alert>
        )}
        {cssResult && "warnings" in cssResult && (
          <Alert tone={cssResult.warnings.length ? "warning" : "success"}>
            {cssResult.warnings.length ? (
              <ul className="list-disc space-y-1 pl-4">
                {cssResult.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            ) : (
              "Converted. The shadows above now match the CSS, with blur converted to Flutter's blurRadius."
            )}
          </Alert>
        )}
      </section>
    </div>
  );
}
