# Business rules

1. All money is offline cash/UPI. The system records payments and bonus payments only; it never handles money.
2. A bonus is a configurable flat INR amount, currently expected to be between INR 500 and INR 1,000, for a completed and paid site. It must not be hardcoded.
3. A seven-day wait before bonus payout applies to partners not marked `trusted`. Trusted partners do not wait. The seven days start when customer payment is recorded (TODO: confirm).
4. A lead alone earns no bonus. A site must be `Approved`, `Completed`, and `Paid` before bonus eligibility.
5. Site flow: partner submits customer name, mobile, address, approximate length as free text, work type, and notes; owner is notified with all fields and partner mobile; owner calls customer; owner approves or rejects; approved work is completed; customer payment is recorded; bonus becomes due; owner pays offline and marks bonus paid.
6. Owner/Admin may create a site for a partner from phone, WhatsApp, or walk-in information.
7. Duplicate customer mobile numbers are blocked. If a partner enters their own mobile as customer mobile, the site is flagged `self-referral`.
8. Owner-created onboarding requires name, mobile, and address. Public self-apply requires owner verification before approval. At least one or two KYC checks are mandatory for self-applied partners (TODO: decide exact checks).
9. Every status change, approval, and bonus payment is audit-logged with actor, timestamp, old value, and new value.
10. Materials tracking and profit/loss tracking are postponed until after Phase 5.

## Terminology

`lead` is an unapproved submission; `site` is the referral/work record; `partner` is the referring person; `bonus` is the configurable offline amount; `trusted partner` is a partner exempt from the seven-day wait.
