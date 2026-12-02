# Phases and milestones

## Phase 1: Foundation

Scope: repo, Next.js, Prisma + Supabase, roles and permissions, mobile OTP login, deployment pipeline.

Deliverables: environments, migrations, session/auth foundation, role guards, CI/deploy, health check. Acceptance: owner/admin/partner can authenticate in a non-production environment and unauthorized access is blocked. Dependencies: hosting, database, OTP provider decision.

## Phase 2: Core flow

Scope: partner management, site submission, owner verification, completion, payment record, bonus + seven-day wait, audit log, admin dashboard, partner dashboard.

Acceptance: a site can move through the documented lifecycle; duplicate mobiles are blocked; Owner/Admin can set a per-site free-entry bonus; bonus moves NOT_DUE -> ON_HOLD -> APPROVED -> PAID; early approval is audited; partners see only their records and hold-until dates. Dependencies: Phase 1 and confirmed open questions affecting KYC.

## Phase 3: Public website and content manager

Scope: home page, real photos, testimonials, WhatsApp quote button, admin editing of photos and testimonials.

Acceptance: public pages work on mobile; published content is owner-managed; uploads are protected; quote action reaches the configured WhatsApp destination. Dependencies: storage and content policy.

## Phase 4: Partner self-apply with KYC, and automatic WhatsApp notifications

Scope: public application, owner review, mandatory KYC checks, WhatsApp Business API notifications.

Acceptance: applications remain pending until verified; required checks are enforced; approved templates send the owner notification with all required fields and partner mobile; failures are observable. Dependencies: KYC decision, Meta verification, consent/templates.

## Phase 5: Help-center AI agent and ads tracking

Scope: floating bottom-right help bubble answering how the website works, fallback to customer care number, Meta Pixel, Google tag, UTM source on leads.

Acceptance: help answers are bounded to approved product knowledge and fall back safely; tracking captures documented attribution with consent behavior. Dependencies: approved help content, customer-care number, analytics IDs/privacy decisions.

## Backlog after Phase 5

Materials tracking and profit tracking.
