# ADR 0004: Seven-day bonus hold and trusted partners

## Status

Accepted

## Decision

Every partner has an `isTrusted` boolean, default false. Only Owner/Admin can change it, and each change is audit-logged.

After `paymentConfirmedAt`, a normal partner's bonus follows `NOT_DUE -> ON_HOLD -> APPROVED -> PAID`; the hold ends after seven days. Owner/Admin may approve early with an audited action. A trusted partner's bonus skips the hold and goes directly to `APPROVED` when payment is confirmed.

A bonus can never be approved before customer payment is confirmed. Partners never see or change the trusted flag, are not told they are trusted, and never see the approve action. The owner pays offline by UPI or cash and marks the bonus `PAID`.
