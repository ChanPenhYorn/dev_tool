import { describe, expect, it } from "vitest";
import { decode, encode, findMalformedEscape, parseUrl } from "./url";

describe("encode", () => {
  it("encodes components, full URIs and form values differently", () => {
    const input = "a b&c=d/é?";
    expect(encode(input, "component")).toEqual({
      ok: true,
      value: "a%20b%26c%3Dd%2F%C3%A9%3F",
    });
    expect(encode(input, "uri")).toEqual({
      ok: true,
      value: "a%20b&c=d/%C3%A9?",
    });
    expect(encode(input, "form")).toEqual({
      ok: true,
      value: "a+b%26c%3Dd%2F%C3%A9%3F",
    });
  });

  it("encodes emoji as multi-byte UTF-8", () => {
    expect(encode("👋", "component")).toEqual({
      ok: true,
      value: "%F0%9F%91%8B",
    });
  });

  it("reports lone surrogates", () => {
    expect(encode("\uD800", "component").ok).toBe(false);
  });
});

describe("decode", () => {
  it("round-trips each mode", () => {
    for (const mode of ["component", "uri", "form"] as const) {
      const input = "hello world/ü?x=1&y=2";
      const enc = encode(input, mode);
      expect(enc.ok && decode(enc.value, mode)).toEqual({
        ok: true,
        value: input,
      });
    }
  });

  it("only converts + to space in form mode", () => {
    expect(decode("a+b", "component")).toEqual({ ok: true, value: "a+b" });
    expect(decode("a+b", "form")).toEqual({ ok: true, value: "a b" });
  });

  it("explains malformed sequences", () => {
    const res = decode("100%25 ok %zz", "component");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error).toContain("%zz");
    expect(decode("%E0%A4%A", "component").ok).toBe(false);
  });
});

describe("findMalformedEscape", () => {
  it("locates invalid UTF-8 byte sequences", () => {
    expect(findMalformedEscape("ok %C3%A9 %C3 end")).toEqual({
      index: 10,
      snippet: "%C3",
    });
    expect(findMalformedEscape("%41%42")).toBeNull();
  });
});

describe("parseUrl", () => {
  it("splits a URL into parts and decoded query parameters", () => {
    const res = parseUrl(
      "https://user:pw@example.com:8080/a/b?q=hello%20world&tag=x&tag=y#top",
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.url.hostname).toBe("example.com");
      expect(res.url.port).toBe("8080");
      expect(res.url.username).toBe("user");
      expect(res.url.hash).toBe("#top");
      expect(res.url.params).toEqual([
        ["q", "hello world"],
        ["tag", "x"],
        ["tag", "y"],
      ]);
    }
  });

  it("rejects relative or empty input", () => {
    expect(parseUrl("/path?x=1").ok).toBe(false);
    expect(parseUrl("").ok).toBe(false);
  });
});

describe("form encoding of lone surrogates", () => {
  it("reports an error like the other modes", () => {
    expect(encode("a\uD800b", "form").ok).toBe(false);
    expect(encode("a😀b", "form")).toEqual({
      ok: true,
      value: "a%F0%9F%98%80b",
    });
  });
});
