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

Create the `homepage-photos` bucket in each Supabase project. Keep it private by default, set a 5 MiB file limit, and allow only `image/jpeg`, `image/png`, and `image/webp`. Private buckets use one-hour signed URLs refreshed when published content is rendered. A public bucket uses CDN URLs and makes draft objects accessible to anyone who has the URL.

Set `SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_URL` to the project URL. Set `SUPABASE_SERVICE_ROLE_KEY` in server-side environment settings only. Apply the Prisma migration before serving the updated homepage. Add your Supabase project domain to next.config.js remotePatterns before deploying. This repository uses `next.config.ts` and derives those patterns from the configured project URLs.

For the full 5 MiB upload limit on Vercel, enable the [larger request body option](https://vercel.com/changelog/vercel-functions-now-support-request-bodies-up-to-20mib) with `VERCEL_SUPPORT_LARGE_REQUEST_BODY=1` and the required Performance memory setting.

## Partner help

Set the server-only `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/). Partner help uses Gemini 2.5 Flash through the [Gemini REST API](https://ai.google.dev/api/generate-content). Free-tier availability and quotas depend on the project. Google lists free-tier content as usable to improve its products, so keep customer and account details out of chat. [Gemini pricing and data use](https://ai.google.dev/gemini-api/docs/pricing)

The server sends the question and up to six recent chat messages to Gemini. It supplies no business records and logs neither prompts nor replies. On provider failure or timeout the bubble directs partners to WhatsApp.

Launch checklist: [ ] Move the partner-help limit of 20 requests per partner per hour from in-memory storage to Upstash before production.

## Public site URL and SEO

Set `PUBLIC_SITE_URL` (or `NEXT_PUBLIC_SITE_URL`) to the canonical HTTPS URL of the public site. When configured, Next.js emits canonical and Open Graph URLs and the homepage LocalBusiness JSON-LD includes the URL. Phone and address fields are included only when the owner supplies them in `src/content/home.ts`; the site never emits fake contact values.

## Ads tracking

Set `NEXT_PUBLIC_META_PIXEL_ID` to the Pixel ID from Meta Events Manager and `NEXT_PUBLIC_GOOGLE_TAG_ID` to a Google tag ID (`GT-…` or `G-…`). Each configured script loads after the page is interactive. Confirm events in Events Manager and Google DebugView. Disable Google Analytics’ automatic history-based page views when using the manual page-view events to avoid duplicate counts.

The homepage saves `utm_source`, `utm_medium`, and `utm_campaign` in the current tab’s `sessionStorage` under `utm`. Partner site submissions send this data to the first-party site API, which saves it on the site and shows it under Source in admin. Apply the `sourceUtm` migration before deploying. Conversion calls carry no form fields or stored UTM values. Vendor scripts can independently observe browser URLs.

The homepage footer says “This site uses cookies for analytics.” Launch checklist: [ ] Add a consent banner and gate analytics on consent before running real ad campaigns in regions covered by GDPR or India’s DPDP Act. Keep both IDs unset until the required controls are in place.
