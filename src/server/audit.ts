import { prisma } from "@/lib/prisma";
export async function audit(
  action: string,
  entity: string,
  entityId?: string,
  actorId?: string,
  oldValue?: unknown,
  newValue?: unknown,
) {
  return prisma.auditLog.create({
    data: {
      action,
      entity,
      entityId,
      actorId,
      oldValue: oldValue as object,
      newValue: newValue as object,
    },
  });
}
