"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  bytesToBase64,
  dataUri,
  decodeBase64,
  encodeText,
  toHex,
  type Base64Variant,
} from "@/lib/tools/base64";
import { Alert, Button, CopyButton, Segmented, TextArea } from "../ui";

const EXAMPLE_TEXT = '{"user":"Ada","city":"Phnom Penh","ok":true} ✓';

/** Files above this size are still encoded, but with a warning. */
const LARGE_FILE_BYTES = 5 * 1024 * 1024;

interface FileData {
  name: string;
  type: string;
  bytes: Uint8Array;
}

export function Base64Tool() {
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  const [variant, setVariant] = useState<Base64Variant>("standard");
  const [padding, setPadding] = useState(true);
  const [input, setInput] = useState("");
  const [file, setFile] = useState<FileData | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const encoded = useMemo(
    () =>
      direction === "encode" && input !== ""
        ? encodeText(input, variant, padding)
        : null,
    [direction, input, variant, padding],
  );
  const decoded = useMemo(
    () =>
      direction === "decode" && input.trim() !== ""
        ? decodeBase64(input)
        : null,
    [direction, input],
  );

  const output = encoded?.ok
    ? encoded.value
    : decoded?.ok
      ? (decoded.text ?? toHex(decoded.bytes, 4096))
      : "";
  const error =
    encoded?.ok === false
      ? encoded.error
      : decoded?.ok === false
        ? decoded.error
        : null;
  const fileBase64 = useMemo(
    () => (file ? bytesToBase64(file.bytes, variant, padding) : ""),
    [file, variant, padding],
  );
  // Data URIs require standard, padded Base64 whatever the settings are.
  const fileDataUri = useMemo(
    () => (file ? dataUri(bytesToBase64(file.bytes), file.type) : ""),
    [file],
  );
  const looksLikeJwt =
    direction === "decode" && /^[\w-]+\.[\w-]+\.[\w-]*$/.test(input.trim());

  async function readFile(f: File) {
    setFileError(null);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      setFile({ name: f.name, type: f.type, bytes });
    } catch {
      setFile(null);
      setFileError("The file could not be read.");
    }
  }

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
          <Segmented<Base64Variant>
            label="Alphabet"
            value={variant}
            onChange={setVariant}
            options={[
              { value: "standard", label: "Standard" },
              { value: "url", label: "URL-safe" },
            ]}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={padding}
              onChange={(e) => setPadding(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Padding (=)
          </label>
        </div>
        <p className="text-sm text-fg-muted">
          {direction === "encode"
            ? "Text is encoded as UTF-8 first. URL-safe uses - and _ instead of + and /, as in JWTs."
            : "Standard and URL-safe input are detected automatically. Whitespace and missing padding are accepted. The alphabet and padding options apply to encoding and to files."}
        </p>

        <div className="grid gap-4 lg:grid-cols-2">
          <TextArea
            id="b64-input"
            label={
              direction === "encode" ? "Text to encode" : "Base64 to decode"
            }
            value={input}
            onChange={setInput}
            rows={8}
            invalid={error !== null}
            describedBy="b64-status"
            placeholder={
              direction === "encode"
                ? "e.g. hello world"
                : "e.g. aGVsbG8gd29ybGQ="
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
                    setInput(output);
                    setDirection(direction === "encode" ? "decode" : "encode");
                  }}
                  disabled={
                    output === "" || (decoded?.ok === true && !decoded.text)
                  }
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
            id="b64-output"
            label={
              decoded?.ok && decoded.text === null
                ? "Result (binary, shown as hex)"
                : "Result"
            }
            value={output}
            readOnly
            rows={8}
            placeholder="The result appears here as you type."
            actions={<CopyButton text={output} />}
          />
        </div>
        <div id="b64-status" aria-live="polite" className="space-y-2">
          {error && <Alert tone="error">{error}</Alert>}
          {decoded?.ok && (
            <Alert tone={decoded.text === null ? "warning" : "success"}>
              Decoded {decoded.bytes.length}{" "}
              {decoded.bytes.length === 1 ? "byte" : "bytes"} (
              {decoded.variant === "url" ? "URL-safe" : "standard"} alphabet)
              {decoded.text === null &&
                ". The bytes are not valid UTF-8 text, so they are shown as hex"}
              .
            </Alert>
          )}
          {looksLikeJwt && (
            <Alert tone="info">
              This looks like a JWT. Decode each part separately, or use the{" "}
              <Link href="/tools/jwt-decoder/">JWT decoder</Link>, which also
              shows the claims and expiry.
            </Alert>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">File to Base64</h2>
          <p className="text-sm text-fg-muted">
            Encode an image or any other file, for example to embed it as a data
            URI. The file is read in your browser and is not uploaded. The
            alphabet and padding settings above apply.
          </p>
        </div>
        <input
          type="file"
          aria-label="Choose a file to encode"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void readFile(f);
          }}
          className="block text-sm file:mr-3 file:rounded-md file:border file:border-border file:bg-surface file:px-3 file:py-1.5 file:text-sm"
        />
        {fileError && <Alert tone="error">{fileError}</Alert>}
        {file && (
          <div className="space-y-3">
            <p className="text-sm text-fg-muted">
              {file.name} · {file.type || "unknown type"} ·{" "}
              {file.bytes.length.toLocaleString("en-US")} bytes →{" "}
              {fileBase64.length.toLocaleString("en-US")} characters
            </p>
            {file.bytes.length > LARGE_FILE_BYTES && (
              <Alert tone="warning">
                Large files make very long Base64 strings, about a third larger
                than the file. Data URIs this size slow pages down.
              </Alert>
            )}
            <div className="grid gap-4 lg:grid-cols-2">
              <TextArea
                id="b64-file"
                label="Base64"
                value={fileBase64}
                readOnly
                rows={6}
                actions={<CopyButton text={fileBase64} />}
              />
              <TextArea
                id="b64-datauri"
                label="Data URI"
                value={fileDataUri}
                readOnly
                rows={6}
                actions={<CopyButton text={fileDataUri} />}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
