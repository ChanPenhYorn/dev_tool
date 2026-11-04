import { describe, expect, it } from "vitest";
import { setHandoff, takeHandoff } from "./handoff";

describe("handoff", () => {
  it("returns queued text once, then nothing", () => {
    setHandoff("json-to-dart", '{"a":1}');
    expect(takeHandoff("json-to-dart")).toBe('{"a":1}');
    expect(takeHandoff("json-to-dart")).toBeNull();
  });

  it("keeps targets separate and keeps the latest text", () => {
    setHandoff("json-diff", "first");
    setHandoff("json-diff", "second");
    expect(takeHandoff("json-to-dart")).toBeNull();
    expect(takeHandoff("json-diff")).toBe("second");
  });

  it("passes an empty string through", () => {
    setHandoff("json-to-dart", "");
    expect(takeHandoff("json-to-dart")).toBe("");
  });
});
