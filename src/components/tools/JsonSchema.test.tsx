import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { setHandoff } from "@/lib/handoff";
import { PREFS_PREFIX } from "@/lib/prefs";
import { JsonSchema } from "./JsonSchema";

beforeEach(() => localStorage.clear());

const output = () =>
  (screen.getByLabelText("JSON Schema") as HTMLTextAreaElement).value;

describe("JsonSchema handoff and settings", () => {
  it("loads JSON handed over from another tool", () => {
    setHandoff("json-to-json-schema", '{"price": 1.0}');
    render(<JsonSchema />);
    expect(
      (screen.getByLabelText("JSON input") as HTMLTextAreaElement).value,
    ).toBe('{"price": 1.0}');
    expect(JSON.parse(output()).properties).toEqual({
      price: { type: "number" },
    });
  });

  it("remembers options but never the input or title", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<JsonSchema />);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste('{"secret":"value"}');
    await user.type(screen.getByLabelText("Title"), "Private");
    await user.click(screen.getByLabelText("Draft-07"));
    await user.click(screen.getByLabelText(/No extra keys/));
    unmount();
    const stored = localStorage.getItem(PREFS_PREFIX + "json-to-json-schema");
    expect(stored).not.toContain("secret");
    expect(stored).not.toContain("Private");
    render(<JsonSchema />);
    expect(
      (screen.getByLabelText("Draft-07") as HTMLInputElement).checked,
    ).toBe(true);
    expect(
      (screen.getByLabelText(/No extra keys/) as HTMLInputElement).checked,
    ).toBe(true);
    expect(
      (screen.getByLabelText("JSON input") as HTMLTextAreaElement).value,
    ).toBe("");
  });
});

describe("JsonSchema", () => {
  it("generates a schema for the example and applies options", async () => {
    const user = userEvent.setup();
    render(<JsonSchema />);
    await user.click(screen.getByRole("button", { name: "Example" }));
    const s = JSON.parse(output());
    expect(s.$schema).toBe("https://json-schema.org/draft/2020-12/schema");
    expect(s.items.required).not.toContain("nickname");
    expect(s.items.properties.email.type).toEqual(["string", "null"]);
    expect(s.items.properties.rating.type).toBe("number");
    expect(s.items.properties.created_at.format).toBeUndefined();

    await user.click(screen.getByLabelText("Detect string formats"));
    await user.click(screen.getByLabelText("None"));
    await user.type(screen.getByLabelText("Title"), "Users");
    const s2 = JSON.parse(output());
    expect(s2.title).toBe("Users");
    expect(s2.items.properties.created_at.format).toBe("date-time");
    expect(s2.items).not.toHaveProperty("required");
  });

  it("offers repair for a Flutter log and can undo it", async () => {
    const user = userEvent.setup();
    render(<JsonSchema />);
    await user.click(screen.getByRole("button", { name: "Broken example" }));
    expect(screen.getByRole("alert").textContent).toContain("Invalid JSON");
    expect(output()).toBe("");
    await user.click(screen.getByRole("button", { name: "Try to repair" }));
    expect(JSON.parse(output()).properties.name).toEqual({ type: "string" });
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(output()).toBe("");
  });

  it("clears the input", async () => {
    const user = userEvent.setup();
    render(<JsonSchema />);
    await user.click(screen.getByRole("button", { name: "Example" }));
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(output()).toBe("");
    expect(screen.getByText(/Paste JSON or load the example/)).toBeTruthy();
  });
});

describe("JsonSchema validation panel", () => {
  const status = () => document.getElementById("validate-status")!.textContent;

  it("validates a document against the generated schema", async () => {
    const user = userEvent.setup();
    render(<JsonSchema />);
    await user.click(screen.getByRole("button", { name: "Example" }));
    await user.click(screen.getByRole("button", { name: "Failing sample" }));
    expect(status()).toContain("3 problems");
    expect(status()).toContain("$[0].id");
    expect(status()).toContain("Expected integer, got string.");
    expect(status()).toContain("$[0].tags[1]");
    expect(status()).toContain('Missing required property "city".');

    await user.clear(screen.getByLabelText("Document to validate"));
    await user.click(screen.getByLabelText("Document to validate"));
    await user.paste(
      '[{"id": 1, "name": "A", "email": null, "rating": 1, "created_at": "x", "tags": [], "address": {"city": "B"}}]',
    );
    expect(status()).toContain("Valid.");
    expect(status()).toContain("draft 2020-12");
  });

  it("asks for a schema when nothing has been generated", async () => {
    const user = userEvent.setup();
    render(<JsonSchema />);
    await user.click(screen.getByLabelText("Document to validate"));
    await user.paste("{}");
    expect(status()).toContain("Generate a schema above first");
  });

  it("validates against an edited schema and reports schema problems", async () => {
    const user = userEvent.setup();
    render(<JsonSchema />);
    await user.click(screen.getByRole("button", { name: "Example" }));
    await user.click(screen.getByLabelText("My schema"));
    const mine = screen.getByLabelText("Your schema") as HTMLTextAreaElement;
    expect(JSON.parse(mine.value)).toEqual(JSON.parse(output()));

    await user.clear(mine);
    await user.click(mine);
    await user.paste(
      '{"$schema": "http://json-schema.org/draft-07/schema#", "type": "objekt"}',
    );
    await user.click(screen.getByLabelText("Document to validate"));
    await user.paste("{}");
    expect(status()).toContain("Problem in your schema");
    expect(status()).toContain('"objekt"');

    await user.clear(mine);
    await user.click(mine);
    await user.paste(
      '{"$schema": "http://json-schema.org/draft-07/schema#", "type": "array"}',
    );
    expect(status()).toContain("Expected array, got object.");
    expect(status()).toContain("draft-07");

    await user.click(screen.getByRole("button", { name: "Use generated" }));
    expect(mine.value).toBe(output());
  });

  it("remembers the schema choice but never the document or schema text", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<JsonSchema />);
    await user.click(screen.getByLabelText("My schema"));
    await user.click(screen.getByLabelText("Your schema"));
    await user.paste('{"title": "secret-schema"}');
    await user.click(screen.getByLabelText("Document to validate"));
    await user.paste('{"token": "secret-doc"}');
    unmount();
    const stored = localStorage.getItem(PREFS_PREFIX + "json-to-json-schema");
    expect(stored).toContain('"validateWith":"mine"');
    expect(stored).not.toContain("secret");
    render(<JsonSchema />);
    expect(
      (screen.getByLabelText("Your schema") as HTMLTextAreaElement).value,
    ).toBe("");
    expect(
      (screen.getByLabelText("Document to validate") as HTMLTextAreaElement)
        .value,
    ).toBe("");
  });
});
