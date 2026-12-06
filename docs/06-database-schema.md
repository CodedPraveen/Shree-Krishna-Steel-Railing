# Database schema

## Tables and key fields

- User: id, role (OWNER, ADMIN, PARTNER), name, mobile, address, isTrusted boolean default false, status, timestamps. No partner-level bonus amount field.
- OtpChallenge: id, mobile, provider reference, expiresAt, attempts, consumedAt, createdAt.
- PartnerApplication: id, name, unique normalized mobile, address, heardFrom, status (`PENDING`, `APPROVED`, `REJECTED`), KYC status, owner verification-call notes, internal rejection reason, reviewedBy, reviewedAt, timestamps.
- Site: id, nullable partnerId, customerName, normalized customerMobile, address, approxLength free text, workType, notes, source, status (`NEW`, `APPROVED`, `REJECTED`, `COMPLETED`), selfReferral, createdById, createdAt. Bonus/payment fields are intentionally not part of this submission slice.
- SiteStatusHistory: siteId, fromStatus nullable for creation, toStatus, changedById, optional reason, at.
- SitePayment: one per site, positive INR amount, receivedAt, method, note, recordedById.
- Bonus: one per partner site, nullable amount, hold/approval/payment fields, offline payout fields, and immutable PAID state.
- Bonus also supports owner-only VOID with reason/time/actor. SitePayment and Bonus relations restrict Site deletion. Database checks enforce positive amounts and required PAID fields.
- AuditEvent: id, actorId, entityType, entityId, action, oldValue JSON, newValue JSON, createdAt.
- PortfolioPhoto, Testimonial, and LeadAttribution: content and attribution fields as previously defined.

## Relations and indexes

`Site.sourceUtm` is nullable text containing the validated UTM source, medium, and campaign as JSON when present.

User has many Site and AuditEvent; Site optionally belongs to a partner and always records its creator. Add a unique normalized customer mobile index, (partnerId, createdAt), status indexes, and audit (entity, entityId, createdAt). Duplicate customer mobile uniqueness is transactional. Only Owner/Admin may update isTrusted; the change is audited.

## Draft Prisma schema

```prisma
enum Role { OWNER ADMIN PARTNER }
enum SiteStatus { SUBMITTED APPROVED REJECTED COMPLETED PAID }
enum BonusStatus { NOT_DUE ON_HOLD APPROVED PAID }
model User { id String @id @default(cuid()); role Role; name String; mobile String @unique; address String?; isTrusted Boolean @default(false); sites Site[]; createdAt DateTime @default(now()); updatedAt DateTime @updatedAt }
model Site { id String @id @default(cuid()); partnerId String; partner User @relation(fields: [partnerId], references: [id]); customerName String; customerMobile String; address String; approximateLength String; workType String; notes String?; status SiteStatus @default(SUBMITTED); selfReferral Boolean @default(false); paymentConfirmedAt DateTime?; bonusAmount Int?; bonusSetBy String?; bonusSetAt DateTime?; bonusStatus BonusStatus @default(NOT_DUE); bonusApprovedBy String?; bonusApprovedAt DateTime?; earlyApproval Boolean @default(false); bonusPaidAt DateTime?; bonusPaidBy String?; createdAt DateTime @default(now()); updatedAt DateTime @updatedAt; @@index([partnerId, createdAt]); @@index([customerMobile]) }
model AuditEvent { id String @id @default(cuid()); actorId String; entityType String; entityId String; action String; oldValue Json?; newValue Json?; createdAt DateTime @default(now()); @@index([entityType, entityId, createdAt]) }
```

Phase 1 contains the User, OtpCode, Session, and AuditLog foundation. Phase 2 adds the partner-management migration for User.isTrusted and uses AuditLog for trusted-flag, profile, and account-status changes. Partner applications are stored in the `PartnerApplication` table; internal notes and rejection reasons are admin-only.
