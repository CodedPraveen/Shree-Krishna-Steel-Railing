# Testing strategy

- Unit-test mobile normalization, duplicate detection, self-referral flagging, state-transition rules, trusted-partner wait calculation, bonus amount validation, and UTM parsing.
- Integration-test authorization, transaction boundaries, OTP expiry/attempt limits, unique customer mobile enforcement, audit creation, storage permissions, and notification failure handling.
- End-to-end test owner onboarding, partner OTP login, partner submission, owner approve/reject/complete/payment/bonus-paid flow, admin content editing, public application, and public portfolio.

## Required business cases

1. Lead submission alone creates no bonus.
2. Rejected site cannot complete or earn a bonus.
3. Only Approved + Completed + Paid creates bonus eligibility.
4. Non-trusted partner is due after seven days from recorded payment (subject to TODO confirmation).
5. Trusted partner is due without the wait.
6. Duplicate customer mobile is rejected across partners.
7. Partner's own mobile is accepted only with a self-referral flag.
8. Partner cannot read another partner's sites or bonuses.
9. Every status, approval, and bonus-payment change creates actor/time/old/new audit data.
10. Owner can create a site on behalf of a partner.
11. Self-applied partner cannot become approved without required KYC checks.
12. OTP cannot be reused, brute-forced, or requested beyond limits.
