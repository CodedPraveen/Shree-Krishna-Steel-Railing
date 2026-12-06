CREATE TYPE "PartnerApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TABLE "PartnerApplication" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "mobile" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "heardFrom" TEXT NOT NULL,
  "status" "PartnerApplicationStatus" NOT NULL DEFAULT 'PENDING',
  "kycStatus" TEXT NOT NULL DEFAULT 'PENDING',
  "rejectionReason" TEXT,
  "verificationNotes" TEXT,
  "reviewedById" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PartnerApplication_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PartnerApplication_mobile_key" ON "PartnerApplication"("mobile");
CREATE INDEX "PartnerApplication_status_createdAt_idx" ON "PartnerApplication"("status", "createdAt");
ALTER TABLE "PartnerApplication" ADD CONSTRAINT "PartnerApplication_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
