import {
  BonusPayMethod,
  BonusStatus,
  PaymentMethod,
  Role,
  SiteStatus,
} from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { allowRateLimit } from "@/server/security/rate-limit";
import type { scheduleWhatsApp } from "@/server/notifications/whatsapp";

export const MAX_BONUS_PERCENT_OF_PAYMENT = Number(
  process.env.MAX_BONUS_PERCENT_OF_PAYMENT ?? 10,
);

const admin = (role: Role) => {
  if (role !== Role.OWNER && role !== Role.ADMIN) throw new Error("FORBIDDEN");
};
const paymentSchema = z.object({
  amount: z.number().int().positive(),
  receivedAt: z.coerce.date(),
  method: z.nativeEnum(PaymentMethod),
  note: z.string().trim().max(500).optional(),
});
const amountSchema = z.object({ amount: z.number().int().positive() });
const paySchema = z.object({
  method: z.nativeEnum(BonusPayMethod),
  reference: z.string().trim().max(120).optional(),
});
const transitions: Record<SiteStatus, SiteStatus[]> = {
  NEW: [SiteStatus.APPROVED, SiteStatus.REJECTED],
  APPROVED: [SiteStatus.COMPLETED],
  REJECTED: [],
  COMPLETED: [],
};
export function canTransition(from: SiteStatus, to: SiteStatus) {
  return transitions[from].includes(to);
}

export async function reviewSite(
  actor: { id: string; role: Role },
  siteId: string,
  toStatus: SiteStatus,
  reason?: string,
) {
  admin(actor.role);
  if (!allowRateLimit(`review:${actor.id}`, 30, 60_000))
    throw new Error("RATE_LIMITED");
  if (toStatus === SiteStatus.REJECTED && !reason?.trim())
    throw new Error("REASON_REQUIRED");
  return prisma.$transaction(async (tx) => {
    const site = await tx.site.findUnique({ where: { id: siteId } });
    if (!site || !canTransition(site.status, toStatus))
      throw new Error("INVALID_TRANSITION");
    const updated = await tx.site.updateMany({
      where: { id: siteId, status: site.status },
      data: { status: toStatus },
    });
    if (updated.count !== 1) throw new Error("CONFLICT");
    await tx.siteStatusHistory.create({
      data: {
        siteId,
        fromStatus: site.status,
        toStatus,
        changedById: actor.id,
        reason: reason?.trim(),
      },
    });
    await tx.auditLog.create({
      data: {
        action: "SITE_STATUS_CHANGED",
        entity: "Site",
        entityId: siteId,
        actorId: actor.id,
        oldValue: { status: site.status },
        newValue: { status: toStatus, reason: reason?.trim() },
      },
    });
    return { ...site, status: toStatus };
  });
}

export async function updateOwnerNotes(
  actor: { id: string; role: Role },
  siteId: string,
  notes: string,
) {
  admin(actor.role);
  if (!allowRateLimit(`notes:${actor.id}`, 30, 60_000))
    throw new Error("RATE_LIMITED");
  const value = z.string().trim().max(2000).parse(notes);
  return prisma.$transaction(async (tx) => {
    const old = await tx.site.findUniqueOrThrow({
      where: { id: siteId },
      select: { internalOwnerNotes: true },
    });
    const site = await tx.site.update({
      where: { id: siteId },
      data: { internalOwnerNotes: value || null },
    });
    await tx.auditLog.create({
      data: {
        action: "SITE_INTERNAL_NOTE_CHANGED",
        entity: "Site",
        entityId: siteId,
        actorId: actor.id,
        oldValue: { notes: old.internalOwnerNotes },
        newValue: { notes: value || null },
      },
    });
    return site;
  });
}

