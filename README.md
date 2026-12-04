# SteelRail Partner Platform

A website for a steel railing business in India with two parts:

1. **Partner platform:** partners log in with a mobile number and OTP and
   submit customers ("sites"). The owner calls the customer, approves the
   site, marks it complete, and records the payment. After the wait period,
   the partner's flat bonus is paid offline (cash or UPI) and recorded here.
2. **Public website:** a portfolio with real project photos and testimonials,
   which the owner manages from the admin panel.

The system is a record book. It never handles money.

## Stack

Next.js, TypeScript, Postgres, Prisma, Supabase

## Docs

All decisions, rules and architecture are in the [`/docs`](./docs) folder.
Start with `docs/README.md`. The docs are the source of truth.

## Run locally

1. Copy `.env.example` to `.env` and set `DATABASE_URL`, `SESSION_SECRET`, `OWNER_NAME`, and `OWNER_MOBILE`.
2. Install dependencies with `npm install`.
3. Generate Prisma Client with `npm run db:generate`.
4. Create the local database migration with `npm run db:migrate`.
5. Seed the first owner with `npm run db:seed`.
6. Start the app with `npm run dev` and open `http://localhost:3000/login`.

In development, the OTP is logged by `DevSmsProvider` to the server console. Production must use a configured India SMS provider.

## Status

Phase 1 foundation implemented. Site submission, bonuses, payments, public portfolio, partner self-apply, WhatsApp, and AI help center are intentionally not implemented.

## Phases

1. Foundation (setup, roles, OTP login)
2. Core flow (sites, verification, payment, bonus, audit log)
3. Public website and content manager
4. Partner self-apply with KYC, and WhatsApp notifications
5. AI help center and ads tracking
