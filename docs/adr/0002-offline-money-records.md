# ADR 0002: Record offline money only

## Status

Accepted

## Decision

The platform records customer payment and offline bonus payment; it does not collect, transfer, or reconcile money through a payment gateway.

## Consequences

Payment records and audit history are central to bonus eligibility. Financial reconciliation remains an owner process, and payment-method details must not imply that the platform processed funds.