export async function recordPayment(
  actor: { id: string; role: Role },
  siteId: string,
  input: unknown,
  notify?: typeof scheduleWhatsApp,
) {
  admin(actor.role);
  const data = paymentSchema.parse(input);
  const now = new Date();
  if (data.receivedAt > now) throw new Error("PAYMENT_DATE_IN_FUTURE");
  if (!allowRateLimit(`payment:${actor.id}`, 20, 60_000))
    throw new Error("RATE_LIMITED");
  const { payment, delivery } = await prisma
    .$transaction(async (tx) => {
      const site = await tx.site.findUnique({
        where: { id: siteId },
        include: { payment: true, bonus: true, partner: true },
      });
      if (!site || site.status !== SiteStatus.COMPLETED)
        throw new Error("PAYMENT_REQUIRES_COMPLETED");
      if (site.payment) {
        if (
          actor.role !== Role.OWNER ||
          site.bonus?.status === BonusStatus.PAID
        )
          throw new Error("PAYMENT_CORRECTION_FORBIDDEN");
        if (site.bonus?.amount && site.bonus.amount > data.amount)
          throw new Error("BONUS_EXCEEDS_PAYMENT");
        const updated = await tx.sitePayment.update({
          where: { siteId },
          data,
        });
        await tx.auditLog.create({
          data: {
            action: "SITE_PAYMENT_CORRECTED",
            entity: "SitePayment",
            entityId: updated.id,
            actorId: actor.id,
            oldValue: site.payment,
            newValue: data,
          },
        });
        return { payment: updated, delivery: null };
      }
      const payment = await tx.sitePayment.create({
        data: { siteId, ...data, recordedById: actor.id },
      });
      let delivery: {
        mobile: string;
        amount: number;
        holdUntil: Date | null;
        trusted: boolean;
      } | null = null;
      if (site.partnerId && site.partner) {
        const trusted = site.partner.isTrusted;
        const status = trusted ? BonusStatus.APPROVED : BonusStatus.ON_HOLD;
        const bonus = await tx.bonus.create({
          data: {
            siteId,
            partnerId: site.partnerId,
            status,
            holdUntil: trusted
              ? null
              : new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
            approvedAt: trusted ? new Date() : null,
            approvedById: trusted ? actor.id : null,
          },
        });
        if (bonus.amount != null)
          delivery = {
            mobile: site.partner.mobile,
            amount: bonus.amount,
            holdUntil: bonus.holdUntil,
            trusted,
          };
        await tx.auditLog.create({
          data: {
            action: "BONUS_CREATED",
            entity: "Bonus",
            entityId: bonus.id,
            actorId: actor.id,
            newValue: {
              status,
              reason: trusted ? "trusted partner" : undefined,
            },
          },
        });
      }
      await tx.auditLog.create({
        data: {
          action: "SITE_PAYMENT_RECORDED",
          entity: "SitePayment",
          entityId: payment.id,
          actorId: actor.id,
          newValue: data,
        },
      });
      return { payment, delivery };
    })
    .catch((error: unknown) => {
      if (
        typeof error === "object" &&
        error &&
        "code" in error &&
        error.code === "P2002"
      )
        throw new Error("CONFLICT");
      throw error;
    });
  if (delivery)
    notify?.((n) =>
      n.sendToPartner(
        delivery.mobile,
        delivery.trusted ? "bonusInstant" : "bonusHeld",
        {
          amount: String(delivery.amount),
          holdUntil:
            delivery.holdUntil?.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              timeZone: "Asia/Kolkata",
            }) ?? "",
        },
      ),
    );
  return payment;
}

export async function setBonusAmount(
  actor: { id: string; role: Role },
  siteId: string,
  input: unknown,
) {
  admin(actor.role);
  const { amount } = amountSchema.parse(input);
  return prisma.$transaction(async (tx) => {
    if (!allowRateLimit(`bonus-amount:${actor.id}`, 20, 60_000))
      throw new Error("RATE_LIMITED");
    const bonus = await tx.bonus.findUnique({
      where: { siteId },
      include: { site: { include: { payment: true } } },
    });
    if (
      !bonus ||
      bonus.status === BonusStatus.PAID ||
      bonus.status === BonusStatus.VOID
    )
      throw new Error("BONUS_IMMUTABLE");
    if (!bonus.site.payment) throw new Error("PAYMENT_NOT_RECORDED");
    if (
      amount > bonus.site.payment.amount ||
      amount >
        Math.floor(
          (bonus.site.payment.amount * MAX_BONUS_PERCENT_OF_PAYMENT) / 100,
        )
    )
      throw new Error("BONUS_EXCEEDS_LIMIT");
    if (bonus.status === BonusStatus.APPROVED && actor.role !== Role.OWNER)
      throw new Error("FORBIDDEN");
    const updated = await tx.bonus.updateMany({
      where: { siteId, status: { not: BonusStatus.PAID } },
      data: {
        amount,
        amountSetById: actor.id,
        amountSetAt: new Date(),
        status:
          bonus.status === BonusStatus.NOT_DUE
            ? BonusStatus.ON_HOLD
            : bonus.status,
      },
    });
    if (updated.count !== 1) throw new Error("CONFLICT");
    await tx.auditLog.create({
      data: {
        action: "BONUS_AMOUNT_CHANGED",
        entity: "Bonus",
        entityId: bonus.id,
        actorId: actor.id,
        oldValue: { amount: bonus.amount },
        newValue: { amount },
      },
    });
    return updated;
  });
}

