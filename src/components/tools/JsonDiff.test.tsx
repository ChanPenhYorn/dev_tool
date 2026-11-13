import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { JsonDiff, JsonDiffWithExample } from "./JsonDiff";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("example=staging-production"),
}));

it("opens the guide example with only the stock change visible", async () => {
  render(<JsonDiffWithExample />);
  expect(screen.getByText("$.data[?(@.id==1)].stock")).toBeTruthy();
  expect(screen.queryByText("$.requestId")).toBeNull();
  expect(screen.queryByText("$.updatedAt")).toBeNull();

  await userEvent.setup().clear(screen.getByLabelText("Ignore keys"));
  expect(screen.getByText("$.requestId")).toBeTruthy();
  expect(screen.getByText("$.updatedAt")).toBeTruthy();
});

it("shows an error instead of crashing on valid but very deep JSON", async () => {
  const user = userEvent.setup();
  render(<JsonDiff />);
  const deep = "[".repeat(50000) + "]".repeat(50000);
  await user.click(screen.getByLabelText("Original JSON"));
  await user.paste(deep);
  await user.click(screen.getByLabelText("Changed JSON"));
  await user.paste(deep);
  expect(await screen.findByText(/nested too deeply/)).toBeTruthy();
});
