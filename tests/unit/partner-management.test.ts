import { beforeEach, describe, expect, it, vi } from "vitest";
import { Role, UserStatus } from "@prisma/client";

const fake = vi.hoisted(() => ({
  user: { findUniqueOrThrow: vi.fn(), update: vi.fn() },
  auditLog: { create: vi.fn() },
  session: { deleteMany: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({ prisma: fake }));
import { setPartnerStatus, setPartnerTrusted } from "@/server/partners";

describe("partner management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fake.user.findUniqueOrThrow.mockResolvedValue({
      id: "p1",
      role: Role.PARTNER,
      status: UserStatus.ACTIVE,
      isTrusted: false,
      name: "Partner",
    });
    fake.user.update.mockResolvedValue({
      id: "p1",
      role: Role.PARTNER,
      status: UserStatus.ACTIVE,
      isTrusted: true,
    });
    fake.auditLog.create.mockResolvedValue({});
    fake.session.deleteMany.mockResolvedValue({ count: 1 });
    fake.$transaction.mockImplementation(async (callback) => callback(fake));
  });
  it("allows only owner/admin to change isTrusted", async () => {
    await expect(
      setPartnerTrusted({ id: "p", role: Role.PARTNER }, "p1", true),
    ).rejects.toThrow("FORBIDDEN");
    await setPartnerTrusted({ id: "a", role: Role.ADMIN }, "p1", true);
    expect(fake.user.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: { isTrusted: true },
    });
    expect(fake.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: "PARTNER_TRUST_CHANGED",
          actorId: "a",
          oldValue: { isTrusted: false },
          newValue: { isTrusted: true },
        }),
      }),
    );
  });
  it("disables a partner and deletes active sessions in one transaction", async () => {
    await setPartnerStatus(
      { id: "o", role: Role.OWNER },
      "p1",
      UserStatus.DISABLED,
    );
    expect(fake.session.deleteMany).toHaveBeenCalledWith({
      where: { userId: "p1" },
    });
    expect(fake.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: "USER_DISABLED",
          actorId: "o",
        }),
      }),
    );
  });
});
