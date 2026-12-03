import { Role, SiteSource, SiteStatus, UserStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { normalizeIndianMobile } from "@/server/auth/mobile";
import { allowRateLimit } from "@/server/security/rate-limit";
import { t } from "@/lib/i18n";

export const siteInputSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerMobile: z.string().trim(),
  address: z.string().trim().min(5).max(500),
  approxLength: z.string().trim().min(1).max(120),
  workType: z.string().trim().min(2).max(120),
  notes: z.string().trim().max(1000).optional().transform((value) => value || undefined),
  partnerId: z.string().cuid().nullable().optional(),
  source: z.nativeEnum(SiteSource).optional(),
});

export function siteStatusLabel(status: SiteStatus) {
  return ({ NEW: t("waitingOwnerCall"), APPROVED: t("verified"), REJECTED: t("notAccepted"), COMPLETED: t("completed") } as const)[status];
}

export async function listSitesForUser(user: { id: string; role: Role }) {
  return prisma.site.findMany({
    where: user.role === Role.PARTNER ? { partnerId: user.id } : undefined,
    orderBy: { createdAt: "desc" },
    select: { id: true, customerName: true, customerMobile: true, address: true, approxLength: true, workType: true, notes: true, source: true, status: true, selfReferral: user.role === Role.OWNER || user.role === Role.ADMIN, createdAt: true, partnerId: true },
  });
}

export async function getSiteForUser(id: string, user: { id: string; role: Role }) {
  return prisma.site.findFirst({ where: { id, ...(user.role === Role.PARTNER ? { partnerId: user.id } : {}) }, include: { statusHistory: { orderBy: { at: "asc" } } } });
}

export async function createSite(actor: { id: string; role: Role }, input: unknown) {
  const data = siteInputSchema.parse(input);
  const customerMobile = normalizeIndianMobile(data.customerMobile);
  const partnerId = actor.role === Role.PARTNER ? actor.id : data.partnerId ?? null;
  const source = actor.role === Role.PARTNER ? SiteSource.PARTNER_APP : data.source;
  if (!source) throw new Error("VALIDATION_ERROR");
  if (actor.role === Role.PARTNER && !allowRateLimit(`site:${actor.id}`, 10, 60 * 60 * 1000)) throw new Error("SITE_RATE_LIMITED");
  if (partnerId) {
    const partner = await prisma.user.findFirst({ where: { id: partnerId, role: Role.PARTNER, status: UserStatus.ACTIVE } });
    if (!partner) throw new Error("INVALID_PARTNER");
  }
  const selfReferral = actor.role === Role.PARTNER && customerMobile === normalizeIndianMobile((await prisma.user.findUniqueOrThrow({ where: { id: actor.id }, select: { mobile: true } })).mobile);
  try {
    return await prisma.$transaction(async (tx) => {
      const site = await tx.site.create({ data: { ...data, notes: data.notes, customerMobile, partnerId, source, selfReferral, createdById: actor.id, status: SiteStatus.NEW }, select: { id: true, customerName: true, customerMobile: true, address: true, approxLength: true, workType: true, notes: true, source: true, status: true, selfReferral: true, partnerId: true, createdAt: true } });
      await tx.siteStatusHistory.create({ data: { siteId: site.id, toStatus: SiteStatus.NEW, changedById: actor.id, reason: "Site created" } });
      await tx.auditLog.create({ data: { action: "SITE_CREATED", entity: "Site", entityId: site.id, actorId: actor.id, newValue: { status: SiteStatus.NEW, partnerId, source, selfReferral } } });
      return site;
    });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") throw new Error("DUPLICATE_CUSTOMER_MOBILE");
    throw error;
  }
}
