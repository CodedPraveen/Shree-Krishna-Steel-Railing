import { PartnerApplicationStatus, Role, UserStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const heardFromValues = [
  "Google ad",
  "Facebook ad",
  "WhatsApp",
  "Friend or partner",
  "Other",
] as const;
export const applicationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  mobile: z.string(),
  address: z.string().trim().min(5).max(500),
  heardFrom: z.enum(heardFromValues),
});
export const INTERNAL_DUPLICATE_MESSAGE =
  "An application for this number is already under review. We will call you.";
export function applicationStatusMessage(status: PartnerApplicationStatus) {
  if (status === PartnerApplicationStatus.APPROVED)
    return "Approved - you can now log in";
  if (status === PartnerApplicationStatus.REJECTED)
    return "Not approved at this time";
  return "Under review";
}
export function ownerWhatsAppLink(input: {
  name: string;
  mobile: string;
  address: string;
  heardFrom: string;
}) {
  const owner = process.env.OWNER_MOBILE?.replace(/\D/g, "");
  if (!owner) return null;
  const message = [
    `New partner application`,
    `Name: ${input.name}`,
    `Mobile: ${input.mobile}`,
    `Address: ${input.address}`,
    `Heard about us: ${input.heardFrom}`,
  ].join("\n");
  return `https://wa.me/${owner}?text=${encodeURIComponent(message)}`;
}

export async function approveApplication(
  id: string,
  reviewerId: string,
  verificationNotes: string,
) {
  return prisma.$transaction(async (tx) => {
    const application = await tx.partnerApplication.findUnique({
      where: { id },
    });
    if (!application) throw new Error("NOT_FOUND");
    if (application.status !== PartnerApplicationStatus.PENDING)
      throw new Error("CONFLICT");
    const existing = await tx.user.findUnique({
      where: { mobile: application.mobile },
    });
    if (existing) throw new Error("MOBILE_ALREADY_REGISTERED");
    const user = await tx.user.create({
      data: {
        name: application.name,
        mobile: application.mobile,
        address: application.address,
        role: Role.PARTNER,
        status: UserStatus.ACTIVE,
      },
    });
    const updated = await tx.partnerApplication.update({
      where: { id },
      data: {
        status: PartnerApplicationStatus.APPROVED,
        kycStatus: "VERIFIED",
        verificationNotes: verificationNotes.trim() || null,
        reviewedById: reviewerId,
        reviewedAt: new Date(),
      },
    });
    await tx.auditLog.create({
      data: {
        action: "PARTNER_APPLICATION_APPROVED",
        entity: "PartnerApplication",
        entityId: id,
        actorId: reviewerId,
        oldValue: { status: application.status },
        newValue: {
          status: updated.status,
          kycStatus: updated.kycStatus,
          userId: user.id,
        },
      },
    });
    return user;
  });
}
