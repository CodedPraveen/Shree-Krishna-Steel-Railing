# Testing strategy

- Unit-test mobile normalization, duplicate detection, self-referral flagging, state-transition rules, normal seven-day hold, trusted instant approval, early approval calculation, Owner/Admin-only trusted-flag and per-site bonus amount changes, and UTM parsing.
- Partner-management tests cover Owner/Admin-only isTrusted changes, denial for partners, audit creation with actor/old/new values, and deletion of active sessions when a partner is disabled.
- Integration-test authorization, transaction boundaries, OTP expiry/attempt limits, unique customer mobile enforcement, audit creation, storage permissions, and notification failure handling.
- Site-submission regression coverage verifies partner list/id isolation, duplicate mobile rejection, Indian mobile normalization, self-referral flagging, admin-created sites, status-history and audit rows, rate limiting, and 401/redirect behavior for logged-out or disabled users.
- Core-flow regression coverage verifies state transitions, payment eligibility/correction rules, normal/trusted bonus creation, amount/approval/payment guards, PAID immutability, compare-and-set race safety, and admin-route authorization.
- Money hardening also covers future payment dates, server-time holds, amount caps, owner-only VOID, P2002 conflict mapping, and the no-hard-delete Site invariant. If `TEST_DATABASE_URL` is configured, add transactional concurrency coverage; otherwise unit mocks exercise the real service functions.
- End-to-end test owner onboarding, partner OTP login, partner submission, owner approve/reject/complete/payment/bonus-paid flow, admin content editing, public application, and public portfolio.

## Required business cases

1. Lead submission alone creates no bonus.
2. Rejected site cannot complete or earn a bonus.
3. Only Approved + Completed + Paid with a set bonus amount creates bonus eligibility.
4. A normal partner's payment creates NOT_DUE -> ON_HOLD with hold ending at paymentConfirmedAt + 7 days.
5. A trusted partner's payment creates NOT_DUE -> APPROVED immediately.
6. Owner/Admin can approve a normal partner early; the audit event records approver, time, and early approval.
7. Duplicate customer mobile is rejected across partners.
8. Partner's own mobile is accepted only with a self-referral flag.
9. Partner cannot read another partner's sites or bonuses and never sees the trusted flag or approve action.
10. Every status, approval, bonus-payment, and trusted-flag change creates actor/time/old/new audit data.
11. Owner can create a site on behalf of a partner.
12. Self-applied partner cannot become approved without OTP-verified mobile, mandatory KYC, and owner call notes; rejection reason is stored and shown.
13. OTP cannot be reused, brute-forced, or requested beyond limits.
