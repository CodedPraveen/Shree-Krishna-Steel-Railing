import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { Role, SiteSource, SiteStatus, UserStatus } from "@prisma/client";

const fake = vi.hoisted(() => ({
  site: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn() },
  siteStatusHistory: { create: vi.fn() },
  auditLog: { create: vi.fn() },
  user: { findFirst: vi.fn(), findUniqueOrThrow: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({ prisma: fake }));
import {
  createSite,
  getSiteForUser,
  listSitesForUser,
  siteInputSchema,
} from "@/server/sites";
import { normalizeIndianMobile } from "@/server/auth/mobile";

describe("site submission", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fake.user.findUniqueOrThrow.mockResolvedValue({ mobile: "+919876543210" });
    fake.user.findFirst.mockResolvedValue({
      id: "partner-1",
      role: Role.PARTNER,
      status: UserStatus.ACTIVE,
    });
    fake.site.create.mockResolvedValue({
      id: "site-1",
      status: SiteStatus.NEW,
    });
    fake.siteStatusHistory.create.mockResolvedValue({});
    fake.auditLog.create.mockResolvedValue({});
    fake.$transaction.mockImplementation(async (callback) => callback(fake));
  });

  const input = {
    customerName: "Customer",
    customerMobile: "98765 43210",
    address: "12 Main Road",
    approxLength: "18 feet",
    workType: "Balcony railing",
  };

  it("normalizes Indian 10-digit mobiles", () => {
    expect(normalizeIndianMobile("+91 98765 43210")).toBe("9876543210");
    expect(normalizeIndianMobile("91-98765-43210")).toBe("9876543210");
    expect(normalizeIndianMobile("09876543210")).toBe("9876543210");
    expect(normalizeIndianMobile("09024654321")).toBe("9024654321");
    expect(() => normalizeIndianMobile("+911234567890")).toThrow(
      "INVALID_CUSTOMER_MOBILE",
    );
    expect(() => normalizeIndianMobile("5123456789")).toThrow(
      "INVALID_CUSTOMER_MOBILE",
    );
  });
  it("stores validated partner attribution as site JSON", async () => {
    await createSite(
      { id: "utm-partner", role: Role.PARTNER },
      {
        ...input,
        source_utm: { utm_source: "facebook", utm_campaign: "summer" },
      },
    );
    expect(fake.site.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sourceUtm: '{"utm_source":"facebook","utm_campaign":"summer"}',
        }),
      }),
    );
  });
  it("applies the relaxed address/length rules and shared work types", () => {
    expect(() =>
      siteInputSchema.parse({
        ...input,
        address: "aaaa",
        workType: "Balcony railing",
        approxLength: "x",
      }),
    ).toThrow();
    expect(() => siteInputSchema.parse({ ...input, address: "aaa" })).toThrow();
    expect(() =>
      siteInputSchema.parse({ ...input, approxLength: "x".repeat(51) }),
    ).toThrow();
    expect(() =>
      siteInputSchema.parse({ ...input, workType: "balcony" }),
    ).toThrow();
    expect(
      siteInputSchema.parse({
        ...input,
        workType: "Other",
        otherWorkType: "Custom steel work",
      }).workType,
    ).toBe("Other");
  });
  it("scopes partner list and id reads to the signed-in partner", async () => {
    await listSitesForUser({ id: "partner-1", role: Role.PARTNER });
    expect(fake.site.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { partnerId: "partner-1" } }),
    );
    await getSiteForUser("site-2", { id: "partner-1", role: Role.PARTNER });
    expect(fake.site.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "site-2", partnerId: "partner-1" },
      }),
    );
  });
  it("flags self-referral and creates history plus audit in one transaction", async () => {
    await createSite({ id: "partner-1", role: Role.PARTNER }, input);
    expect(fake.site.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          customerMobile: "9876543210",
          selfReferral: true,
          source: SiteSource.PARTNER_APP,
          status: SiteStatus.NEW,
        }),
      }),
    );
    expect(fake.siteStatusHistory.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          toStatus: SiteStatus.NEW,
          changedById: "partner-1",
        }),
      }),
    );
    expect(fake.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: "SITE_CREATED",
          entity: "Site",
        }),
      }),
    );
  });
  it("allows admin creation without a partner and uses the selected source", async () => {
    await createSite(
      { id: "admin-1", role: Role.ADMIN },
      { ...input, customerMobile: "9123456789", source: SiteSource.WALK_IN },
    );
    expect(fake.site.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          partnerId: null,
          createdById: "admin-1",
          source: SiteSource.WALK_IN,
          selfReferral: false,
        }),
      }),
    );
  });
  it("keeps partner responses free of internal fields", () => {
    const api = readFileSync("src/app/api/sites/route.ts", "utf8");
    const page = readFileSync("src/app/partner/page.tsx", "utf8");
    const service = readFileSync("src/server/sites.ts", "utf8");
    for (const field of [
      "internalOwnerNotes",
      "rejectionReason",
      "isTrusted",
    ]) {
      expect(api).not.toContain(field);
      expect(page).not.toContain(field);
    }
    expect(service).toContain(
      "selfReferral: user.role === Role.OWNER || user.role === Role.ADMIN",
    );
  });
  it("does not hard-delete sites", () => {
    expect(readFileSync("src/server/core-flow.ts", "utf8")).not.toMatch(
      /site\.delete/,
    );
  });
});
