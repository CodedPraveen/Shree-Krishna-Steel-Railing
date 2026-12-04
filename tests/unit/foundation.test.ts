import { describe, expect, it } from "vitest";
import { Role } from "@prisma/client";
import { ensureRole } from "@/server/auth/authorization";
import { generateOtp, OTP_TTL_MS, MAX_OTP_ATTEMPTS } from "@/server/auth/otp";
import { UNKNOWN_MOBILE_MESSAGE } from "@/lib/auth-messages";

describe("Phase 1 foundation", () => {
  it("generates a six digit OTP and uses five minute expiry", () => {
    expect(generateOtp()).toMatch(/^\d{6}$/);
    expect(OTP_TTL_MS).toBe(300000);
    expect(MAX_OTP_ATTEMPTS).toBe(5);
  });
  it("enforces requireRole policy", () => {
    expect(() => ensureRole(Role.PARTNER, [Role.OWNER, Role.ADMIN])).toThrow(
      "FORBIDDEN",
    );
    expect(() =>
      ensureRole(Role.ADMIN, [Role.OWNER, Role.ADMIN]),
    ).not.toThrow();
  });
  it("keeps unknown-mobile wording generic and stable", () => {
    expect(UNKNOWN_MOBILE_MESSAGE).toBe(
      "If this number is registered, you will receive an OTP. Otherwise, contact the shop.",
    );
  });
});
