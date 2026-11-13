import { Buffer } from "node:buffer";
import { describe, expect, it } from "vitest";
import {
  bytesToBase64,
  dataUri,
  decodeBase64,
  encodeText,
  toHex,
} from "./base64";

const SAMPLES = [
  "",
  "f",
  "fo",
  "foo",
  "foob",
  "hello world",
  "café ✓ 🚀",
  "??>>",
];

describe("encodeText", () => {
  it("matches Node's Buffer for standard Base64", () => {
    for (const s of SAMPLES) {
      expect(encodeText(s)).toEqual({
        ok: true,
        value: Buffer.from(s, "utf8").toString("base64"),
      });
    }
  });

  it("matches Node's Buffer for unpadded Base64URL", () => {
    for (const s of SAMPLES) {
      expect(encodeText(s, "url", false)).toEqual({
        ok: true,
        value: Buffer.from(s, "utf8").toString("base64url"),
      });
    }
  });

  it("can keep padding in Base64URL", () => {
    expect(encodeText("??>>", "url", true)).toEqual({
      ok: true,
      value: "Pz8-Pg==",
    });
  });

  it("rejects lone surrogates instead of replacing them", () => {
    expect(encodeText("a\uD800b").ok).toBe(false);
    expect(encodeText("\uDC00").ok).toBe(false);
    expect(encodeText("🚀").ok).toBe(true);
  });
});

describe("bytesToBase64", () => {
  it("handles inputs larger than one chunk", () => {
    const bytes = new Uint8Array(100_000).map((_, i) => i % 256);
    expect(bytesToBase64(bytes)).toBe(Buffer.from(bytes).toString("base64"));
  });
});

describe("decodeBase64", () => {
  it("round-trips UTF-8 text in both alphabets", () => {
    for (const s of SAMPLES.filter((x) => x !== "")) {
      const std = decodeBase64(Buffer.from(s).toString("base64"));
      const url = decodeBase64(Buffer.from(s).toString("base64url"));
      expect(std.ok && std.text).toBe(s);
      expect(url.ok && url.text).toBe(s);
    }
  });

  it("detects the alphabet", () => {
    const url = decodeBase64("Pz8-Pg");
    const std = decodeBase64("Pz8+Pg==");
    expect(url.ok && url.variant).toBe("url");
    expect(std.ok && std.variant).toBe("standard");
  });

  it("ignores whitespace and line breaks", () => {
    const r = decodeBase64(" aGVs\nbG8g\r\nd29y bGQ= ");
    expect(r.ok && r.text).toBe("hello world");
  });

  it("returns bytes and null text for binary data", () => {
    const r = decodeBase64("/wD+");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(Array.from(r.bytes)).toEqual([255, 0, 254]);
      expect(r.text).toBeNull();
    }
  });

  it("explains invalid input", () => {
    expect(decodeBase64("")).toEqual({ ok: false, error: "Input is empty." });
    expect(decodeBase64("ab*c")).toMatchObject({
      ok: false,
      error: expect.stringContaining('"*" at character 3'),
    });
    expect(decodeBase64("a+b_")).toMatchObject({
      ok: false,
      error: expect.stringContaining("mixes"),
    });
    expect(decodeBase64("ab=c")).toMatchObject({
      ok: false,
      error: expect.stringContaining("only appear at the end"),
    });
    for (const bad of ["a", "abcde", "QUJD=", "QQ==="]) {
      expect(decodeBase64(bad)).toMatchObject({
        ok: false,
        error: expect.stringContaining("length"),
      });
    }
  });

  it("decodes a JWT segment", () => {
    const r = decodeBase64("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9");
    expect(r.ok && r.text).toBe('{"alg":"HS256","typ":"JWT"}');
  });
});

describe("helpers", () => {
  it("formats hex and truncates", () => {
    expect(toHex(new Uint8Array([0, 15, 255]))).toBe("00 0f ff");
    expect(toHex(new Uint8Array([1, 2, 3]), 2)).toBe("01 02 …");
  });

  it("builds data URIs", () => {
    expect(dataUri("AAAA", "image/png")).toBe("data:image/png;base64,AAAA");
    expect(dataUri("AAAA", "")).toBe(
      "data:application/octet-stream;base64,AAAA",
    );
  });
});

describe("byte order mark", () => {
  it("keeps a leading UTF-8 BOM in the decoded text", () => {
    const r = decodeBase64("77u/aGk=");
    expect(r.ok && r.text).toBe("﻿hi");
    expect(r.ok && Buffer.from(r.text ?? "").toString("base64")).toBe(
      "77u/aGk=",
    );
  });
});
