# Phases and milestones

## Phase 1: Foundation

Scope: repo, Next.js, Prisma + Supabase, roles and permissions, mobile OTP login, deployment pipeline.

Deliverables: environments, migrations, session/auth foundation, role guards, CI/deploy, health check. Acceptance: owner/admin/partner can authenticate in a non-production environment and unauthorized access is blocked. Dependencies: hosting, database, OTP provider decision.

Phase 1 acceptance status: [x] Next.js App Router + TypeScript + Tailwind; [x] Prisma schema, migration workflow, and owner seed; [x] mobile OTP foundation with hashed five-minute codes, five attempts, generic unknown-mobile response, provider abstraction, and rate limits; [x] secure cookie sessions and logout; [x] middleware plus server-side role checks; [x] owner/admin user management with role restrictions; [x] login, partner placeholder, and admin placeholder pages; [x] required audit events; [x] unit foundation tests; [x] lint, formatting, typecheck, CI workflow, and local README instructions.

### Phase 1 deployment notes

Use Supabase Postgres for `DATABASE_URL` and run the first Prisma migration from a controlled environment. Deploy the Next.js app with Vercel, configure the build command `npm run build`, and add `DATABASE_URL`, `SESSION_SECRET`, `OWNER_NAME`, and `OWNER_MOBILE` as Vercel environment variables. Run the owner seed once against the intended environment. Configure separate Vercel environments and Supabase projects or credentials for preview and production. The production SMS provider remains stubbed until India DLT registration and provider credentials are approved.

Launch checklist: [ ] Set real owner phone, WhatsApp number, address, and working hours in `src/content/home.ts`; Vercel production builds fail clearly while any remain placeholders. Local development and Vercel preview builds may use placeholders. [ ] Configure a real SMS provider for production (`SMS_PROVIDER=india` and `SMS_PROVIDER_API_KEY`); DevSmsProvider is forbidden in production, preview login is disabled, and OTP codes are never logged outside local development.

## Phase 2: Core flow

Scope: partner management, site submission, owner verification, completion, payment record, bonus + seven-day wait, audit log, admin dashboard, partner dashboard.

Acceptance: [x] Owner/Admin partner management page lists searchable partners with name, mobile, address, status, and isTrusted; [x] partner detail edits name/address and enables/disables accounts; [x] only Owner/Admin can change isTrusted and the change is audited; [x] disabling removes active sessions; [x] partner and admin site submission with source, duplicate blocking, self-referral flagging, normalized mobile, rate limit, history, audit, and server-side partner isolation. Remaining Phase 2 acceptance: a site can move through the documented lifecycle; Owner/Admin can set a per-site free-entry bonus; bonus moves NOT_DUE -> ON_HOLD -> APPROVED -> PAID; early approval is audited; partners see only their records and hold-until dates. Dependencies: Phase 1 and confirmed open questions affecting KYC.

## Phase 3: Public website and content manager

Scope: home page, real photos, testimonials, WhatsApp quote button, admin editing of photos and testimonials.

Acceptance: [x] mobile-first public homepage with header, hero, trust strip, services, recent-work slots, customer steps, testimonials slot, partner section, and footer; [x] typed content module with explicit placeholders for missing real data; [x] English-first i18n-ready copy; [x] WhatsApp/tel link builders; [x] semantic/accessibility smoke test. Remaining Phase 3 acceptance: public pages work on mobile; published content is owner-managed; uploads are protected; quote action reaches the configured WhatsApp destination. Dependencies: real owner content, storage, and content policy.

## Phase 4: Partner self-apply with KYC, and automatic WhatsApp notifications

Scope: public application, owner review, mandatory KYC checks, WhatsApp Business API notifications.

Acceptance: applications remain pending until verified; required checks are enforced; approved templates send the owner notification with all required fields and partner mobile; failures are observable. Dependencies: KYC decision, Meta verification, consent/templates.

## Phase 5: Help-center AI agent and ads tracking

Scope: floating bottom-right help bubble answering how the website works, fallback to customer care number, Meta Pixel, Google tag, UTM source on leads.

Acceptance: help answers are bounded to approved product knowledge and fall back safely; tracking captures documented attribution with consent behavior. Dependencies: approved help content, customer-care number, analytics IDs/privacy decisions.

## Backlog after Phase 5

Materials tracking and profit tracking.
