# Mobile Stage M-10 — Disputes, Post-Completion Claims & Second-Chance Offers

- **Kit Task ID**: `T-10.8`
- **Master Stages**: `Stage 11 (Mobile App)` · **Backend Prerequisite**: `Stage 8 (Second-chance offers)` & `Stage 9 (Disputes)` (`CP-9`)
- **Spec Sections**: `11.2`, `11.5`
- **Use Cases**: [UC-32](../use-cases/UC-32.md) (Second-chance offer), [UC-36](../use-cases/UC-36.md) (Open a dispute), [UC-62](../use-cases/UC-62.md) (Post-completion claim)
- **Approved Edge Cases**: [EC-10](../edge-cases/EC-10.md) (Post-completion claim within 7 days), [EC-11](../edge-cases/EC-11.md) (Stolen/ownership claim within 90 days), [EC-15](../edge-cases/EC-15.md) (Suspended user can still respond to an open dispute)
- **Target Paths**: `mobile/src/app/order/[id]/dispute.tsx`, `mobile/src/app/order/[id]/offer.tsx`, `mobile/src/features/disputes/`

---

## 1. Screens & Artboards

| Screen | Route (`mobile/src/app/...`) | Artboard | Main Contents & Actions |
| :--- | :--- | :--- | :--- |
| Report a Problem (Dispute) | `order/[id]/dispute.tsx` | `Dispute.dc.html` | Structured reason selector, detailed description, multi-photo/document evidence uploader (2048px JPEG 0.8 + progress + retry), dispute status chip (`DISPUTED` in `danger-tint` + `danger`), chronological evidence/admin message thread (`UC-36` & `UC-62`) |
| Second-Chance Offer | `order/[id]/offer.tsx` | `SecondChance.dc.html` | Runner-up offer PKR amount, server-synced expiry countdown, deposit requirement summary, *Accept Offer* (`brand`) / *Decline* buttons (`UC-32`) |

---

## 2. Business & UX Rules

1. **Dispute During Inspection (`UC-36`)**:
   - Opening a dispute during the buyer inspection window shows that seller payout is held until resolution, with response-deadline countdowns for both parties.
2. **Post-Completion Claim (`UC-62`, `EC-10`, `EC-11`)**:
   - After `COMPLETED` the in-app dispute is closed; *File a claim* is shown only within **7 days** (hidden defect, `EC-10`) or **90 days** (ownership / stolen-goods claim, `EC-11`). No automatic refund promise is shown once the seller has been paid.
3. **Suspended Users (`EC-15`)**: A suspended user can still open and respond in an existing dispute thread.
4. **Second-Chance Offer (`UC-32`)**:
   - When a winner defaults (`UC-31`), eligible runner-up receives push/deep-link to `order/[id]/offer.tsx`. If their previous deposit was already released, accepting seamlessly routes through deposit/payment authorization before expiry.

---

## 3. Acceptance Checklist

- [ ] Dispute creation with multi-file evidence upload, thread replies, and status transitions (`UC-36`, `UC-62`) tested
- [ ] Second-chance offer acceptance, decline, and expiry state (`UC-32`) tested
- [ ] `pnpm --dir mobile run verify` green
