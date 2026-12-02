# User flows

## Site lifecycle

```mermaid
stateDiagram-v2
    [*] --> Submitted
    Submitted --> Approved: owner approves
    Submitted --> Rejected: owner rejects
    Approved --> Completed: owner marks work complete
    Completed --> Paid: owner records customer payment
    Paid --> BonusDue: eligibility calculated
    BonusDue --> BonusPaid: owner records offline payout
    Rejected --> [*]
    BonusPaid --> [*]
```

The submission contains customer name, mobile, address, approximate length (free text), work type, notes, and partner mobile. Duplicate customer mobiles are blocked; a partner's own mobile is flagged as self-referral.

## Partner onboarding

```mermaid
flowchart TD
 A[Owner creates partner] --> P[Partner approved]
 B[Public self-apply] --> C[Owner calls and verifies]
 C --> D{KYC checks pass}
 D -- No --> E[Reject or leave pending]
 D -- Yes --> P
 P --> F[Partner logs in with mobile OTP]
```

## Bonus payout

```mermaid
flowchart LR
 A[Payment recorded] --> B{Trusted partner?}
 B -- Yes --> D[Bonus due immediately]
 B -- No --> C[Wait seven days]
 C --> D
 D --> E[Owner pays offline]
 E --> F[Mark bonus paid and audit-log]
```

Owner notification is sent after submission and contains all submitted fields plus the partner mobile. Automatic WhatsApp notification is Phase 4; before then, the owner notification mechanism remains an implementation choice.
