# Business rules

1. All money is offline cash/UPI. The system records payments and bonus payments only; it never handles money.
2. Only the Owner/Admin decides the bonus amount per site. It is free-entry INR, never a percentage, fixed amount, or partner default, and is never set by a partner. A site may have a null bonus amount until an Owner/Admin sets it. The amount may reflect partner performance or negotiation.
3. A partner profile has boolean `isTrusted`, default false. Only Owner/Admin can change it; the change records who changed it and when in the audit log. For a normal partner, after `paymentConfirmedAt`, bonus status is `NOT_DUE -> ON_HOLD -> APPROVED -> PAID`; `ON_HOLD` lasts until `paymentConfirmedAt + 7 days`, although Owner/Admin may approve early with an audit record. For a trusted partner, after payment confirmation the bonus goes straight to `APPROVED` and may be paid immediately. A bonus can never be approved before customer payment is confirmed.
4. A lead alone earns no bonus. A site must be `Approved`, `Completed`, have a set bonus amount, and have customer payment recorded before bonus approval.
5. Site flow: partner submits customer name, mobile, address, approximate length as free text, work type, and notes; owner is notified with all fields and partner mobile; owner calls the customer; owner approves or rejects; approved work is completed; customer payment is recorded; bonus is held; owner approves the bonus after or before the hold; owner pays offline and marks bonus paid.
6. Owner/Admin may create a site for a partner from phone, WhatsApp, or walk-in information.
7. Duplicate customer mobile numbers are blocked. If a partner enters their own mobile as customer mobile, the site is flagged `self-referral`.
8. Owner-created onboarding requires name, mobile, and address. Public self-apply validates and normalizes an Indian mobile, stores a PENDING application, and requires the owner's verification call with notes before approval. KYC is mandatory and marked VERIFIED only on approval. A rejected application stores an internal reason that is never shown publicly.
9. Every status change, approval, early bonus approval, bonus amount change, bonus payment, and `isTrusted` change is audit-logged with actor, timestamp, old value, and new value.
10. Materials tracking and profit/loss tracking are postponed until after Phase 5.
11. Site review is a strict NEW -> APPROVED or REJECTED -> COMPLETED state machine. Customer payments are records only. A completed site payment creates a partner bonus in ON_HOLD for seven days, or APPROVED immediately for trusted partners. Bonuses require a positive integer amount before approval and PAID is immutable.
12. Bonus amounts are capped at the payment amount and `MAX_BONUS_PERCENT_OF_PAYMENT` (default 10%; owner must confirm). Hold timing uses server recording time. A future receivedAt is rejected. VOID is owner-only, requires a reason, and is available before PAID.
13. User-facing text is English first and must be structured for i18n so Hindi can be added later.

## Terminology

`lead` is an unapproved submission; `site` is the referral/work record; `partner` is the referring person; `bonus` is the per-site configurable offline amount.
