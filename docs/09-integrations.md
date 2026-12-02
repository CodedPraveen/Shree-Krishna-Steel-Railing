# Integrations

## SMS OTP

Choose an India-capable provider that supports OTP delivery and DLT registration requirements. Register sender/template details as required, keep provider credentials server-side, handle delivery failures, and monitor spend and abuse.

## WhatsApp Business API

Phase 4 uses Meta WhatsApp Business API. Complete Meta business verification, configure approved message templates, capture consent where required, and send only the fields needed for owner notification. Record provider message IDs and delivery status without exposing secrets.

## Supabase

Use Postgres through Prisma and Supabase Storage for portfolio photos. Define private upload permissions and a deliberate public-read policy for published photos. Keep migrations in source control and separate environments.

## Ads tracking

Phase 5 adds Meta Pixel and Google tag. Capture UTM source/medium/campaign/content/term on public leads and preserve attribution through application/site creation. Document consent and regional privacy behavior before enabling non-essential tracking.
