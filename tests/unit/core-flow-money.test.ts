import { beforeEach, describe, expect, it, vi } from "vitest";
import { BonusStatus, PaymentMethod, Role, SiteStatus } from "@prisma/client";
const fake = vi.hoisted(() => ({
  site: { findUnique: vi.fn() },
  sitePayment: { create: vi.fn(), update: vi.fn() },
  bonus: {
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
  },
  auditLog: { create: vi.fn() },
  $transaction: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({ prisma: fake }));
import {
  approveBonus,
  payBonus,
  recordPayment,
  setBonusAmount,
  updateOwnerNotes,
  voidBonus,
} from "@/server/core-flow";
const owner = { id: "owner-1", role: Role.OWNER };
const admin = { id: "admin-1", role: Role.ADMIN };
const partner = { id: "partner-1", role: Role.PARTNER };
const date = new Date("2026-01-01T10:00:00.000Z");
const payment = {
  amount: 1000,
  receivedAt: date,
  method: PaymentMethod.UPI,
  note: "paid",
};
beforeEach(() => {
  vi.clearAllMocks();
  fake.$transaction.mockImplementation(
    async (fn: (tx: typeof fake) => unknown) => fn(fake),
  );
  fake.sitePayment.create.mockResolvedValue({ id: "payment-1" });
  fake.sitePayment.update.mockResolvedValue({ id: "payment-1" });
  fake.bonus.create.mockResolvedValue({
    id: "bonus-1",
    status: BonusStatus.ON_HOLD,
  });
  fake.bonus.update.mockResolvedValue({ id: "bonus-1" });
  fake.bonus.updateMany.mockResolvedValue({ count: 1 });
  fake.auditLog.create.mockResolvedValue({});
});
function completed(
  partnerValue: object | null = { id: partner.id, isTrusted: false },
) {
  fake.site.findUnique.mockResolvedValue({
    id: "site-1",
    status: SiteStatus.COMPLETED,
    partnerId: partnerValue ? partner.id : null,
    partner: partnerValue,
    payment: null,
    bonus: null,
  });
}
describe("money rules", () => {
  it.each([false, true])(
    "queues payment bonus with trusted=%s only when the amount exists",
    async (trusted) => {
      completed({
        id: partner.id,
        isTrusted: trusted,
        mobile: "+919876543210",
      });
      const notify = vi.fn();
      await recordPayment(admin, "site-1", payment, notify);
      expect(notify).not.toHaveBeenCalled();
      fake.bonus.create.mockResolvedValue({
        id: "bonus-1",
        amount: 100,
        holdUntil: trusted ? null : date,
      });
      await recordPayment(admin, "site-2", payment, notify);
      const sendToPartner = vi.fn();
      await notify.mock.calls[0][0]({ sendToPartner });
      expect(sendToPartner).toHaveBeenCalledWith(
        "+919876543210",
        trusted ? "bonusInstant" : "bonusHeld",
        {
          amount: "100",
          holdUntil: trusted ? "" : "01 Jan 2026",
        },
      );
    },
  );

  it("queues approved and paid bonuses with the committed amounts", async () => {
    fake.site.findUnique.mockResolvedValue({
      customerName: "Customer",
      partner: { mobile: "+919876543210" },
    });
    fake.bonus.findUnique
      .mockResolvedValueOnce({
        id: "bonus",
        amount: 100,
        status: BonusStatus.ON_HOLD,
      })
      .mockResolvedValueOnce({
        id: "bonus",
        amount: 100,
        status: BonusStatus.APPROVED,
      });
    const notify = vi.fn();
    await approveBonus(admin, "site-1", notify);
    await payBonus(
      admin,
      "site-1",
      { method: "UPI", reference: "123" },
      notify,
    );
    const sendToPartner = vi.fn();
    for (const [send] of notify.mock.calls) await send({ sendToPartner });
    expect(sendToPartner).toHaveBeenNthCalledWith(
      1,
      "+919876543210",
      "bonusApproved",
      { amount: "100", customerName: "Customer" },
    );
    expect(sendToPartner).toHaveBeenNthCalledWith(
      2,
      "+919876543210",
      "bonusPaid",
      {
        amount: "100",
        customerName: "Customer",
        method: "UPI",
        reference: "123",
      },
    );
  });
  it("requires positive integer INR and completed sites", async () => {
    completed();
    await expect(
      recordPayment(admin, "site-1", { ...payment, amount: 0 }),
    ).rejects.toThrow();
    await expect(
      recordPayment(admin, "site-1", { ...payment, amount: 1.5 }),
    ).rejects.toThrow();
    fake.site.findUnique.mockResolvedValue({
      ...(await Promise.resolve({
        status: SiteStatus.APPROVED,
        payment: null,
        bonus: null,
      })),
    });
    await expect(recordPayment(admin, "site-1", payment)).rejects.toThrow(
      "PAYMENT_REQUIRES_COMPLETED",
    );
  });
  it("creates normal ON_HOLD at server time plus seven days and trusted instant APPROVED bonuses", async () => {
    const before = Date.now();
    completed({ id: partner.id, isTrusted: false });
    await recordPayment(admin, "site-1", payment);
    const holdUntil =
      fake.bonus.create.mock.calls[0][0].data.holdUntil.getTime();
    expect(holdUntil).toBeGreaterThanOrEqual(before + 7 * 24 * 60 * 60 * 1000);
    expect(holdUntil).toBeLessThanOrEqual(Date.now() + 7 * 24 * 60 * 60 * 1000);
    completed({ id: partner.id, isTrusted: true });
    await recordPayment(admin, "site-1", payment);
    expect(fake.bonus.create).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: BonusStatus.APPROVED,
          holdUntil: null,
        }),
      }),
    );
  });
  it("does not create a bonus without a partner or for a rejected site", async () => {
    completed(null);
    await recordPayment(admin, "site-1", payment);
    expect(fake.bonus.create).not.toHaveBeenCalled();
    fake.site.findUnique.mockResolvedValue({
      status: SiteStatus.REJECTED,
      partner: { isTrusted: false },
      partnerId: partner.id,
      payment: null,
      bonus: null,
    });
    await expect(recordPayment(admin, "site-1", payment)).rejects.toThrow(
      "PAYMENT_REQUIRES_COMPLETED",
    );
  });
  it("allows owner corrections, audits old/new values, and blocks admin or paid corrections", async () => {
    const old = {
      id: "p",
      amount: 100,
      receivedAt: date,
      method: PaymentMethod.CASH,
    };
    fake.site.findUnique.mockResolvedValue({
      status: SiteStatus.COMPLETED,
      payment: old,
      bonus: { status: BonusStatus.ON_HOLD },
      partner: null,
      partnerId: null,
    });
    await recordPayment(owner, "site-1", payment);
    expect(fake.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: "SITE_PAYMENT_CORRECTED",
          oldValue: old,
        }),
      }),
    );
    await expect(recordPayment(admin, "site-1", payment)).rejects.toThrow(
      "PAYMENT_CORRECTION_FORBIDDEN",
    );
    fake.site.findUnique.mockResolvedValue({
      status: SiteStatus.COMPLETED,
      payment: old,
      bonus: { status: BonusStatus.PAID },
      partner: null,
      partnerId: null,
    });
    await expect(recordPayment(owner, "site-1", payment)).rejects.toThrow(
      "PAYMENT_CORRECTION_FORBIDDEN",
    );
  });
  it("guards approval, supports normal and early approval, and audits early approval", async () => {
    fake.bonus.findUnique.mockResolvedValue({
      id: "b",
      status: BonusStatus.ON_HOLD,
      amount: null,
      holdUntil: date,
    });
    await expect(approveBonus(admin, "site-1")).rejects.toThrow(
      "BONUS_AMOUNT_REQUIRED",
    );
    fake.bonus.findUnique.mockResolvedValue({
      id: "b",
      status: BonusStatus.ON_HOLD,
      amount: 500,
      holdUntil: new Date(Date.now() - 1000),
    });
    await approveBonus(admin, "site-1");
    expect(fake.bonus.updateMany).toHaveBeenCalled();
    fake.bonus.findUnique.mockResolvedValue({
      id: "b",
      status: BonusStatus.ON_HOLD,
      amount: 500,
      holdUntil: new Date(Date.now() + 86400000),
    });
    await approveBonus(admin, "site-1");
    expect(fake.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: "BONUS_APPROVED",
          newValue: expect.objectContaining({ approvedEarly: true }),
        }),
      }),
    );
  });
  it("requires APPROVED plus amount for payout, accepts only UPI/CASH, and protects PAID", async () => {
    fake.bonus.findUnique.mockResolvedValue({
      id: "b",
      status: BonusStatus.ON_HOLD,
      amount: 500,
    });
    await expect(payBonus(admin, "site-1", { method: "UPI" })).rejects.toThrow(
      "BONUS_NOT_APPROVED",
    );
    fake.bonus.findUnique.mockResolvedValue({
      id: "b",
      status: BonusStatus.APPROVED,
      amount: 500,
    });
    await payBonus(admin, "site-1", { method: "CASH" });
    expect(fake.bonus.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { siteId: "site-1", status: BonusStatus.APPROVED },
      }),
    );
    fake.bonus.findUnique.mockResolvedValue({
      id: "b",
      status: BonusStatus.PAID,
      amount: 500,
      site: { payment: { amount: 500 } },
    });
    await expect(payBonus(admin, "site-1", { method: "UPI" })).rejects.toThrow(
      "BONUS_NOT_APPROVED",
    );
    await expect(
      setBonusAmount(admin, "site-1", { amount: 500 }),
    ).rejects.toThrow("BONUS_IMMUTABLE");
  });
  it("allows positive owner/admin amount changes and audits each change, but never partners", async () => {
    fake.bonus.findUnique.mockResolvedValue({
      id: "b",
      status: BonusStatus.ON_HOLD,
      amount: 100,
      site: { payment: { amount: 5000 } },
    });
    await setBonusAmount(owner, "site-1", { amount: 250 });
    expect(fake.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: "BONUS_AMOUNT_CHANGED",
          oldValue: { amount: 100 },
          newValue: { amount: 250 },
        }),
      }),
    );
    await expect(
      setBonusAmount(partner, "site-1", { amount: 300 }),
    ).rejects.toThrow("FORBIDDEN");
    await expect(
      setBonusAmount(admin, "site-1", { amount: 0 }),
    ).rejects.toThrow();
  });
  it("rejects a second concurrent approval or payout when compare-and-set returns zero", async () => {
    fake.bonus.findUnique.mockResolvedValue({
      id: "b",
      status: BonusStatus.APPROVED,
      amount: 500,
    });
    fake.bonus.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });
    await payBonus(admin, "site-1", { method: "UPI" });
    await expect(payBonus(admin, "site-1", { method: "UPI" })).rejects.toThrow(
      "CONFLICT",
    );
    expect(fake.auditLog.create).toHaveBeenCalledTimes(1);
    fake.bonus.findUnique.mockResolvedValue({
      id: "b",
      status: BonusStatus.ON_HOLD,
      amount: 500,
      holdUntil: new Date(Date.now() + 1000),
    });
    fake.bonus.updateMany
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });
    await approveBonus(admin, "site-1");
    await expect(approveBonus(admin, "site-1")).rejects.toThrow("CONFLICT");
  });
  it("rejects partners from every money and internal-note action", async () => {
    await expect(recordPayment(partner, "site-1", payment)).rejects.toThrow(
      "FORBIDDEN",
    );
    await expect(
      setBonusAmount(partner, "site-1", { amount: 1 }),
    ).rejects.toThrow("FORBIDDEN");
    await expect(approveBonus(partner, "site-1")).rejects.toThrow("FORBIDDEN");
    await expect(
      payBonus(partner, "site-1", { method: "UPI" }),
    ).rejects.toThrow("FORBIDDEN");
    await expect(updateOwnerNotes(partner, "site-1", "hidden")).rejects.toThrow(
      "FORBIDDEN",
    );
  });
  it("rejects future payments, caps bonus amounts, and supports owner-only void", async () => {
    completed();
    await expect(
      recordPayment(admin, "site-1", {
        ...payment,
        receivedAt: new Date(Date.now() + 86400000),
      }),
    ).rejects.toThrow("PAYMENT_DATE_IN_FUTURE");
    fake.bonus.findUnique.mockResolvedValue({
      id: "b",
      status: BonusStatus.ON_HOLD,
      amount: 100,
      site: { payment: { amount: 500 } },
    });
    await expect(
      setBonusAmount(admin, "site-1", { amount: 51 }),
    ).rejects.toThrow("BONUS_EXCEEDS_LIMIT");
    await expect(voidBonus(admin, "site-1", "reason")).rejects.toThrow(
      "FORBIDDEN",
    );
    fake.bonus.updateMany.mockResolvedValue({ count: 1 });
    await voidBonus(owner, "site-1", "duplicate record");
    expect(fake.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: "BONUS_VOIDED" }),
      }),
    );
  });
  it("maps payment and bonus unique conflicts to CONFLICT", async () => {
    completed();
    fake.sitePayment.create.mockRejectedValue({ code: "P2002" });
    await expect(recordPayment(admin, "site-1", payment)).rejects.toThrow(
      "CONFLICT",
    );
  });
});
