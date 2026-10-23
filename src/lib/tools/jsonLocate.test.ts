import { describe, expect, it } from "vitest";
import { locateJsonError } from "./jsonLocate";

const cases: [string, number, RegExp][] = [
  ['{"a":1,}', 7, /Trailing comma/],
  ["[1,2,]", 5, /Trailing comma/],
  ["{'a':1}", 1, /single quote/],
  ['{"a" 1}', 5, /":" after property name/],
  ['{"a":1 "b":2}', 7, /"," or "}"/],
  ["[1 2]", 3, /"," or "]"/],
  ['{"a":"x', 7, /Unterminated string/],
  ['"a\\qb"', 2, /Invalid escape/],
  ['"\\u12"', 1, /\\u escape/],
  ['"line\nbreak"', 5, /control character/],
  ["01", 1, /Malformed number/],
  ["1.", 1, /Malformed number/],
  ["{a:1}", 1, /property name/],
  ["tru", 0, /a value/],
  ["undefined", 0, /a value/],
  ["{} {}", 3, /end of input/],
  ["", 0, /a value/],
  ["[1,2", 4, /end of input/],
];

describe("locateJsonError", () => {
  it.each(cases)("%j -> offset %i", (input, offset, message) => {
    const res = locateJsonError(input);
    expect(res).not.toBeNull();
    expect(res!.offset).toBe(offset);
    expect(res!.message).toMatch(message);
  });

  it("accepts valid JSON", () => {
    for (const ok of [
      '{"a":[1,-2.5e3,true,false,null,"\\u00e9\\n"]}',
      " [ ] ",
      "0",
      '"x"',
      "-0.1E+2",
    ]) {
      expect(locateJsonError(ok)).toBeNull();
      expect(() => JSON.parse(ok)).not.toThrow();
    }
  });
});
