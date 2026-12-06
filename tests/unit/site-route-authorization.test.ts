import { describe, expect, it, vi } from "vitest";
import { Role } from "@prisma/client";
const sendToOwner = vi.hoisted(() => vi.fn());
vi.mock("@/server/notifications/whatsapp", () => ({
  scheduleWhatsApp: (
    send: (notifier: { sendToOwner: typeof sendToOwner }) => unknown,
  ) => send({ sendToOwner }),
}));
const fake = vi.hoisted(() => ({ requireRole: vi.fn(), createSite: vi.fn() }));
vi.mock("@/server/auth/authorization", () => ({
  requireRole: fake.requireRole,
  authorizationStatus: (error: unknown) =>
    error instanceof Error && error.message === "UNAUTHENTICATED"
      ? 401
      : error instanceof Error && error.message === "FORBIDDEN"
        ? 403
        : 500,
}));
vi.mock("@/server/sites", () => ({
  createSite: fake.createSite,
  listSitesForUser: vi.fn(),
}));
import { POST } from "@/app/api/sites/route";
const payload = {
  customerName: "Customer",
  customerMobile: "9876543210",
  address: "12 Main Road",
  approxLength: "18 feet",
  workType: "Balcony railing",
  source: "PHONE",
};
describe("site POST route role regression", () => {
  it.each([[Role.PARTNER], [Role.OWNER], [Role.ADMIN]])(
    "accepts a valid payload for %s without mapping domain errors to 403",
    async (role) => {
      sendToOwner.mockClear();
      fake.requireRole.mockResolvedValue({
        id: `${role}-1`,
        role,
        name: "Partner",
        mobile: "+919876543210",
      });
      fake.createSite.mockResolvedValue({ id: "site-1", ...payload });
      const response = await POST(
        new Request("http://localhost/api/sites", {
          method: "POST",
          body: JSON.stringify(payload),
        }) as never,
      );
      expect(response.status).toBe(200);
      if (role === Role.PARTNER)
        expect(sendToOwner).toHaveBeenCalledWith(
          "newSite",
          expect.objectContaining({
            customerName: "Customer",
            partnerName: "Partner",
          }),
        );
      else expect(sendToOwner).not.toHaveBeenCalled();
    },
  );
  it("maps invalid input to 400 instead of 403", async () => {
    fake.requireRole.mockResolvedValue({ id: "partner-1", role: Role.PARTNER });
    fake.createSite.mockRejectedValue(new Error("INVALID_CUSTOMER_MOBILE"));
    const response = await POST(
      new Request("http://localhost/api/sites", {
        method: "POST",
        body: JSON.stringify(payload),
      }) as never,
    );
    expect(response.status).toBe(400);
  });
});
