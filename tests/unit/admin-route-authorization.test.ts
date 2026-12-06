import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Role } from "@prisma/client";
import {
  adminPageDestination,
  authorizationStatus,
  ensureRole,
} from "@/server/auth/authorization";

describe("admin page authorization regression", () => {
  it("guards every admin page on the server", () => {
    for (const pagePath of [
      "src/app/admin/page.tsx",
      "src/app/admin/users/page.tsx",
      "src/app/admin/partners/page.tsx",
      "src/app/admin/partners/[id]/page.tsx",
      "src/app/admin/applications/page.tsx",
    ])
      expect(readFileSync(pagePath, "utf8")).toContain("requireAdminPage");
  });
  it("guards every admin API route", () => {
    for (const routePath of [
      "src/app/api/admin/users/route.ts",
      "src/app/api/admin/users/[id]/disable/route.ts",
      "src/app/api/admin/partners/route.ts",
      "src/app/api/admin/partners/[id]/route.ts",
      "src/app/api/admin/sites/route.ts",
      "src/app/api/admin/sites/[id]/route.ts",
      "src/app/api/admin/sites/[id]/payment/route.ts",
      "src/app/api/admin/sites/[id]/bonus/route.ts",
      "src/app/api/admin/bonuses/route.ts",
      "src/app/api/admin/applications/route.ts",
      "src/app/api/admin/applications/[id]/route.ts",
    ])
      expect(readFileSync(routePath, "utf8")).toContain("requireRole");
  });
  it("routes each identity correctly", () => {
    expect(adminPageDestination(null)).toBe("/login");
    expect(adminPageDestination({ role: Role.PARTNER, status: "ACTIVE" })).toBe(
      "/partner",
    );
    expect(
      adminPageDestination({ role: Role.ADMIN, status: "ACTIVE" }),
    ).toBeNull();
    expect(
      adminPageDestination({ role: Role.OWNER, status: "ACTIVE" }),
    ).toBeNull();
    expect(
      adminPageDestination({ role: Role.PARTNER, status: "DISABLED" }),
    ).toBe("/login");
  });
  it("returns API status codes for logged-out and forbidden users", () => {
    expect(authorizationStatus(new Error("UNAUTHENTICATED"))).toBe(401);
    expect(authorizationStatus(new Error("FORBIDDEN"))).toBe(403);
    expect(() => ensureRole(Role.PARTNER, [Role.OWNER, Role.ADMIN])).toThrow(
      "FORBIDDEN",
    );
    expect(() =>
      ensureRole(Role.ADMIN, [Role.OWNER, Role.ADMIN]),
    ).not.toThrow();
  });
});
