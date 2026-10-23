import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { JsonFormatter } from "./JsonFormatter";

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
