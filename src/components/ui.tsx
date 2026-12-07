"use client";

import { Check, Copy } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { track } from "@/lib/ga";
import { trackOnce, useToolSlug } from "./ToolTracker";

type Variant = "primary" | "secondary" | "ghost";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-accent text-accent-fg hover:opacity-90",
  secondary: "border border-border bg-surface text-fg hover:bg-bg-subtle",
  ghost: "text-fg-muted hover:bg-bg-subtle hover:text-fg",
};

export function Button({
  variant = "secondary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

export function CopyButton({
  text,
  label = "Copy",
}: {
  text: string;
  label?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const slug = useToolSlug();

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      // Only the tool slug is sent; the copied text never is.
      if (slug) {
        track("copy_result", { tool_slug: slug, success: true });
        trackOnce("completed", slug, () =>
          track("tool_completed", { tool_slug: slug, success: true }),
        );
      }
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1800);
  };

  return (
    <Button onClick={copy} disabled={text === ""} aria-live="polite">
      {state === "copied" ? (
        <Check className="h-4 w-4" aria-hidden />
      ) : (
        <Copy className="h-4 w-4" aria-hidden />
      )}
      {state === "copied"
        ? "Copied"
        : state === "failed"
          ? "Copy failed"
          : label}
    </Button>
  );
}

export function TextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  readOnly,
  rows = 14,
  invalid,
  describedBy,
  actions,
}: {
  id: string;
  label: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  rows?: number;
  invalid?: boolean;
  describedBy?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <textarea
        id={id}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        readOnly={readOnly}
        placeholder={placeholder}
        rows={rows}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={`w-full resize-y rounded-lg border bg-surface p-3 font-mono text-[13px] leading-relaxed ${
          invalid ? "border-danger" : "border-border"
        } ${readOnly ? "bg-bg-subtle" : ""}`}
      />
    </div>
  );
}

export function Alert({
  tone,
  id,
  children,
}: {
  tone: "error" | "warning" | "success" | "info";
  id?: string;
  children: ReactNode;
}) {
  const styles = {
    error: "border-danger/40 bg-danger-soft text-danger",
    warning: "border-warn/40 bg-warn-soft text-warn",
    success: "border-ok/40 bg-ok-soft text-ok",
    info: "border-accent/30 bg-accent-soft text-fg",
  }[tone];
  return (
    <div
      id={id}
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg border px-3 py-2 text-sm ${styles}`}
    >
      {children}
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden className="text-sm text-fg-muted">
        {label}
      </span>
      <div className="inline-flex flex-wrap rounded-md border border-border bg-surface p-0.5">
        {options.map((o) => (
          <label
            key={o.value}
            className={`cursor-pointer rounded px-2.5 py-1 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
              value === o.value
                ? "bg-accent text-accent-fg"
                : "text-fg-muted hover:text-fg"
            }`}
          >
            <input
              type="radio"
              className="sr-only"
              name={label}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
