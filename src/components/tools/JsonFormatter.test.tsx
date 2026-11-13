import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { takeHandoff } from "@/lib/handoff";
import { PREFS_PREFIX } from "@/lib/prefs";
import { JsonFormatter, JsonFormatterWithExample } from "./JsonFormatter";

const push = vi.fn();
const getSearchParam = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => ({ get: getSearchParam }),
}));

beforeEach(() => {
  localStorage.clear();
  push.mockClear();
});

describe("JsonFormatter chaining and settings", () => {
  it("sends the original text to JSON to Dart, not the reformatted output", async () => {
    const user = userEvent.setup();
    render(<JsonFormatter />);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste('{"price": 1.0}');
    await user.click(
      screen.getByRole("button", { name: /Generate Dart model/ }),
    );
    expect(push).toHaveBeenCalledWith("/tools/json-to-dart/");
    expect(takeHandoff("json-to-dart")).toBe('{"price": 1.0}');
  });

  it("sends the original text to the JSON Schema generator", async () => {
    const user = userEvent.setup();
    render(<JsonFormatter />);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste('{"price": 1.0}');
    await user.click(
      screen.getByRole("button", { name: /Generate JSON Schema/ }),
    );
    expect(push).toHaveBeenCalledWith("/tools/json-to-json-schema/");
    expect(takeHandoff("json-to-json-schema")).toBe('{"price": 1.0}');
    expect(takeHandoff("json-to-dart")).toBeNull();
  });

  it("sends the input to JSON diff", async () => {
    const user = userEvent.setup();
    render(<JsonFormatter />);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste("[1,2]");
    await user.click(
      screen.getByRole("button", { name: /Compare with another JSON/ }),
    );
    expect(push).toHaveBeenCalledWith("/tools/json-diff/");
    expect(takeHandoff("json-diff")).toBe("[1,2]");
  });

  it("remembers settings but never the input", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<JsonFormatter />);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste('{"secret":"value"}');
    await user.click(screen.getByLabelText("4 spaces"));
    const stored = localStorage.getItem(PREFS_PREFIX + "json-formatter");
    expect(stored).toContain('"indent":4');
    expect(stored).not.toContain("secret");
    unmount();

    render(<JsonFormatter />);
    expect(
      (screen.getByLabelText("4 spaces") as HTMLInputElement).checked,
    ).toBe(true);
    expect(
      (screen.getByLabelText("JSON input") as HTMLTextAreaElement).value,
    ).toBe("");
  });
});

describe("JsonFormatter", () => {
  it("formats valid input and reports stats", async () => {
    const user = userEvent.setup();
    render(<JsonFormatter />);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste('{"b":1,"a":[true]}');
    expect((screen.getByLabelText("Result") as HTMLTextAreaElement).value).toBe(
      '{\n  "b": 1,\n  "a": [\n    true\n  ]\n}',
    );
    expect(
      screen.getByText(/Valid JSON · 1 object · 1 array · 2 keys/),
    ).toBeTruthy();
  });

  it("shows the error location and clears output for invalid input", async () => {
    const user = userEvent.setup();
    render(<JsonFormatter />);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste('{"a": 1,}');
    expect(screen.getByRole("alert").textContent).toContain("line 1, column 9");
    expect((screen.getByLabelText("Result") as HTMLTextAreaElement).value).toBe(
      "",
    );
  });

  it("minifies and resets", async () => {
    const user = userEvent.setup();
    render(<JsonFormatter />);
    await user.click(screen.getByRole("button", { name: "Example" }));
    await user.click(screen.getByLabelText("Minified"));
    expect(
      (screen.getByLabelText("Result") as HTMLTextAreaElement).value,
    ).not.toContain("\n");
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(
      (screen.getByLabelText("JSON input") as HTMLTextAreaElement).value,
    ).toBe("");
  });
});

describe("JsonFormatter repair", () => {
  it("loads the linked Flutter sample and hands the repaired JSON to Dart", async () => {
    getSearchParam.mockReturnValueOnce("flutter-map");
    const user = userEvent.setup();
    render(<JsonFormatterWithExample />);
    expect(getSearchParam).toHaveBeenCalledWith("example");
    expect(screen.getByRole("alert").textContent).toContain("Invalid JSON");
    await user.click(screen.getByRole("button", { name: /Try to repair/ }));
    await user.click(
      screen.getByRole("button", { name: /Generate Dart model/ }),
    );
    expect(push).toHaveBeenCalledWith("/tools/json-to-dart/");
    expect(JSON.parse(takeHandoff("json-to-dart")!)).toMatchObject({
      userId: 1024,
      roles: ["admin", "editor"],
      lastLogin: null,
    });
  });

  it("repairs Flutter map output, explains it, and can undo", async () => {
    const user = userEvent.setup();
    render(<JsonFormatter />);
    await user.click(screen.getByRole("button", { name: "Broken example" }));
    const input = screen.getByLabelText("JSON input") as HTMLTextAreaElement;
    const original = input.value;
    await user.click(screen.getByRole("button", { name: /Try to repair/ }));
    expect(JSON.parse(input.value)).toMatchObject({
      userId: 1024,
      name: "Ada Lovelace",
      roles: ["admin", "editor"],
    });
    expect(screen.getByText(/Dart\/Flutter map/)).toBeTruthy();
    expect(screen.getByText(/Removed the text "Body"/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Undo/ }));
    expect(input.value).toBe(original);
  });

  it("shows a message when repair is impossible", async () => {
    const user = userEvent.setup();
    render(<JsonFormatter />);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste("hello world");
    await user.click(screen.getByRole("button", { name: /Try to repair/ }));
    expect(screen.getByText(/does not look like JSON/)).toBeTruthy();
  });
});

describe("JsonFormatter deep nesting", () => {
  it("shows an error instead of crashing on valid but very deep JSON", async () => {
    const user = userEvent.setup();
    render(<JsonFormatter />);
    const deep = "[".repeat(50000) + "]".repeat(50000);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste(deep);
    expect(await screen.findByText(/nested too deeply/)).toBeTruthy();
    expect(screen.queryByText("Invalid JSON")).toBeNull();
  });
});
