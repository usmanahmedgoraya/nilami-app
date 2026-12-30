# Mobile Stage M-05 — Security Deposit & Stripe PaymentSheet

- **Kit Task ID**: `T-10.5`
- **Master Stages**: `Stage 11 (Mobile App)` · **Backend Prerequisite**: `Stage 6 — Money base and deposits` (`CP-6`)
- **Spec Sections**: `8.3` (Security deposit card hold), `11.1`, `11.2`
- **Use Cases**: [UC-22](../use-cases/UC-22.md) (Pay security deposit)
- **Approved Edge Cases**: [EC-12](../edge-cases/EC-12.md) (Deposit webhook arrives after the lot has started — server retrieves the PaymentIntent synchronously on bid; app polls deposit status for 30 s after PaymentSheet closes)
- **Target Paths**: `mobile/src/app/lot/[id]/deposit.tsx`, `mobile/src/features/deposits/`

---

## 1. Screens & Artboards

| Screen | Route (`mobile/src/app/...`) | Artboard | Main Contents & Actions |
| :--- | :--- | :--- | :--- |
| Pay Deposit | `lot/[id]/deposit.tsx` | `Deposit.dc.html` | Deposit amount (`PKR` minor units formatted), plain-language rules (card hold only, refunded/released if you don't win, forfeited on winner payment default), Stripe `PaymentSheet` trigger, `"Confirming…"` state |

---

## 2. Business & UX Rules (`8.3` & `EC-12`)

1. **Initiating Hold**:
   - Call `POST /lots/:id/deposit` to receive `{ clientSecret, ephemeralKey, customerId }` (server uses deterministic idempotency key `deposit:{lotId}:{userId}`).
   - Configure and present Stripe `initPaymentSheet` + `presentPaymentSheet`.
2. **Webhook Confirmation & `EC-12` Polling**:
   - Client MUST NEVER mark a deposit `HELD` locally just because `presentPaymentSheet` resolved — only the server webhook (`payment_intent.amount_capturable_updated`) transitions the deposit to `HELD`.
   - Immediately after `presentPaymentSheet` succeeds, display `"Confirming…"` (`info-tint` + `info`) and poll deposit/eligibility status for up to **30 seconds** (`EC-12`) or until socket/query confirms `depositStatus === 'HELD'`, then unlock *Enter Live Room*.
3. **Plain Reassuring Copy**:
   - Use exact design-system voice: *"Your deposit is held and refunded if you don't win."* (never jargon like *"Funds authorised"*).

---

## 3. Acceptance Checklist

- [ ] Test-card deposit flow transitions from `Pay Deposit → PaymentSheet → Confirming… → HELD` and unlocks live bidding (`UC-22`)
- [ ] `it('EC-12 ...')` test verifies 30-second confirmation polling when webhook delivery lags behind PaymentSheet completion
- [ ] Cancel/error states from PaymentSheet keep screen recoverable without duplicate holds
- [ ] `pnpm --dir mobile run verify` green
