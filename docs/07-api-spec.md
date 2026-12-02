# API specification

Use route handlers or server actions with the same domain-service contract. All protected operations require a valid session and server-side role/ownership checks.

| Operation | Input | Output |
|---|---|---|
| `POST /api/auth/otp/request` | normalized mobile | challenge id, expiry; never OTP |
| `POST /api/auth/otp/verify` | challenge id, OTP | session/user summary |
| `GET /api/partner/sites` | filters/page | caller's sites only; status only, plus hold-until date when applicable |
| `POST /api/sites` | partnerId when admin; customer fields | created site |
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
| `PATCH /api/admin/content/*` | photo/testimonial fields | published content |

Errors use stable codes: `UNAUTHENTICATED`, `FORBIDDEN`, `VALIDATION_ERROR`, `DUPLICATE_CUSTOMER_MOBILE`, `INVALID_TRANSITION`, `BONUS_PAYMENT_REQUIRED`, `BONUS_HOLD_ACTIVE`, `OTP_RATE_LIMITED`, `NOT_FOUND`, and `CONFLICT`. Mutating state uses transactions and creates audit events in the same transaction.
