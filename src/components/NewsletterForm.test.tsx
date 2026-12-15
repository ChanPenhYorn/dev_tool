import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  NEWSLETTER_FORM_ACTION,
  NEWSLETTER_RSS_URL,
  NEWSLETTER_URL,
} from "@/lib/newsletter";
import { NewsletterBlock } from "./NewsletterBlock";
import { NewsletterForm } from "./NewsletterForm";

describe("NewsletterForm", () => {
  it("posts to Buttondown's embed endpoint", () => {
    const { container } = render(<NewsletterForm source="homepage" />);
    const form = container.querySelector("form");
    expect(form?.getAttribute("action")).toBe(NEWSLETTER_FORM_ACTION);
    expect(form?.getAttribute("method")).toBe("post");
  });

  it("asks for an email address", () => {
    render(<NewsletterForm source="homepage" />);
    const input = screen.getByLabelText("Email address") as HTMLInputElement;
    expect(input.type).toBe("email");
    expect(input.name).toBe("email");
    expect(input.required).toBe(true);
  });

  it("tags the subscriber with where they signed up", () => {
    const { container } = render(<NewsletterForm source="guide-jwt-decoder" />);
    const tag = container.querySelector(
      'input[name="tag"]',
    ) as HTMLInputElement;
    expect(tag.value).toBe("guide-jwt-decoder");
  });

  it("gives each placement a distinct id for its input", () => {
    // Two forms on one page would otherwise share an id, and the label would
    // point at the wrong one.
    const { container } = render(
      <>
        <NewsletterForm source="homepage" />
        <NewsletterForm source="guides-index" />
      </>,
    );
    const ids = [...container.querySelectorAll("input[type=email]")].map(
      (i) => i.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("NewsletterBlock", () => {
  it("explains what the reader is signing up for", () => {
    render(<NewsletterBlock source="homepage" />);
    expect(screen.getByText("Get the new guides by email")).toBeTruthy();
    expect(
      screen.getByText(/one email when a guide is published/i),
    ).toBeTruthy();
  });

  it("links to the privacy policy", () => {
    render(<NewsletterBlock source="homepage" />);
    const link = screen.getByRole("link", { name: "privacy policy" });
    expect(link.getAttribute("href")).toBe("/privacy/");
  });

  it("points at the public subscribe page for the footer", () => {
    expect(NEWSLETTER_URL).toBe("https://buttondown.com/devpenh");
  });

  it("offers an RSS feed for readers who would rather not use email", () => {
    expect(NEWSLETTER_RSS_URL).toBe("https://buttondown.com/devpenh/rss");
  });
});
