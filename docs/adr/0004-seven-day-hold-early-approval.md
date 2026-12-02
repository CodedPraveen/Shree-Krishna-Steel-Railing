# ADR 0004: Seven-day bonus hold with early approval

## Status

Accepted

## Decision

After paymentConfirmedAt, bonus status follows NOT_DUE -> ON_HOLD -> APPROVED -> PAID. The normal hold ends at paymentConfirmedAt + 7 days. Owner/Admin may approve early; the system records approver, time, and early-approval flag. Partners see the hold-until date and never the approval control.

## Consequences

Early approval is an explicit audited administrative action.
