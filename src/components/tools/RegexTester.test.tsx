import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_TEXT_LENGTH, runRegex, type RegexInput } from "@/lib/tools/regex";
import { RegexTester, TIMEOUT_MS } from "./RegexTester";

const patternInput = () =>
  screen.getByLabelText("Regular expression") as HTMLInputElement;
const textInput = () =>
  screen.getByLabelText("Test text") as HTMLTextAreaElement;
const preview = () =>
  (screen.getByLabelText("Replacement preview") as HTMLTextAreaElement).value;

async function setup(pattern: string, text: string) {
  const user = userEvent.setup();
  render(<RegexTester />);
  // paste, so characters like { and [ are not read as key descriptors
  await user.click(patternInput());
  await user.paste(pattern);
  await user.click(textInput());
  await user.paste(text);
  return user;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("RegexTester", () => {
  it("explains what to do when empty", () => {
    render(<RegexTester />);
    expect(screen.getByText(/Type a pattern and some test text/)).toBeTruthy();
    expect(preview()).toBe("");
  });

  it("counts matches, highlights them and lists positions", async () => {
    await setup("a", "banana");
    expect(await screen.findByText("3 matches.")).toBeTruthy();
    const marks = document.querySelectorAll("pre mark");
    expect([...marks].map((m) => m.textContent)).toEqual(["a", "a", "a"]);
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map((r) => r.children[1].textContent)).toEqual([
      "1:2",
      "1:4",
      "1:6",
    ]);
    expect(preview()).toBe("bnn");
    expect(screen.getByText(/the matches deleted/)).toBeTruthy();
  });

  it("shows a no-match state", async () => {
    await setup("z", "banana");
    expect(await screen.findByText("No matches.")).toBeTruthy();
    expect(preview()).toBe("banana");
  });

  it("reports invalid patterns", async () => {
    await setup("(abc", "abc");
    expect(screen.getByRole("alert").textContent).toContain(
      "Unterminated group",
    );
    expect(patternInput().getAttribute("aria-invalid")).toBe("true");
  });

  it("toggles flags with the keyboard", async () => {
    const user = await setup("AB", "ab AB");
    expect(await screen.findByText("1 match.")).toBeTruthy();
    const ignoreCase = screen.getByRole("checkbox", { name: /ignore case/ });
    ignoreCase.focus();
    await user.keyboard(" ");
    expect(await screen.findByText("2 matches.")).toBeTruthy();
    expect(screen.getByText("/gi")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: /global/ }));
    expect(
      await screen.findByText(/Only the first match is found/),
    ).toBeTruthy();
  });

  it("supports multiline anchors", async () => {
    const user = await setup("^\\w+$", "one\ntwo");
    expect(await screen.findByText("No matches.")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: /multiline/ }));
    expect(await screen.findByText("2 matches.")).toBeTruthy();
  });

  it("shows numbered and named groups", async () => {
    await setup("(?<year>\\d{4})-(\\d{2})", "2026-10");
    expect(await screen.findByText("1 match, 2 capture groups.")).toBeTruthy();
    expect(screen.getByText("1 year")).toBeTruthy();
    expect(screen.getByText("2026")).toBeTruthy();
  });

  it("previews the replacement and copies results", async () => {
    const user = await setup("(\\d+)-(\\d+)", "10-23 and 1-2");
    await user.click(screen.getByLabelText(/Replacement text/));
    await user.paste("$2/$1");
    expect(
      await screen.findByText("2 matches, 2 capture groups."),
    ).toBeTruthy();
    expect(preview()).toBe("23/10 and 2/1");

    await user.click(screen.getByRole("button", { name: "Copy result" }));
    expect(await navigator.clipboard.readText()).toBe("23/10 and 2/1");
    await user.click(screen.getByRole("button", { name: "Copy matches" }));
    expect(await navigator.clipboard.readText()).toBe("10-23\n1-2");
    await user.click(screen.getByRole("button", { name: "Copy pattern" }));
    expect(await navigator.clipboard.readText()).toBe("(\\d+)-(\\d+)");
    await user.click(screen.getByRole("button", { name: "Copy as /regex/" }));
    expect(await navigator.clipboard.readText()).toBe("/(\\d+)-(\\d+)/g");
  });

  it("loads an example and clears everything", async () => {
    const user = userEvent.setup();
    render(<RegexTester />);
    await user.selectOptions(
      screen.getByLabelText("Load an example"),
      "swap-date",
    );
    expect(
      await screen.findByText("2 matches, 3 capture groups."),
    ).toBeTruthy();
    expect(preview()).toBe("Due 23/10/2026, paid 02/11/2026");

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(patternInput().value).toBe("");
    expect(textInput().value).toBe("");
    expect(preview()).toBe("");
    expect(screen.getByText("/g")).toBeTruthy();
    expect(screen.getByText(/Type a pattern and some test text/)).toBeTruthy();
  });

  it("marks zero-length matches without hanging", async () => {
    await setup("\\b", "hi you");
    expect(await screen.findByText("4 matches.")).toBeTruthy();
    expect(
      document.querySelectorAll("pre span[title^='Empty match']"),
    ).toHaveLength(4);
  });

  it("keeps Unicode and line breaks in the preview", async () => {
    const user = await setup("\\s+", "ភ្នំពេញ\ncafé 😀");
    await user.click(screen.getByLabelText(/Replacement text/));
    await user.paste("_");
    expect(await screen.findByText("2 matches.")).toBeTruthy();
    expect(preview()).toBe("ភ្នំពេញ_café_😀");
  });

  it("warns about nested quantifiers", async () => {
    await setup("(a+)+$", "aaa");
    expect(screen.getByText(/exponential time/)).toBeTruthy();
  });

  it("rejects text over the limit without running", () => {
    render(<RegexTester />);
    fireEvent.change(patternInput(), { target: { value: "a" } });
    fireEvent.change(textInput(), {
      target: { value: "a".repeat(MAX_TEXT_LENGTH + 1) },
    });
    expect(screen.getByRole("alert").textContent).toContain(
      "The limit is 200,000",
    );
  });

  it("runs in a worker when available", async () => {
    const posted: RegexInput[] = [];
    class FakeWorker {
      onmessage: ((e: { data: unknown }) => void) | null = null;
      onerror = null;
      postMessage(data: { id: number; input: RegexInput }) {
        posted.push(data.input);
        queueMicrotask(() =>
          this.onmessage?.({
            data: { id: data.id, result: runRegex(data.input) },
          }),
        );
      }
      terminate() {}
    }
    vi.stubGlobal("Worker", FakeWorker);
    await setup("o", "foo");
    expect(await screen.findByText("2 matches.")).toBeTruthy();
    expect(posted.at(-1)).toEqual({
      pattern: "o",
      flags: "g",
      text: "foo",
      replacement: "",
    });
  });

  it("stops a run that takes too long and terminates the worker", () => {
    vi.useFakeTimers();
    const terminate = vi.fn();
    class StuckWorker {
      onmessage = null;
      onerror = null;
      postMessage() {}
      terminate = terminate;
    }
    vi.stubGlobal("Worker", StuckWorker);
    render(<RegexTester />);
    fireEvent.change(patternInput(), { target: { value: "(a+)+$" } });
    fireEvent.change(textInput(), {
      target: { value: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab" },
    });
    act(() => vi.advanceTimersByTime(TIMEOUT_MS - 1));
    expect(screen.getByText("Matching…")).toBeTruthy();
    expect(terminate).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(2));
    expect(screen.getByText(/Stopped after 2 seconds/)).toBeTruthy();
    expect(terminate).toHaveBeenCalledTimes(1);

    // A new edit starts a fresh worker with its own time limit.
    fireEvent.change(patternInput(), { target: { value: "b$" } });
    act(() => vi.advanceTimersByTime(TIMEOUT_MS + 1));
    expect(terminate).toHaveBeenCalledTimes(2);
  });
});
