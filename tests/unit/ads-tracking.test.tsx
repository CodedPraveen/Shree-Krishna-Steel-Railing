import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { captureUtm } from "@/lib/tracking/utm";
import { SiteForm } from "@/components/SiteForm";
import { SiteReviewClient } from "@/app/admin/sites/[id]/SiteReviewClient";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("safely tracks nothing when the vendor functions are absent", async () => {
  vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123");
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_TAG_ID", "G-123");
  vi.resetModules();
  const { trackEvent } = await import("@/lib/tracking/meta");
  const { trackGtagEvent } = await import("@/lib/tracking/google");
  expect(() => trackEvent("Lead")).not.toThrow();
  expect(() => trackGtagEvent("generate_lead")).not.toThrow();
});

it("captures only supported URL parameters in session storage", () => {
  captureUtm(
    "?utm_source=facebook&utm_medium=paid&utm_campaign=summer&secret=no",
  );
  expect(JSON.parse(sessionStorage.getItem("utm")!)).toEqual({
    utm_source: "facebook",
    utm_medium: "paid",
    utm_campaign: "summer",
  });
  captureUtm("");
  expect(sessionStorage.getItem("utm")).toContain("facebook");
});

it.each([true, false])(
  "sends attribution only when present (%s)",
  async (present) => {
    if (present) captureUtm("?utm_campaign=summer");
    const submit = vi
      .fn()
      .mockResolvedValue({ ok: true, status: 200, json: async () => ({}) });
    vi.stubGlobal("fetch", submit);
    const { container } = render(<SiteForm />);
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() =>
      expect(screen.getByText(/owner will call/i)).toBeTruthy(),
    );
    const body = JSON.parse(submit.mock.calls[0][1].body);
    if (present) expect(body.source_utm).toEqual({ utm_campaign: "summer" });
    else expect(body).not.toHaveProperty("source_utm");
  },
);

it("shows saved attribution in the admin Source section", () => {
  render(
    <SiteReviewClient
      site={{
        id: "site",
        customerName: "Customer",
        customerMobile: "9876543210",
        address: "Main Road",
        workType: "Balcony railing",
        approxLength: "5 m",
        source: "PARTNER_APP",
        sourceUtm: '{"utm_campaign":"summer"}',
        status: "NEW",
        selfReferral: false,
        internalOwnerNotes: null,
        partner: null,
        statusHistory: [],
        payment: null,
        bonus: null,
      }}
    />,
  );
  expect(screen.getByText("Source").closest("dl")?.textContent).toContain(
    "summer",
  );
});
