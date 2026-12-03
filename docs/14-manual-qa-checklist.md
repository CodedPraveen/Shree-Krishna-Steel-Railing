# Manual QA checklist

1. Sign in as a partner, submit a site, and confirm it appears only in that partner's list.
2. Sign in as Owner/Admin, use search/status/source/partner filters in `/admin/sites`, open the site, approve it, then mark it completed.
3. Record a positive customer payment from the detail page. Confirm a normal partner gets ON_HOLD for seven days.
4. Set a bonus amount, approve it early using the confirmation dialog, and record an offline UPI/CASH payout using the paid confirmation dialog.
5. Open `/admin/bonuses`, filter by status/partner, inspect totals, and verify Owner-only CSV export.
6. Repeat payment for a trusted partner and confirm immediate bonus approval.
7. Confirm rejected sites cannot be completed or paid, PAID bonuses cannot be edited, and partners never see notes, rejection reasons, self-referral, trusted status, or admin actions.
8. Confirm an owner can void an unpaid bonus with a reason, while admins cannot; verify the amount cap and future payment date validation.
