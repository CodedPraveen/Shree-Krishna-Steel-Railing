# Integrations

## SMS OTP

Use MSG91's OTP API (`https://control.msg91.com/api/v5/otp`) with these server-side environment variables:

- `SMS_PROVIDER=india`
- `SMS_PROVIDER_API_KEY`: MSG91 authkey
- `SMS_SENDER_ID`: DLT-registered sender ID, for example `SKRAIL`
- `SMS_TEMPLATE_ID`: MSG91/DLT-registered OTP template ID
- `SMS_ENTITY_ID`: DLT-registered entity ID

The OTP is sent through MSG91 using the registered template. The template text, including its OTP placeholder and any punctuation or spacing, must match the DLT registration exactly. Keep credentials server-side, handle delivery failures as unavailable SMS service, and monitor spend and abuse.

## WhatsApp Business API

`WaLinkProvider` queues pending notifications for Owner/Admin at `/admin/notifications`. Open WhatsApp from the queue, send the prefilled message, and mark it sent. `OWNER_MOBILE` is the owner destination and `PUBLIC_SITE_URL` optionally supplies the canonical URL for partner approval messages. Partner application submissions now queue the owner message server-side.

`WhatsAppApiProvider` is a stub selected when both optional credentials are set. Leave them blank while using the manual queue. To enable real WhatsApp API messages, set WHATSAPP_API_TOKEN and WHATSAPP_PHONE_NUMBER_ID and implement WhatsAppApiProvider.sendToOwner and sendToPartner.

Phase 4 uses Meta WhatsApp Business API. Complete Meta business verification, configure approved message templates, capture consent where required, and send only the fields needed for owner notification. Record provider message IDs and delivery status without exposing secrets.

## Supabase

Use Postgres through Prisma and Supabase Storage for portfolio photos. Define private upload permissions and a deliberate public-read policy for published photos. Keep migrations in source control and separate environments.

## Ads tracking

Phase 5 adds Meta Pixel and Google tag. Capture UTM source/medium/campaign/content/term on public leads and preserve attribution through application/site creation. Document consent and regional privacy behavior before enabling non-essential tracking.
