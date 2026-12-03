# API specification

Use route handlers or server actions with the same domain-service contract. All protected operations require a valid session and server-side role/ownership checks.

| Operation | Input | Output |
|---|---|---|
| `POST /api/auth/otp/request` | normalized mobile | challenge id, expiry; never OTP |
| `POST /api/auth/otp/verify` | challenge id, OTP | session/user summary |
| `GET /api/partner/sites` | filters/page | caller's sites only; status only, plus hold-until date when applicable |
| `POST /api/sites` | partnerId when admin; customer fields | created site |
| `GET /api/sites` | — | Owner/Admin sites, or partner's own sites only |
| `GET /api/sites/:id` | — | Owner/Admin site, or partner's own site; other partner sites return `NOT_FOUND` |
| `POST /api/sites` | customer fields; admin also sends partnerId and source | creates `NEW` site, normalizes mobile, blocks duplicates, flags partner self-referral, writes status history and audit in one transaction |
| `GET /api/admin/sites` | search/status/source filters | Owner/Admin review list |
| `PATCH /api/admin/sites/:id` | action/reason or internal notes | Owner/Admin state transition or audited notes update |
| `POST /api/admin/sites/:id/payment` | amount, receivedAt, method, note | Owner/Admin payment record; creates hold/instant bonus when applicable |
| `PATCH /api/admin/sites/:id/bonus` | positive amount | Owner/Admin bonus amount set/change until paid |
| `POST /api/admin/sites/:id/bonus` | approve or offline pay action | Owner/Admin compare-and-set bonus transition |
| `POST /api/admin/sites/:id/bonus` | `action=void`, reason | Owner-only void before PAID |
| `GET /api/admin/bonuses` | status/partner filters | Owner/Admin bonus ledger and totals |
| `POST /api/sites/:id/approve` | optional note | updated site + audit event |
| `POST /api/sites/:id/reject` | optional reason | updated site + audit event |
| `POST /api/sites/:id/complete` | — | updated site + audit event |
| `POST /api/sites/:id/payment` | `paymentConfirmedAt`, recorded note | paid site; trusted partner becomes `APPROVED`, normal partner becomes `ON_HOLD` |
| `POST /api/sites/:id/bonus/approve` | — | Owner/Admin only; `APPROVED`, with early approval audit when applicable |
| `POST /api/sites/:id/bonus/pay` | paidAt, offline method/note | `PAID` + audit event; records offline UPI/cash only |
| `PATCH /api/admin/partners/:id/trusted` | `isTrusted` | Owner/Admin only; updated flag + audit event |
| `GET /api/admin/audit` | entity/date filters | paginated audit events |
| `POST /api/partner-applications` | applicant/KYC-minimum fields | pending application |
| `POST /api/admin/partners` | name, mobile, address | partner |
| `GET /api/admin/partners` | optional name/mobile query | Owner/Admin partner list; includes status and isTrusted |
| `GET /api/admin/partners/:id` | — | Owner/Admin partner detail |
| `PATCH /api/admin/partners/:id` | name, address | updated partner + audit event |
| `POST /api/admin/partners/:id` | isTrusted or status | Owner/Admin-only trusted/status change + audit event; disabling deletes active sessions |
| `PATCH /api/admin/content/*` | photo/testimonial fields | published content |

Errors use stable codes: `UNAUTHENTICATED`, `FORBIDDEN`, `VALIDATION_ERROR`, `DUPLICATE_CUSTOMER_MOBILE`, `INVALID_TRANSITION`, `BONUS_PAYMENT_REQUIRED`, `BONUS_HOLD_ACTIVE`, `OTP_RATE_LIMITED`, `NOT_FOUND`, and `CONFLICT`. Mutating state uses transactions and creates audit events in the same transaction.
Site submission maps unknown failures to `INTERNAL_ERROR`/500; role violations alone map to 403. Customer mobile is stored as canonical ten digits. Configure `MAX_BONUS_PERCENT_OF_PAYMENT` before production.

Site submission validation rules: customer name is trimmed and 2–120 characters; customer mobile accepts `+91`, `91`, leading `0`, spaces, and dashes, then requires ten digits beginning 6–9 and stores those ten digits; address is trimmed, at least 5 characters, maximum 500; approximate length is trimmed, required, and maximum 50 characters; work type must be `Balcony railing`, `Staircase railing`, `Gate / grill`, or `Other`; other-work details are optional and maximum 120 characters; notes are optional and maximum 1000 characters; admin partnerId is nullable/optional and source is required for admin creation; duplicate customer mobile returns 409.
