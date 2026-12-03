CREATE TYPE "SiteSource" AS ENUM ('PARTNER_APP', 'PHONE', 'WHATSAPP', 'WALK_IN');
CREATE TYPE "SiteStatus" AS ENUM ('NEW', 'APPROVED', 'REJECTED', 'COMPLETED');

CREATE TABLE "Site" (
  "id" TEXT NOT NULL,
  "partnerId" TEXT,
  "customerName" TEXT NOT NULL,
  "customerMobile" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "approxLength" TEXT NOT NULL,
  "workType" TEXT NOT NULL,
  "notes" TEXT,
  "source" "SiteSource" NOT NULL,
  "status" "SiteStatus" NOT NULL DEFAULT 'NEW',
  "selfReferral" BOOLEAN NOT NULL DEFAULT false,
  "createdById" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Site_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SiteStatusHistory" (
  "id" TEXT NOT NULL,
  "siteId" TEXT NOT NULL,
  "fromStatus" "SiteStatus",
  "toStatus" "SiteStatus" NOT NULL,
  "changedById" TEXT NOT NULL,
  "reason" TEXT,
  "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SiteStatusHistory_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Site_customerMobile_key" ON "Site"("customerMobile");
CREATE INDEX "Site_partnerId_createdAt_idx" ON "Site"("partnerId", "createdAt");
CREATE INDEX "Site_status_createdAt_idx" ON "Site"("status", "createdAt");
CREATE INDEX "SiteStatusHistory_siteId_at_idx" ON "SiteStatusHistory"("siteId", "at");
ALTER TABLE "Site" ADD CONSTRAINT "Site_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Site" ADD CONSTRAINT "Site_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SiteStatusHistory" ADD CONSTRAINT "SiteStatusHistory_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SiteStatusHistory" ADD CONSTRAINT "SiteStatusHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

