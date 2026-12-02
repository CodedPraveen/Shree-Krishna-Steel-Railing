# User flows

## Site lifecycle

```mermaid
stateDiagram-v2
    [*] --> Submitted
    Submitted --> Approved: owner approves
    Submitted --> Rejected: owner rejects
    Approved --> Completed: owner marks work complete
    Completed --> Paid: owner records paymentConfirmedAt
    Paid --> OnHold: bonus set; hold begins
    OnHold --> BonusApproved: owner/admin approves after hold or early
    BonusApproved --> BonusPaid: owner records offline payout
    Rejected --> [*]
    BonusPaid --> [*]
```

The submission contains customer name, mobile, address, approximate length (free text), work type, notes, and partner mobile. Duplicate customer mobiles are blocked; a partner's own mobile is flagged as self-referral.

## Partner onboarding

```mermaid
flowchart TD
 A[Owner creates partner] --> P[Partner approved]
 B[Public self-apply] --> C[OTP-verified mobile]
 C --> D[Owner verification call with notes]
 D --> E{Mandatory KYC complete}
 E -- No --> F[Reject with short reason]
 E -- Yes --> P
 P --> G[Partner logs in with mobile OTP]
```

## Bonus payout

```mermaid
flowchart LR
 A[Payment recorded: paymentConfirmedAt] --> B[NOT_DUE]
 B --> C[ON_HOLD until paymentConfirmedAt + 7 days]
 C --> D{Owner/Admin approves?}
 D -- Early approval --> E[APPROVED; audit early approval]
 D -- After hold --> E
 E --> F[Owner pays offline]
 F --> G[PAID; audit-log]
```

Partners see “on hold until <date>” and never see the approve action. Owner notification is sent after submission and contains all submitted fields plus the partner mobile. Automatic WhatsApp notification is Phase 4.
