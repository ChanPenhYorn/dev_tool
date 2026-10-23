// Minimal strict JSON scanner (RFC 8259) used only after JSON.parse fails,
// to report a precise, browser-independent error location and message.

export interface LocatedError {
  offset: number;
  message: string;
}

class ScanError extends Error {
  constructor(
    message: string,
    readonly offset: number,
  ) {
    super(message);
  }
}

export function locateJsonError(input: string): LocatedError | null {
  let i = 0;
  const n = input.length;

  const describe = (pos: number) => {
    if (pos >= n) return "end of input";
    const ch = input[pos];
    if (ch === "\n") return "a line break";
    if (ch === "'") return "a single quote (JSON strings need double quotes)";
    return `"${ch}"`;
  };
  const fail = (expected: string, pos = i): never => {
    throw new ScanError(
      `Expected ${expected} but found ${describe(pos)}.`,
      pos,
    );
  };
  const ws = () => {
    while (
      i < n &&
      (input[i] === " " ||
        input[i] === "\t" ||
        input[i] === "\n" ||
        input[i] === "\r")
    )
      i++;
  };

  const string = () => {
    i++; // opening quote
    while (i < n) {
      const c = input.charCodeAt(i);
      if (c === 34) {
        i++;
        return;
      }
      if (c === 92) {
        const e = input[i + 1];
        if (e === "u") {
          if (!/^[0-9a-fA-F]{4}$/.test(input.slice(i + 2, i + 6))) {
            throw new ScanError(
              "Invalid \\u escape: expected four hex digits.",
              i,
            );
          }
          i += 6;
        } else if (e !== undefined && '"\\/bfnrt'.includes(e)) {
          i += 2;
        } else {
          throw new ScanError(
            `Invalid escape sequence "\\${e ?? ""}" in string.`,
            i,
          );
        }
        continue;
      }
      if (c < 0x20) {
        throw new ScanError(
          "Unescaped control character (such as a raw line break or tab) inside a string.",
          i,
        );
      }
      i++;
    }
    throw new ScanError(
      "Unterminated string: missing closing double quote.",
      n,
    );
  };

  const number = () => {
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(
      input.slice(i, i + 400),
    );
    if (!m) fail("a number");
    i += m![0].length;
    if (i < n && /[0-9.eE]/.test(input[i])) {
      throw new ScanError(
        "Malformed number (leading zeros, a trailing dot and similar forms are not allowed).",
        i,
      );
    }
  };

  const literal = (word: string) => {
    if (input.startsWith(word, i)) i += word.length;
    else fail("a value");
  };

  const value = (depth: number): void => {
    if (depth > 5000) throw new ScanError("Nesting is too deep to analyse.", i);
    ws();
    const ch = input[i];
    if (ch === "{") {
      i++;
      ws();
      if (input[i] === "}") {
        i++;
        return;
      }
      for (;;) {
        ws();
        if (input[i] !== '"') {
          if (input[i] === "}")
            throw new ScanError("Trailing comma before closing brace.", i);
          fail("a double-quoted property name");
        }
        string();
        ws();
        if (input[i] !== ":") fail('":" after property name');
        i++;
        value(depth + 1);
        ws();
        if (input[i] === ",") {
          i++;
          continue;
        }
        if (input[i] === "}") {
          i++;
          return;
        }
        fail('"," or "}" after property value');
      }
    }
    if (ch === "[") {
      i++;
      ws();
      if (input[i] === "]") {
        i++;
        return;
      }
      for (;;) {
        ws();
        if (input[i] === "]")
          throw new ScanError("Trailing comma before closing bracket.", i);
        value(depth + 1);
        ws();
        if (input[i] === ",") {
          i++;
          continue;
        }
        if (input[i] === "]") {
          i++;
          return;
        }
        fail('"," or "]" after array element');
      }
    }
    if (ch === '"') return string();
    if (ch === "-" || (ch >= "0" && ch <= "9")) return number();
    if (ch === "t") return literal("true");
    if (ch === "f") return literal("false");
    if (ch === "n") return literal("null");
    fail("a value");
  };

  try {
    value(0);
    ws();
    if (i < n) fail("end of input after the top-level value");
    return null;
  } catch (err) {
    if (err instanceof ScanError)
      return { offset: err.offset, message: err.message };
    return null;
  }
}
