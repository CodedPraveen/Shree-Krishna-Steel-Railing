# Testing strategy

- Unit-test mobile normalization, duplicate detection, self-referral flagging, state-transition rules, seven-day hold and early approval calculation, Owner/Admin-only per-site bonus amount validation, and UTM parsing.
- Integration-test authorization, transaction boundaries, OTP expiry/attempt limits, unique customer mobile enforcement, audit creation, storage permissions, and notification failure handling.
- End-to-end test owner onboarding, partner OTP login, partner submission, owner approve/reject/complete/payment/bonus-paid flow, admin content editing, public application, and public portfolio.

## Required business cases

1. Lead submission alone creates no bonus.
2. Rejected site cannot complete or earn a bonus.
3. Only Approved + Completed + Paid with a set bonus amount creates bonus eligibility.
4. Payment creates NOT_DUE -> ON_HOLD with hold ending at paymentConfirmedAt + 7 days.
5. Owner/Admin can approve early; the audit event records approver, time, and early approval.
6. Duplicate customer mobile is rejected across partners.
7. Partner's own mobile is accepted only with a self-referral flag.
8. Partner cannot read another partner's sites or bonuses.
9. Every status, approval, and bonus-payment change creates actor/time/old/new audit data.
10. Owner can create a site on behalf of a partner.
11. Self-applied partner cannot become approved without OTP-verified mobile, mandatory KYC, and owner call notes; rejection reason is stored and shown.
12. OTP cannot be reused, brute-forced, or requested beyond limits.
