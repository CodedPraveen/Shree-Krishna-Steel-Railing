# API specification

Use route handlers or server actions with the same domain-service contract. All protected operations require a valid session and server-side role/ownership checks.

| Operation | Input | Output |
|---|---|---|
| `POST /api/auth/otp/request` | normalized mobile | challenge id, expiry; never OTP |
| `POST /api/auth/otp/verify` | challenge id, OTP | session/user summary |
| `GET /api/partner/sites` | filters/page | caller's sites only |
| `POST /api/sites` | partnerId when admin; customer fields | created site |
| `POST /api/sites/:id/approve` | optional note | updated site + audit event |
| `POST /api/sites/:id/reject` | optional reason | updated site + audit event |
| `POST /api/sites/:id/complete` | — | updated site + audit event |
| `POST /api/sites/:id/payment` | paidAt, recorded note | paid site, bonus eligibility |
| `POST /api/bonuses/:id/pay` | paidAt, offline method/note | paid bonus + audit event |
| `GET /api/admin/audit` | entity/date filters | paginated audit events |
| `POST /api/partner-applications` | applicant/KYC-minimum fields | pending application |
| `POST /api/admin/partners` | name, mobile, address | partner |
| `PATCH /api/admin/content/*` | photo/testimonial fields | published content |

Errors use stable codes: `UNAUTHENTICATED`, `FORBIDDEN`, `VALIDATION_ERROR`, `DUPLICATE_CUSTOMER_MOBILE`, `INVALID_TRANSITION`, `OTP_RATE_LIMITED`, `NOT_FOUND`, and `CONFLICT`. Mutating state uses transactions and creates audit events in the same transaction.
