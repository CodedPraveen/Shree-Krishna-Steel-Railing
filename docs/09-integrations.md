# Integrations

## SMS OTP

Choose an India-capable provider that supports OTP delivery and DLT registration requirements. Register sender/template details as required, keep provider credentials server-side, handle delivery failures, and monitor spend and abuse.

## WhatsApp Business API

Phase 4 uses Meta WhatsApp Business API. Complete Meta business verification, configure approved message templates, capture consent where required, and send only the fields needed for owner notification. Record provider message IDs and delivery status without exposing secrets.

## Supabase

Use Postgres through Prisma and Supabase Storage for portfolio photos. Define private upload permissions and a deliberate public-read policy for published photos. Keep migrations in source control and separate environments.

## Vercel hosting

Use Vercel Hobby (free) for development and testing with test data only. Hobby is non-commercial. Before production launch with real partners and customers, upgrade to Vercel Pro or move to another host. Configure separate Vercel projects/environments, environment variables, deployment protection, and a production domain.

### Moving to another host later

Keep the Next.js app stateless, store all durable data in Supabase, and keep migrations/scripts in the repository. To move, export/import deployment environment variables, connect the repository to the new host, configure the Next.js build/start commands and Node version, point DNS to the new host, verify cookies/HTTPS and Supabase connectivity, run smoke tests, then disable the old deployment after cutover. No application data migration should be required when Supabase remains the database and storage provider.

## Ads tracking

Phase 5 adds Meta Pixel and Google tag. Capture UTM source/medium/campaign/content/term on public leads and preserve attribution through application/site creation. Document consent and regional privacy behavior before enabling non-essential tracking.
