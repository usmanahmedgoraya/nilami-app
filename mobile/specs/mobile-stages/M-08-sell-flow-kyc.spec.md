# Mobile Stage M-08 — Seller Onboarding, KYC, Listing Wizard & Reserve Decision

- **Kit Task ID**: `T-10.9`
- **Master Stages**: `Stage 11 (Mobile App)` · **Backend Prerequisite**: `Stage 3 (Seller verification)` & `Stage 4 (Catalogue & listings)` (`CP-4`)
- **Spec Sections**: `11.1`, `11.2`, `11.5`
- **Use Cases**: [UC-07](../use-cases/UC-07.md) (Seller KYC), [UC-09](../use-cases/UC-09.md) (Connect Stripe payouts), [UC-10](../use-cases/UC-10.md) (Listing draft), [UC-11](../use-cases/UC-11.md) (Upload product images), [UC-12](../use-cases/UC-12.md) (Ownership evidence), [UC-13](../use-cases/UC-13.md) (Submit for review), [UC-28](../use-cases/UC-28.md) (Reserve not met decision), [UC-57](../use-cases/UC-57.md) (Update KYC), [UC-59](../use-cases/UC-59.md) (Buyer KYC for high-value categories)
- **Approved Edge Cases**: [EC-03](../edge-cases/EC-03.md) (Same item listed twice → submit returns `409 DUPLICATE_ITEM`, show clear message), [EC-14](../edge-cases/EC-14.md) (Mandatory `VERIFICATION` photo: item next to paper with in-app listing code + date; submit blocked without it)
- **Target Paths**: `mobile/src/app/sell/`, `mobile/src/features/sell/`, `mobile/src/features/kyc/`

---

## 1. Screens & Artboards

| Screen | Route (`mobile/src/app/...`) | Artboard | Main Contents & Actions |
| :--- | :--- | :--- | :--- |
| Become a Seller | `sell/index.tsx` | `BecomeSeller.dc.html` | 3-step onboarding checklist: `1. Verify identity (KYC)` → `2. Payout setup` → `3. Create first listing` |
| Verify Identity (KYC) | `sell/kyc.tsx` | `Kyc.dc.html` | CNIC details, guided camera/file capture for CNIC front, CNIC back, and live selfie with frame overlay (`UC-07` & `UC-59` Buyer KYC) |
| Update Identity (`11.5`) | `sell/kyc.tsx?mode=update` | `KycUpdate.dc.html` | KYC update form with reassuring banner that current verification remains valid while changes are under admin review (`UC-57`) |
| Payout Setup | `sell/payout-setup.tsx` | `PayoutSetup.dc.html` | Opens Stripe Express onboarding link (`expo-web-browser`), handles return deep link, displays payout readiness chip |
| My Listings | `sell/index.tsx` (Seller view) | `MyListings.dc.html` | Status tabs: `Drafts`, `In Review`, `Approved`, `Scheduled`, `Sold`, `Unsold` with status chips |
| New Listing Wizard | `sell/new-listing.tsx` | `NewListing.dc.html` | **6-Step Wizard**: `1 Category` → `2 Dynamic Details` → `3 Photos (angle checklist)` → `4 Ownership Docs` → `5 Pricing (Start & Reserve PKR)` → `6 Review & Submit` |
| Reserve Not Met | `sell/reserve/[lotId].tsx` | `ReserveDecision.dc.html` | Highest bid achieved below reserve, decision countdown timer, *Accept Highest Bid* (`brand`) / *Decline* actions (`UC-28`) |

---

## 2. Photo & Document Upload Pipeline Rules (`11.1`, `COLOR_SCHEME.md` §5)

1. **Client Pre-Processing**:
   - Resize images to max **`2048 px`** on the longest edge at **JPEG quality `0.8`** (`expo-image-manipulator`).
   - Strip EXIF GPS location metadata before upload.
   - Enforce **`10 MB`** maximum file size and reject **`HEIC`** files immediately with a friendly localized validation message.
2. **Upload Tile Visual States (`COLOR_SCHEME.md` §5)**:
   - *Empty*: dashed `line-strong` border on `surface-200`, `ink-muted` angle label.
   - *Uploading*: photo under `scrim` overlay with white determinate progress bar.
   - *Failed*: overlay + *Retry* button (`ink` / `on-ink`) retrying ONLY that failed tile.
   - *Rejected*: `2px` inset `danger` border + rejection reason on `danger-tint`.
   - *Done*: `2px` inset `brand` border + check badge (`brand` / `on-brand`) + *Cover* badge (`ink` / `on-ink`) on primary image.
3. **Verification Photo (`EC-14`)**: The photo step shows the listing code + today's date to write on paper and requires one `VERIFICATION` tile before *Submit* is enabled.
4. **Duplicate Item (`EC-03`)**: Map `409 DUPLICATE_ITEM` on submit to a localized explanation; do not retry automatically.
5. **Draft Persistence**: Wizard saves draft progress per step (`UC-10`) so sellers never lose entered attributes or uploaded photos on network interruption.

---

## 3. Acceptance Checklist

- [ ] KYC submission (`UC-07`, `UC-59`), KYC update (`UC-57`), and Stripe Express onboarding link (`UC-09`) tested
- [ ] 6-step listing wizard resizes images to 2048px JPEG 0.8, strips EXIF, enforces 10 MB / no-HEIC, retries individual failed tiles, and submits to admin review queue (`UC-10..13`)
- [ ] Seller Reserve Not Met decision screen (`UC-28`) tested with server-synced countdown
- [ ] `pnpm --dir mobile run verify` green
