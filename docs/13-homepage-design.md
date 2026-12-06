# Public homepage design

## Design tokens

| Token     | Value     | Use                                  |
| --------- | --------- | ------------------------------------ |
| Ground    | `#F4F2EE` | Main page background                 |
| Card      | `#FFFFFF` | Cards and content sections           |
| Border    | `#E2DED6` | Quiet separators                     |
| Ink       | `#1B1F24` | Text and dark sections               |
| Secondary | `#4A4F57` | Supporting text                      |
| Accent    | `#B4531A` | Primary actions, links, step numbers |

Headings use Space Grotesk 600/700. Body text uses Inter 400/500/600 and is at least 16px. The UI uses one copper accent, no gradients, and visible keyboard focus states. Layout is mobile-first at 390px, then scales to tablet and desktop.

## Sections in order

1. Compact header with shop name, navigation, and WhatsApp action.
2. Hero with plain headline, supporting copy, WhatsApp quote, call action, and real-photo slot.
3. Dark trust strip with owner-supplied experience, project, and material data.
4. Services: balcony railings, staircase railings, gates and grills.
5. Recent work photo grid.
6. Three customer steps: tell us, free site visit and quote, install.
7. Real customer testimonials.
8. Partner explanation and `/login` link.
9. Contact footer.

## Typed content shape

Homepage content lives in `src/content/home.ts`, separate from components. It contains shop/contact data, trust values, service keys, photo records, and testimonial records. Missing photos, numbers, testimonials, and contact details are nullable and render explicit placeholders. Components must use this data rather than hardcoded business claims.

The admin homepage-content panel backs photo and testimonial records with the database. Only published records appear publicly; until the owner publishes real content, the static null/placeholder values remain visible. Photo records use `next/image` with fixed aspect ratios, responsive `sizes`, and lazy loading except for the hero image. The first implementation accepts approved image URLs; Supabase Storage upload wiring remains a later integration step.

## Content and trust rules

Use English first through the i18n layer so Hindi can be added later. Do not invent statistics, reviews, photos, phone numbers, addresses, hours, or bonus amounts. WhatsApp links use the prefilled message `Hello, I need a railing quote` when a real owner number is configured. Until then, the UI points to the contact-details placeholder and labels the missing data.
