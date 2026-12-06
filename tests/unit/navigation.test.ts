import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { Role } from "@prisma/client";
import { navigationLinks } from "@/components/AuthenticatedNavigation";
describe("authenticated navigation", () => {
  it("renders role-specific links", () => {
    expect(navigationLinks(Role.OWNER).map((link) => link.label)).toEqual([
      "Sites",
      "Bonuses",
      "Partners",
      "Homepage content",
      "Applications",
      "Notifications",
      "Users",
    ]);
    expect(navigationLinks(Role.PARTNER).map((link) => link.label)).toEqual([
      "My Sites",
    ]);
  });
  it("defines route-aware breadcrumbs and detail back link", () => {
    const breadcrumb = readFileSync("src/components/Breadcrumb.tsx", "utf8");
    expect(breadcrumb).toContain("/admin/sites/new");
    expect(breadcrumb).toContain("customerName");
    expect(readFileSync("src/app/admin/sites/[id]/page.tsx", "utf8")).toContain(
      "Back to sites",
    );
  });
  it("keeps navigation out of login and protects authenticated layouts", () => {
    expect(readFileSync("src/app/login/page.tsx", "utf8")).not.toContain(
      "AuthenticatedNavigation",
    );
    expect(readFileSync("src/app/admin/layout.tsx", "utf8")).toContain(
      "requireAdminPage",
    );
    expect(readFileSync("src/app/partner/layout.tsx", "utf8")).toContain(
      "requireRole",
    );
  });
});
