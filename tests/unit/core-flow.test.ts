import { describe, expect, it } from "vitest";
import { Role, SiteStatus } from "@prisma/client";
import { canTransition } from "@/server/core-flow";
import { ensureRole } from "@/server/auth/authorization";
describe("core business flow rules", () => {
  it("allows only the documented site transitions", () => {
    expect(canTransition(SiteStatus.NEW, SiteStatus.APPROVED)).toBe(true);
    expect(canTransition(SiteStatus.NEW, SiteStatus.REJECTED)).toBe(true);
    expect(canTransition(SiteStatus.APPROVED, SiteStatus.COMPLETED)).toBe(true);
    expect(canTransition(SiteStatus.REJECTED, SiteStatus.COMPLETED)).toBe(
      false,
    );
    expect(canTransition(SiteStatus.COMPLETED, SiteStatus.APPROVED)).toBe(
      false,
    );
  });
  it("keeps partners out of admin actions", () => {
    expect(() => ensureRole(Role.PARTNER, [Role.OWNER, Role.ADMIN])).toThrow(
      "FORBIDDEN",
    );
  });
});
