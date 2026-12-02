# ADR 0003: Owner/admin decides bonus per site

## Status

Accepted

## Decision

Only an Owner/Admin sets the free-entry INR bonus amount for each site. It is not a percentage, fixed amount, partner default, or partner-editable field. The site stores bonusAmount, bonusSetBy, and bonusSetAt.

## Consequences

Bonus amount is nullable until explicitly set and must be audited. No default bonus field belongs on the partner record.
