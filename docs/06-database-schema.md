# Database schema

## Tables and key fields

- `User`: id, role (`OWNER`, `ADMIN`, `PARTNER`), name, mobile, address, trusted, status, timestamps.
- `OtpChallenge`: id, mobile, provider reference, expiresAt, attempts, consumedAt, createdAt.
- `PartnerApplication`: id, name, mobile, address, notes, status, KYC check metadata, reviewedBy, reviewedAt.
- `Site`: id, partnerId, customerName, customerMobile, address, approximateLength, workType, notes, status, selfReferral, submittedBy, approvedBy, approvedAt, completedAt, paidAt, createdAt, updatedAt.
- `Bonus`: id, siteId, partnerId, amountInr, eligibleAt, status, paidAt, paidBy, notes.
- `AuditEvent`: id, actorId, entityType, entityId, action, oldValue JSON, newValue JSON, createdAt.
- `PortfolioPhoto`: id, storagePath, caption, sortOrder, published, createdBy, timestamps.
- `Testimonial`: id, customerName, quote, photoId optional, published, sortOrder, createdBy, timestamps.
- `LeadAttribution`: id, siteId or applicationId, source, medium, campaign, content, term, capturedAt.

## Relations and indexes

`User` has many `Site` and `AuditEvent`; `Site` belongs to a partner and has one `Bonus`; `PartnerApplication` may become a `User`. Add unique normalized mobile indexes for users and sites, an index on `(partnerId, createdAt)`, status indexes, and audit `(entityType, entityId, createdAt)`. Duplicate customer mobile uniqueness must be enforced transactionally, not only in the UI.

## Draft Prisma schema

```prisma
enum Role { OWNER ADMIN PARTNER }
enum SiteStatus { SUBMITTED APPROVED REJECTED COMPLETED PAID }
enum BonusStatus { PENDING_WAIT DUE PAID }
model User { id String @id @default(cuid()); role Role; name String; mobile String @unique; address String?; trusted Boolean @default(false); sites Site[]; createdAt DateTime @default(now()); updatedAt DateTime @updatedAt }
model Site { id String @id @default(cuid()); partnerId String; partner User @relation(fields: [partnerId], references: [id]); customerName String; customerMobile String; address String; approximateLength String; workType String; notes String?; status SiteStatus @default(SUBMITTED); selfReferral Boolean @default(false); createdAt DateTime @default(now()); updatedAt DateTime @updatedAt; bonus Bonus?; @@index([partnerId, createdAt]); @@index([customerMobile]) }
model Bonus { id String @id @default(cuid()); siteId String @unique; site Site @relation(fields: [siteId], references: [id]); partnerId String; amountInr Int; eligibleAt DateTime; status BonusStatus @default(PENDING_WAIT); paidAt DateTime?; paidBy String? }
model AuditEvent { id String @id @default(cuid()); actorId String; entityType String; entityId String; action String; oldValue Json?; newValue Json?; createdAt DateTime @default(now()); @@index([entityType, entityId, createdAt]) }
```

This is a draft, not permission to omit application fields or constraints. Final schema must include OTP, applications, content, attribution, and full audit relations.
