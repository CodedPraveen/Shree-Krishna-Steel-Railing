CREATE TYPE "NotificationType" AS ENUM ('WHATSAPP');
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');
CREATE TABLE "Notification" (
  "id" TEXT PRIMARY KEY,
  "type" "NotificationType" NOT NULL DEFAULT 'WHATSAPP',
  "recipientMobile" TEXT NOT NULL,
  "template" TEXT NOT NULL,
  "data" JSONB NOT NULL,
  "waLink" TEXT,
  "status" "NotificationStatus" NOT NULL DEFAULT 'PENDING',
  "sentById" TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "sentAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Notification_status_createdAt_idx" ON "Notification"("status", "createdAt");
