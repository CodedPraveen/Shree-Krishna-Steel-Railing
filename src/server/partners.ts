import { Role, UserStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { audit } from "@/server/audit";

export function canManagePartners(role: Role) {
  return role === Role.OWNER || role === Role.ADMIN;
}
export async function setPartnerTrusted(
  actor: { id: string; role: Role },
  partnerId: string,
  isTrusted: boolean,
) {
  if (!canManagePartners(actor.role)) throw new Error("FORBIDDEN");
  const partner = await prisma.user.findUniqueOrThrow({
    where: { id: partnerId },
  });
  if (partner.role !== Role.PARTNER) throw new Error("NOT_A_PARTNER");
  const updated = await prisma.user.update({
    where: { id: partnerId },
    data: { isTrusted },
  });
  await audit(
    "PARTNER_TRUST_CHANGED",
    "User",
    partnerId,
    actor.id,
    { isTrusted: partner.isTrusted },
    { isTrusted },
  );
  return updated;
}

export async function setPartnerStatus(
  actor: { id: string; role: Role },
  partnerId: string,
  status: UserStatus,
) {
  if (!canManagePartners(actor.role)) throw new Error("FORBIDDEN");
  const partner = await prisma.user.findUniqueOrThrow({
    where: { id: partnerId },
  });
  if (partner.role !== Role.PARTNER) throw new Error("NOT_A_PARTNER");
  const updated = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: partnerId },
      data: { status },
    });
    if (status === UserStatus.DISABLED)
      await tx.session.deleteMany({ where: { userId: partnerId } });
    await tx.auditLog.create({
      data: {
        action:
          status === UserStatus.DISABLED ? "USER_DISABLED" : "USER_ENABLED",
        entity: "User",
        entityId: partnerId,
        actorId: actor.id,
        oldValue: { status: partner.status },
        newValue: { status },
      },
    });
    return user;
  });
  return updated;
}
