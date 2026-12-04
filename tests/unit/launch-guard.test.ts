import { describe, expect, it } from "vitest";
import { homeContent } from "@/content/home";
import {
  assertProductionContentReady,
  shouldEnforceLaunchGuard,
} from "@/content/launch-guard";
describe("production launch guard", () => {
  it("allows local development and Vercel preview builds", () => {
    expect(shouldEnforceLaunchGuard({ NODE_ENV: "development" })).toBe(false);
    expect(
      shouldEnforceLaunchGuard({
        NODE_ENV: "production",
        VERCEL_ENV: "preview",
      }),
    ).toBe(false);
  });
  it("enforces placeholders in Vercel production", () => {
    expect(
      shouldEnforceLaunchGuard({
        NODE_ENV: "production",
        VERCEL_ENV: "production",
      }),
    ).toBe(true);
    expect(() => assertProductionContentReady(homeContent)).toThrow(
      "Production launch blocked",
    );
  });
  it("accepts complete real contact details", () => {
    expect(() =>
      assertProductionContentReady({
        ...homeContent,
        contact: {
          phone: "+919876543210",
          whatsapp: "+919876543210",
          address: "Real address",
          hours: "Mon-Sat 9:00-18:00",
        },
      }),
    ).not.toThrow();
  });
});
