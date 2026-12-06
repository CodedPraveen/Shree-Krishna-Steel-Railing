# User flows

## Site lifecycle

The partner dashboard accepts a new site and lists only sites belonging to the signed-in partner. Status words shown to partners are “Waiting for owner's call”, “Verified”, “Not accepted”, and “Completed”. Owner/Admin can add a site for a selected partner or without a partner and choose phone, WhatsApp, or walk-in as the source.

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

Public visitors can submit `/apply` with name, normalized Indian mobile, address, and a source dropdown. The application is rate-limited, duplicate mobiles are rejected, and the owner message is queued in the admin Notifications page. Applicants can check `/apply/status` using their mobile; public status never includes internal notes or rejection reasons.

```mermaid
flowchart TD
 A[Owner creates partner] --> P[Partner approved]
 B[Public self-apply] --> C[Normalized mobile + PENDING application]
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
 B --> C{Partner isTrusted?}
 C -- Yes --> E[APPROVED immediately]
 C -- No --> D[ON_HOLD until paymentConfirmedAt + 7 days]
 D --> F{Owner/Admin approves?}
 F -- Early approval --> E2[APPROVED; audit early approval]
 F -- After hold --> E2
 E --> G[Owner pays offline]
 E2 --> G
 G --> H[PAID; audit-log]
```

Partners never see or change `isTrusted`, are not told they are trusted, and never see the approve action. They see only the bonus status; normal partners see “on hold until <date>”. Owner notification is sent after submission and contains all submitted fields plus the partner mobile. Automatic WhatsApp notification is Phase 4.
