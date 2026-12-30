# Nilami Design System

Calm, trustworthy and exact: a warm paper ground, one deep green that means "safe and live", ink-black actions, and big tabular numbers for money and time. Built from the first Nilami design (the live bidding room) and the product spec (`docs/NILAMI_SPEC.md`, Sections 10–11). It covers the Expo mobile app (buyers and sellers) and the React admin panel.

## Principles

1. **Money and time are the heroes.** Prices and countdowns use `price-xl` / `timer` in Space Grotesk with tabular numerals. Nothing else on a screen is bigger.
2. **Trust through calm.** No gradients, no confetti, no flashing. Urgency comes from words and the `warning` colour, never from motion or red everywhere.
3. **The server decides, the UI says so.** At zero a timer shows "Closing…", never a winner; payments show "Confirming payment…" until the server confirms.
4. **Borders, not shadows.** Cards are `surface-200` with a 1px `line` border and `radius-xl`. Shadows only for things that float (`shadow-sheet`, `shadow-pop`).
5. **One primary action per screen**, ink-filled (`ink` / `on-ink`), at the bottom on mobile, 52px tall (`button-lg`).

## Content fundamentals

- **Voice:** plain, short, reassuring. "Your deposit is held and refunded if you don't win." Not "Funds authorised".
- **Money:** always `PKR` + South Asian grouping: `PKR 45,10,000`, `PKR 50,000`. Large figures in admin KPIs may use `PKR 2.4 Cr` / `PKR 18.6 lakh`. Never decimals for rupees.
- **People in auctions are aliases:** "Bidder 3", plus a "You" chip for the viewer. Never names or phone numbers in a bid list.
- **Times:** shown in Asia/Karachi, 12-hour (`9:00 PM`); countdowns `mm:ss` under an hour, `1h 04m` above, `2d 5h` for days.
- **Status words** are the same everywhere (see the status map below).
- **Urdu:** every string exists in English and Urdu. Urdu uses `urdu-body` (Noto Nastaliq Urdu) with double line height; layouts mirror (RTL), numbers stay Latin digits for prices.

## Colour

| Token | Means | Use |
| --- | --- | --- |
| `surface-100` | the ground | every screen background |
| `surface-200` | raised | cards, sheets, action bars, table rows |
| `surface-300` | sunken | progress tracks, picture slots, chips at rest |
| `line`, `line-strong` | edges | card borders / input and secondary-button borders |
| `ink`, `ink-muted` | text | primary / secondary text; `ink` is also the primary button |
| `brand` (+ `brand-strong`, `brand-tint`) | live, safe, yours | live dot, "You're winning", verified, held, paid, links |
| `warning` (+ tint) | act soon | outbid, closing soon, payment due, paused |
| `danger` (+ tint) | stopped or lost | errors, defaults, forfeits, disputes, destructive buttons |
| `info` (+ tint) | neutral news | inspection, shipping, receipts, system notices; also the focus ring |

Every text/background pair above passes 4.5:1 in both themes.

### Status map (one chip style per meaning)

| Meaning | Chip | Statuses |
| --- | --- | --- |
| Positive / done | `brand-tint` + `brand-strong` | LIVE, LEADING, HELD, PAID_HELD, APPROVED, COMPLETED, PAID (payout), CONFIRMED |
| Waiting on someone | `warning-tint` + `warning` | OUTBID, AWAITING_PAYMENT, CHANGES_REQUESTED, PAUSED, UNDER_REVIEW, ON_HOLD, PENDING_BUYER |
| Stopped / negative | `danger-tint` + `danger` | REJECTED, DEFAULTED, FORFEITED, DISPUTED, CANCELLED, FAILED, BANNED, SUSPENDED |
| Neutral / informational | `info-tint` + `info` | SCHEDULED, SHIPPED, HANDED_OVER, RETURN_REQUESTED, SUBMITTED |
| Inactive | `surface-300` + `ink-muted` | DRAFT, WITHDRAWN, UNSOLD, ENDED_NO_BIDS, RELEASED, EXPIRED, CLOSED |

## Type

- **Space Grotesk** (`display` family): prices, timers, titles, KPI numbers. Always `font-feature-settings: 'tnum' 1`.
- **Inter** (`sans`): everything else.
- **Noto Nastaliq Urdu** (`urdu`): Urdu text.
- All three are Google Fonts; load them by link, no files are shipped.

Mobile body is `body` (15px); admin tables use `body-sm` (13px). Never below 11px (`overline`).

## Layout and spacing

- Mobile: 390×844 artboards, 16px side margins (`space-4`), 12px between cards (`space-3`), sticky bottom action bar on `surface-200` with a top `line` border, 30px bottom inset for the home indicator.
- Admin: 248px sidebar (`admin-sidebar`) grouped as Overview, Verification, Auctions, Orders and money, Trust and safety, Configuration, System; content max-width 1280px, 32px gutters (`space-6`), 24px card padding (`space-5`).
- Radii: `radius-sm` chips, `radius-md` inputs and thumbnails, `radius-lg` mobile buttons and rows, `radius-xl` cards, `radius-sheet` bottom sheets, `radius-pill` status pills and avatars.

## Components (inventory, to be built in code in Stages 10–11)

Buttons (primary ink, secondary outline, quiet, destructive, icon), quick-bid row (+1 / +2 / +5 increments), price block (label, `price-xl`, timer, progress track, meta row), position banner (winning / outbid / paused), status chip, lot card (photo, title, meta, price, countdown, reserve chip), bid history row (alias, You chip, auto tag, amount, time), bottom sheet (proxy max, confirm large bid, deposit), stepper (listing wizard), OTP boxes, money input with PKR prefix, timeline (order status), evidence/photo uploader with angle checklist, empty states, toast, offline / reconnecting banner. Admin: sidebar, page header with actions, filter bar, data table with server pagination, KPI card, document viewer, decision form with required reason and TOTP, confirm dialog with impact summary.

## Iconography

Outline icons on a 24px grid, 1.8px stroke, round caps and joins, drawn in `currentColor` (inline SVG). No emoji, no filled illustration. Live state is a 7px `brand` dot, not an icon.

## Accessibility

Touch targets ≥ 44px (`tap-min`); bid buttons 52px. Every icon-only button has a label. Focus ring 2px `focus`. Colour never carries meaning alone: chips always have words, and positive/negative pairs also differ in lightness. Dynamic type up to 130% must not clip prices: price blocks wrap the timer under the price.
