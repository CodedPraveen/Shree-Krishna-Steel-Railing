import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { PATCH as reviewSite } from "@/app/api/admin/sites/[id]/route";
import { PATCH as reviewApplication } from "@/app/api/admin/applications/[id]/route";

const mocks = vi.hoisted(() => ({
  sendToPartner: vi.fn(),
  reviewSite: vi.fn(),
  approveApplication: vi.fn(),
}));
vi.mock("@/server/notifications/whatsapp", () => ({
  scheduleWhatsApp: (send: (notifier: typeof mocks) => unknown) => send(mocks),
}));
vi.mock("@/server/auth/authorization", () => ({
  requireRole: vi.fn().mockResolvedValue({ id: "admin", role: "ADMIN" }),
  authorizationStatus: () => 500,
}));
vi.mock("@/server/core-flow", () => ({ reviewSite: mocks.reviewSite }));
vi.mock("@/server/partner-applications", () => ({
  approveApplication: mocks.approveApplication,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn().mockResolvedValue({ mobile: "+919876543210" }),
    },
    partnerApplication: {
      findUnique: vi.fn().mockResolvedValue({ status: "PENDING" }),
    },
  },
}));
const context = { params: Promise.resolve({ id: "record" }) };

describe("WhatsApp review triggers", () => {
  it.each([
    ["APPROVED", "siteApproved"],
    ["REJECTED", "siteRejected"],
    ["COMPLETED", "siteCompleted"],
  ])("queues the partner message after %s", async (action, template) => {
    mocks.sendToPartner.mockClear();
    mocks.reviewSite.mockResolvedValue({
      partnerId: "partner",
      customerName: "Customer",
    });
    const response = await reviewSite(
      new NextRequest("https://example.com/api/admin/sites/record", {
        method: "PATCH",
        body: JSON.stringify({ action }),
      }),
      context,
    );
    expect(response.status).toBe(200);
    await vi.waitFor(() =>
      expect(mocks.sendToPartner).toHaveBeenCalledWith(
        "+919876543210",
        template,
        { customerName: "Customer" },
      ),
    );
  });

  it("queues a login message after application approval", async () => {
    mocks.approveApplication.mockResolvedValue({
      id: "partner",
      mobile: "9876543210",
    });
    vi.stubEnv("PUBLIC_SITE_URL", "https://example.com");
    try {
      const response = await reviewApplication(
        new NextRequest("https://example.com/api/admin/applications/record", {
          method: "PATCH",
          body: JSON.stringify({ action: "approve" }),
        }),
        context,
      );
      expect(response.status).toBe(200);
      expect(mocks.sendToPartner).toHaveBeenCalledWith(
        "9876543210",
        "applicationApproved",
        { siteUrl: "https://example.com" },
      );
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