export async function voidBonus(
  actor: { id: string; role: Role },
  siteId: string,
  reason: string,
) {
  if (actor.role !== Role.OWNER) throw new Error("FORBIDDEN");
  const value = z.string().trim().min(1).max(500).parse(reason);
  return prisma.$transaction(async (tx) => {
    const result = await tx.bonus.updateMany({
      where: { siteId, status: { not: BonusStatus.PAID } },
      data: {
        status: BonusStatus.VOID,
        voidReason: value,
        voidedAt: new Date(),
        voidedById: actor.id,
      },
    });
    if (result.count !== 1) throw new Error("BONUS_IMMUTABLE");
    await tx.auditLog.create({
      data: {
        action: "BONUS_VOIDED",
        entity: "Bonus",
        entityId: siteId,
        actorId: actor.id,
        newValue: { status: BonusStatus.VOID, reason: value },
      },
    });
    return result;
  });
}
export async function approveBonus(
  actor: { id: string; role: Role },
  siteId: string,
  notify?: typeof scheduleWhatsApp,
) {
  admin(actor.role);
  const { updated, bonus } = await prisma.$transaction(async (tx) => {
    const bonus = await tx.bonus.findUnique({ where: { siteId } });
    if (!bonus || !bonus.amount) throw new Error("BONUS_AMOUNT_REQUIRED");
    if (bonus.status !== BonusStatus.ON_HOLD)
      throw new Error("INVALID_BONUS_TRANSITION");
    const early = !!bonus.holdUntil && bonus.holdUntil > new Date();
    const updated = await tx.bonus.updateMany({
      where: { siteId, status: BonusStatus.ON_HOLD },
      data: {
        status: BonusStatus.APPROVED,
        approvedById: actor.id,
        approvedAt: new Date(),
        approvedEarly: early,
      },
    });
    if (updated.count !== 1) throw new Error("CONFLICT");
    await tx.auditLog.create({
      data: {
        action: "BONUS_APPROVED",
        entity: "Bonus",
        entityId: bonus.id,
        actorId: actor.id,
        oldValue: { status: bonus.status },
        newValue: { status: BonusStatus.APPROVED, approvedEarly: early },
      },
    });
    return { updated, bonus };
  });
  notify?.(async (n) => {
    const site = await prisma.site.findUnique({
      where: { id: siteId },
      select: { customerName: true, partner: { select: { mobile: true } } },
    });
    if (site?.partner)
      await n.sendToPartner(site.partner.mobile, "bonusApproved", {
        amount: String(bonus.amount),
        customerName: site.customerName,
      });
  });
  return updated;
}
export async function payBonus(
  actor: { id: string; role: Role },
  siteId: string,
  input: unknown,
  notify?: typeof scheduleWhatsApp,
) {
  admin(actor.role);
  const data = paySchema.parse(input);
  const { result, bonus } = await prisma.$transaction(async (tx) => {
    const bonus = await tx.bonus.findUnique({ where: { siteId } });
    if (!bonus || bonus.status !== BonusStatus.APPROVED || !bonus.amount)
      throw new Error("BONUS_NOT_APPROVED");
    const result = await tx.bonus.updateMany({
      where: { siteId, status: BonusStatus.APPROVED },
      data: {
        status: BonusStatus.PAID,
        paidById: actor.id,
        paidAt: new Date(),
        payMethod: data.method,
        payReference: data.reference,
      },
    });
    if (result.count !== 1) throw new Error("CONFLICT");
    await tx.auditLog.create({
      data: {
        action: "BONUS_PAID",
        entity: "Bonus",
        entityId: bonus.id,
        actorId: actor.id,
        oldValue: { status: bonus.status },
        newValue: {
          status: BonusStatus.PAID,
          method: data.method,
          reference: data.reference,
        },
      },
    });
    return { result, bonus };
  });
  notify?.(async (n) => {
    const site = await prisma.site.findUnique({
      where: { id: siteId },
      select: { customerName: true, partner: { select: { mobile: true } } },
    });
    if (site?.partner)
      await n.sendToPartner(site.partner.mobile, "bonusPaid", {
        amount: String(bonus.amount),
        customerName: site.customerName,
        method: data.method,
        reference: data.reference ?? "",
      });
  });
  return result;
}
