import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type GoogleFc = { showRevocationMessage?: () => void };

function stubAdsense(on: boolean) {
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", on ? "true" : "false");
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "1234567890");
}

beforeEach(() => {
  vi.resetModules();
  stubAdsense(true);
  delete (window as Window & { googlefc?: GoogleFc }).googlefc;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function renderLink() {
  const { ConsentSettingsLink } = await import("./ConsentSettingsLink");
  return render(<ConsentSettingsLink />);
}

describe("ConsentSettingsLink", () => {
  it("reopens the consent message when Google has loaded it", async () => {
    const showRevocationMessage = vi.fn();
    (window as Window & { googlefc?: GoogleFc }).googlefc = {
      showRevocationMessage,
    };

    await renderLink();

    const link = screen.getByText(/Privacy & cookie settings/i);
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/privacy/");

    link.click();
    expect(showRevocationMessage).toHaveBeenCalled();
  });

  it("falls back to the privacy page when Google has not loaded", async () => {
    await renderLink();
    const link = screen.getByText(/Privacy & cookie settings/i);
    expect(link.getAttribute("href")).toBe("/privacy/");
  });

  it("links to the privacy page when AdSense is off", async () => {
    vi.resetModules();
    stubAdsense(false);
    const { ConsentSettingsLink } = await import("./ConsentSettingsLink");
    render(<ConsentSettingsLink />);
    expect(screen.getByText("Privacy").tagName).toBe("A");
  });
});
