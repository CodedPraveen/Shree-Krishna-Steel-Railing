# Architecture

```mermaid
flowchart LR
 U[Browser] --> N[Next.js app]
 N --> A[Auth and authorization]
 N --> D[Domain services]
 D --> P[(Postgres via Prisma)]
 N --> S[Supabase Storage]
 D --> W[WhatsApp Business API]
 D --> O[SMS OTP provider]
 N --> T[Meta Pixel / Google tag]
```

## Components

- Next.js App Router: public pages, partner dashboard, admin dashboard, route handlers/server actions.
- Auth: mobile OTP sessions with role-aware authorization.
- Domain services: site state transitions, duplicate checks, bonus eligibility, audit events.
- Prisma/Postgres: transactional business records and audit trail.
- Supabase Storage: portfolio photos with controlled upload and public delivery policy.
- Integrations: SMS OTP, WhatsApp Business API, Meta/Google tracking.

## Suggested structure

```text
src/app/(public)/
src/app/(partner)/
src/app/(admin)/
src/app/api/
src/components/
src/server/auth/  src/server/domain/  src/server/db/
src/lib/validation/  src/lib/integrations/
prisma/schema.prisma  tests/unit/  tests/integration/  tests/e2e/
```

## Environments

Use local development, preview/staging, and production. Each has separate database, storage bucket/policies, OTP credentials, WhatsApp credentials, and analytics identifiers. Secrets are environment variables or a managed secret store. Development and testing use Vercel Hobby with test data only. Production uses Supabase Postgres/Storage plus Vercel; Vercel Hobby is non-commercial, so before launch with real partners and customers the project must upgrade to Vercel Pro or move to another host.

## Localization

English is first. Keep all user-facing strings in an i18n-ready structure so Hindi can be added later without changing domain logic.
