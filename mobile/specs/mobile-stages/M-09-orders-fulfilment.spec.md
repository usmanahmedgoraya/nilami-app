# Mobile Stage M-09 — Orders, Winner Payment, Handover, Cancellations & Transfers

- **Kit Task ID**: `T-10.7`
- **Master Stages**: `Stage 11 (Mobile App)` · **Backend Prerequisite**: `Stage 8 (Orders & fulfilment)` & `Stage 9 (Vehicle transfers & receipts)` (`CP-9`)
- **Spec Sections**: `8.4`, `8.6`, `10.2`, `11.2`, `11.5`
- **Use Cases**: [UC-30](../use-cases/UC-30.md) (Pay won lot), [UC-31](../use-cases/UC-31.md) (Payment default), [UC-32](../use-cases/UC-32.md) (Second-chance trigger), [UC-33](../use-cases/UC-33.md) (In-person handover code), [UC-34](../use-cases/UC-34.md) (Courier shipping), [UC-35](../use-cases/UC-35.md) (Inspect & accept), [UC-47](../use-cases/UC-47.md) (Seller back-out), [UC-48](../use-cases/UC-48.md) (Mutual cancel), [UC-52](../use-cases/UC-52.md) (PDF receipts), [UC-53](../use-cases/UC-53.md) (Vehicle ownership transfer), [UC-56](../use-cases/UC-56.md) (Unpaid won orders / To Pay), [UC-63](../use-cases/UC-63.md) (Buyer no-show to collect), [UC-64](../use-cases/UC-64.md) (Buyer took item without sharing code)
- **Approved Edge Cases**: [EC-01](../edge-cases/EC-01.md) (Buyer paid but never collects — seller proposes ≥ 2 handover slots, then can report "buyer did not come"), [EC-02](../edge-cases/EC-02.md) (Buyer takes item but withholds code — seller warning + "code withheld" claim with photos/GPS; buyer has 24 h to respond)
- **Target Paths**: `mobile/src/app/(tabs)/activity.tsx`, `mobile/src/app/order/`, `mobile/src/features/orders/`

---

## 1. Screens & Artboards

| Screen | Route (`mobile/src/app/...`) | Artboard | Main Contents & Actions |
| :--- | :--- | :--- | :--- |
| My Bids | `(tabs)/activity.tsx` (Bids segment) | `MyBids.dc.html` | Tabs: `Leading`, `Outbid`, `Won`, `Lost` with live status chips |
| Orders | `(tabs)/activity.tsx` (Orders segment) | `Orders.dc.html` | `Buying` and `Selling` tabs with semantic status chips |
| To Pay (`11.5`) | `order/to-pay.tsx` | `ToPay.dc.html` | Dedicated urgent view of unpaid won orders sorted by payment deadline countdown (`UC-56`) |
| Order Detail | `order/[id]/index.tsx` | `OrderDetail.dc.html` | Full status timeline, settlement breakdown (winning price minus applied deposit), *Pay now*, Buyer handover code display, Seller handover code entry + proof photos, Seller courier tracking form, Buyer *Accept item* or *Report a problem*, post-completion review prompt |
| Order Detail (Urdu) | `order/[id]/index.tsx` | `OrderDetailUrdu.dc.html` | RTL mirrored order timeline & PKR breakdown |
| Seller Cancel Options (`11.5`) | `order/[id]/cancel.tsx` | `SellerCancel.dc.html` | *"I can't complete this sale"* with reason picker + live penalty preview from `/seller-cancel/preview` (`UC-47`); *"Ask the buyer to cancel"* for mutual cancellation (`UC-48`) |
| Cancel Request Card (`11.5`) | `order/[id]/index.tsx` | `CancelRequest.dc.html` | Shown to counterparty with reason, remaining response time, and *Accept* / *Decline* actions |
| Vehicle Transfer — Seller (`11.5`) | `order/[id]/index.tsx` | `VehicleTransferSeller.dc.html` | Pre-handover checklist & upload of vehicle transfer documents (`UC-53`) |
| Vehicle Transfer — Buyer (`11.5`) | `order/[id]/index.tsx` | `VehicleTransferBuyer.dc.html` | Timeline step *"Complete transfer by \<date>"* with upload of new registration certificate (`UC-53`) |
| Receipts (`11.5`) | `order/[id]/receipts.tsx` | `Receipts.dc.html` | List of issued PDF receipts per order (and under Profile → Receipts); opens/shares PDF (`UC-52`) |

---

## 2. Business & Fulfilment Rules

1. **Winner Payment Confirmation (`8.4`)**:
   - `POST /orders/:id/pay` returns PaymentIntent `clientSecret` (reused idempotently on retries).
   - After `presentPaymentSheet` succeeds, display `"Confirming payment…"` and wait for `order:updated` on Socket.IO (or poll `GET /orders/:id` every **3 seconds** for up to **60 seconds**). Never mark `PAID_HELD` locally without server confirmation.
2. **In-Person Handover Code Security (`UC-33`, `EC-01`, `EC-02`)**:
   - Buyer screen displays the one-time handover code ONLY after `PAID_HELD` with clear warning: *"Share this code only when the item is in your hands."*
   - Seller screen shows the warning *"Do not hand over until the code is verified"* (`EC-02`), then code entry + handover proof photos (`UC-33`).
   - **`EC-01` / `UC-63`**: Seller proposes at least 2 handover slots in the order screen; after the buyer no-show period the *"Buyer did not come"* report becomes available.
   - **`EC-02` / `UC-64`**: *"Code withheld"* claim with handover photos + GPS; buyer sees a 24 h response card.
3. **Inspection Window & Completion (`UC-35`)**:
   - Buyer sees remaining inspection window countdown and can explicitly *Accept* (releasing payout) or *Report a problem* (opening Stage M-10 Dispute).

---

## 3. Acceptance Checklist

- [ ] Complete buyer + seller order lifecycle (`AWAITING_PAYMENT → PAID_HELD → HANDED_OVER / SHIPPED → COMPLETED`) verified end-to-end
- [ ] `it('EC-01 ...')` handover slots + no-show report, `it('EC-02 ...')` seller warning + code-withheld claim, `UC-47`/`UC-48` cancellation flows, `UC-53` vehicle transfer uploads, and `UC-52` PDF receipts verified
- [ ] `pnpm --dir mobile run verify` green
