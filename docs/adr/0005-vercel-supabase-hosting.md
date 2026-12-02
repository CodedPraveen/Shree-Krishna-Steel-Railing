# ADR 0005: Vercel application hosting with Supabase services

## Status

Accepted

## Decision

Use Supabase for Postgres and photo storage, and Vercel for the Next.js application. Development and testing use the Vercel Hobby free plan with test data only.

Vercel Hobby is non-commercial. Before production launch with real partners and customers, the project must upgrade to Vercel Pro or move to another host.

## Consequences and setup

Configure separate Vercel environments, environment variables, deployment protection, a production domain, and separate Supabase credentials/projects for preview and production. Keep the app stateless and durable data in Supabase so a future host migration can be performed by moving deployment configuration, DNS, and runtime settings without moving application data.
