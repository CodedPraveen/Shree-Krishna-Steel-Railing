import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  getWhatsAppNotifier,
  WaLinkProvider,
  WhatsAppApiProvider,
} from "@/server/notifications/whatsapp";
import { GET, PATCH } from "@/app/api/admin/notifications/route";

const db = vi.hoisted(() => ({
  create: vi.fn(),
  count: vi.fn(),
  findMany: vi.fn(),
  updateMany: vi.fn(),
  audit: vi.fn(),
  currentUser: vi.fn(),
  transaction: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    notification: db,
    auditLog: { create: db.audit },
    $transaction: db.transaction,
  },
}));
vi.mock("@/server/auth/session", () => ({ getCurrentUser: db.currentUser }));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("WhatsApp queue", () => {
  it.each([
    ["newSite", "New site:"],
    ["siteApproved", "has been verified"],
    ["siteRejected", "could not be accepted"],
    ["siteCompleted", "is complete"],
    ["bonusHeld", "on hold until"],
    ["bonusInstant", "has been approved"],
    ["bonusApproved", "We will pay you soon"],
    ["bonusPaid", "Reference: none"],
    ["applicationApproved", "https://example.com"],
    ["newApplication", "New partner application"],
  ] as const)("queues %s with allowlisted data", async (template, expected) => {
    vi.stubEnv("OWNER_MOBILE", "+919876543210");
    const provider = new WaLinkProvider();
    const data = {
      otp: "SECRET",
      password: "SECRET",
      siteUrl: "https://example.com",
      customerName: "Customer",
      amount: "100",
    };
    if (template === "newSite" || template === "newApplication")
      await provider.sendToOwner(template, data);
    else await provider.sendToPartner("9876543210", template, data);
    const record = db.create.mock.calls[0][0].data;
    expect(record).toMatchObject({
      template,
      recipientMobile: "+919876543210",
      status: "PENDING",
      type: "WHATSAPP",
    });
    expect(record.waLink).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
    expect(decodeURIComponent(record.waLink)).toContain(expected);
    expect(JSON.stringify(record)).not.toContain("SECRET");
  });

  it("selects the API stub only with both credentials", async () => {
    vi.stubEnv("WHATSAPP_API_TOKEN", "token");
    vi.stubEnv("WHATSAPP_PHONE_NUMBER_ID", "");
    expect(getWhatsAppNotifier()).toBeInstanceOf(WaLinkProvider);
    vi.stubEnv("WHATSAPP_PHONE_NUMBER_ID", "id");
    const notifier = getWhatsAppNotifier();
    expect(notifier).toBeInstanceOf(WhatsAppApiProvider);
    await expect(notifier.sendToOwner("newSite", {})).rejects.toHaveProperty(
      "name",
      "NotImplementedError",
    );
  });

  it.each([
    [null, 401],
    ["PARTNER", 403],
    ["ADMIN", 200],
    ["OWNER", 200],
  ])("enforces permissions for %s", async (role, expected) => {
    db.currentUser.mockResolvedValue(role ? { role, id: "reviewer" } : null);
    db.count.mockResolvedValue(1);
    db.findMany.mockResolvedValue([]);
    db.updateMany.mockResolvedValue({ count: 1 });
    db.transaction.mockImplementation((run) =>
      run({ notification: db, auditLog: { create: db.audit } }),
    );
    const url = "http://localhost/api/admin/notifications";
    expect((await GET(new NextRequest(url))).status).toBe(expected);
    const request = new NextRequest(url, {
      method: "PATCH",
      body: JSON.stringify({ id: "notice" }),
    });
    expect((await PATCH(request)).status).toBe(expected);
    if (expected === 200) {
      expect(db.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "notice", status: "PENDING", waLink: { not: null } },
          data: {
            status: "SENT",
            sentById: "reviewer",
            sentAt: expect.any(Date),
          },
        }),
      );
      expect(db.audit).toHaveBeenCalledOnce();
    } else expect(db.updateMany).not.toHaveBeenCalled();
  });
});
