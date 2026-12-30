# Nilami Mobile — System & UI Architecture Specification

- **Status**: Active (Aligned with Nilami Spec Sections `4.6`, `7.2`, `8.3`, `8.4`, `10.2`, `10.3`, `11.1`, `11.2`, `11.5`)
- **Runtime**: Expo SDK 58, React Native 0.88, TypeScript 6 (`strict: true`), Expo Router (`src/app`), NativeWind v4
- **Colour & Design Authority**: [design/COLOR_SCHEME.md](./design/COLOR_SCHEME.md), [design/design-system.md](./design/design-system.md), [design/tokens.json](./design/tokens.json)

---

## 1. Folder & Route Architecture (`mobile/src/`)

Enforced mechanically by `mobile/scripts/verify-architecture.mjs`:

```text
mobile/src/
├── app/                              # Expo Router thin screen wrappers ONLY
│   ├── _layout.tsx                   # Root providers, Auth gate, StripeProvider, Toast, Offline banner, Push listener
│   ├── (auth)/                       # welcome.tsx, login.tsx, register.tsx, verify-otp.tsx, reset-password.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx               # Bottom tab bar
│   │   ├── index.tsx                 # Home: Live now carousel, Starting soon, categories, search entry
│   │   ├── search.tsx                # Search & filters (category, city, PKR range, condition, sort)
│   │   ├── watchlist.tsx             # Watched lots with live server-synced countdowns
│   │   ├── activity.tsx              # My bids (Leading/Outbid/Won/Lost) & Orders (Buying/Selling/To Pay)
│   │   └── profile.tsx               # Avatar, ratings, roles, seller entry, receipts, settings entry
│   ├── event/[id].tsx                # Scheduled/live auction event header, countdown, lot grid
│   ├── lot/[id]/
│   │   ├── index.tsx                 # Lot detail + pinch-zoom gallery, seller card, reserveMet, actions
│   │   ├── bids.tsx                  # Full bid history (Bidder aliases + "You" chip)
│   │   ├── deposit.tsx               # Security deposit rules + PaymentSheet
│   │   ├── live.tsx                  # Live bidding room (real-time price, quick bids, proxy sheet, paused state)
│   │   └── result.tsx                # Won / lost outcome & payment deadline countdown
│   ├── chat/
│   │   ├── index.tsx                 # Conversations inbox + unread counts
│   │   ├── [conversationId].tsx      # Real-time messages, contact-filter blocked notice, report action
│   │   └── inspection/[lotId].tsx    # Pick up to 3 slots; seller accept/propose/decline; attendance prompt
│   ├── order/[id]/
│   │   ├── index.tsx                 # Order timeline, Pay now, Handover code + photos, Courier, Accept, Vehicle transfer
│   │   ├── cancel.tsx                # Seller cancel options + penalty preview / Mutual cancel request card
│   │   ├── dispute.tsx               # Open dispute / post-completion claim + evidence upload
│   │   ├── offer.tsx                 # Second-chance offer (amount, expiry, Accept / Decline)
│   │   └── receipts.tsx              # Order PDF receipts viewer
│   ├── sell/
│   │   ├── index.tsx                 # Become a seller stepper & My listings tabs
│   │   ├── kyc.tsx                   # CNIC front/back + selfie guide frames (& Update KYC flow)
│   │   ├── payout-setup.tsx          # Stripe Express onboarding link & status
│   │   ├── new-listing.tsx           # 6-step listing wizard with 2048px photo uploader & angle checklist
│   │   └── reserve/[lotId].tsx       # Reserve not met seller decision (Accept / Decline + countdown)
│   ├── settings/
│   │   ├── index.tsx                 # Notification prefs, Language (English/Urdu), Devices, Log out everywhere
│   │   ├── change-password.tsx       # Current & new password (UC-55)
│   │   └── account-data.tsx          # Download my data & Close account with blocker list + OTP (UC-51)
│   └── notifications.tsx             # In-app notifications inbox with deep links & mark all read
├── components/                       # Shared UI kit built strictly on design tokens (buttons, status chips, sheets, OTP boxes)
├── features/                         # Domain slices: src/features/<domain>/{api,components,hooks,keys,schemas,types}
├── hooks/                            # Shared hooks (useServerClock, useNetworkStatus, useThemeTokens)
├── providers/                        # QueryProvider, ThemeProvider, I18nProvider, SocketProvider
├── services/                         # apiClient (Axios + token refresh + X-Device-Id) & socketService (Socket.IO)
├── store/                            # Zustand stores ONLY for session & UI preferences (never server cache)
├── config/                           # Typed EXPO_PUBLIC_* environment config
├── constants/                        # Token mappings from design/tokens.json & status chip dictionary
├── types/                            # Shared API DTOs & Socket payload interfaces
└── utils/                            # PKR South-Asian formatter, serverClock math, image compressor, storage
```

### Deep Links (`scheme: "nilami"`)
- `nilami://lot/:id` & `nilami://lot/:id/live`
- `nilami://order/:id`
- `nilami://chat/:conversationId`

---

## 2. Core Non-Negotiable Mobile Invariants

1. **Server Authority (`NILAMI_STAGES.md` Rule #4 & Section `7.2`)**:
   - The server decides prices, winners, timers, eligibility, and money.
   - Every lot payload carries `endAt` and `serverTime`. Client stores `offset = serverTime - Date.now()` and renders `remaining = endAt - (Date.now() + offset)`.
   - At `remaining <= 0`, display `"Closing…"` in `ink-muted` and wait for `lot:ended` — NEVER declare a winner on the client.
2. **State Separation (`11.1`)**:
   - **TanStack React Query** owns all server state (`queryKey` factories in `src/features/<domain>/keys.ts`).
   - **Socket.IO** events update React Query cache directly via `queryClient.setQueryData` (or invalidate on `order:updated`), avoiding duplicate state.
   - **Zustand** holds ONLY session metadata, theme mode, language (`en` | `ur`), and transient UI state.
3. **Money & Formatting (`design-system.md`)**:
   - Backend amounts arrive as **integer paisa** (minor units). Display in `PKR` with South Asian grouping (`PKR 45,10,000`, `PKR 50,000`), never decimals for whole rupees, and always tabular numerals (`Space Grotesk` `tnum`) in `ink` colour (never green or red prices).
4. **Bidding Safety & Idempotency (`10.2`, `11.1`)**:
   - Bids are placed over **REST** (`POST /lots/:id/bids`), NOT over sockets.
   - Generate one `Idempotency-Key` (UUID) per user bid intent, reuse it on retry, disable quick-bid buttons (`+1`, `+2`, `+5` increments) while in flight, and show spinner only on the tapped button.
   - On network loss or socket reconnect: show banner, freeze bid buttons, and re-enable ONLY after a fresh `lot:state` snapshot arrives.
5. **Design Tokens & Accessibility (`COLOR_SCHEME.md`)**:
   - Zero hardcoded hex values in components — use semantic tokens (`surface-100`, `surface-200`, `surface-300`, `line`, `line-strong`, `ink`, `ink-muted`, `brand`, `warning`, `danger`, `info`, `focus`, `scrim`) across light and dark modes.
   - Every status chip uses the 5-tier status map and ALWAYS displays text alongside colour.
   - Touch targets `>= 44px` (`tap-min`); primary & quick-bid buttons `52px` (`button-lg`).
6. **Photo & Evidence Uploads (`11.1` & Stage 11 Rule #4)**:
   - Resize images client-side to max `2048px` long edge, JPEG quality `0.8`, strip EXIF GPS metadata, max `10 MB`, reject `HEIC` with clear prompt, show per-tile determinate progress bar, and support per-tile retry on failure.
7. **Bilingual English + Urdu RTL (`design-system.md`, `T-10.11`)**:
   - Every user-facing string comes from `en` and `ur` translation catalogues.
   - Urdu renders in `Noto Nastaliq Urdu` (`16px` font size / `32px` double line-height), RTL mirrored layout, while keeping Latin digits (`0-9`) for PKR prices and timers.

---

## 3. Real-Time Socket.IO Contract (`10.2`)

| Direction | Event | Payload | Mobile Cache Action |
| :---: | :--- | :--- | :--- |
| `C → S` | `lot:join` / `lot:leave` | `{ lotId }` | Ack delivers `lot:state` snapshot; unfreezes bid controls |
| `S → C` | `lot:state` | `{ lotId, status, currentPrice, minNextBid, bidCount, bidderCount, leaderAlias, endAt, serverTime, reserveMet, me? }` | Updates `serverClock` offset + `setQueryData(lotKeys.live(lotId))` |
| `S → room` | `lot:opened` | `{ lotId, endAt, serverTime }` | Transitions lot status to `LIVE` |
| `S → room` | `lot:bid` | `{ lotId, bid, bids?, currentPrice, minNextBid, bidCount, endAt, serverTime, reserveMet }` | Prepends to last-20 bid feed + updates price/timer |
| `S → user` | `lot:outbid` | `{ lotId, currentPrice, minNextBid }` | Switches position banner to `warning-tint` ("You've been outbid") |
| `S → room` | `lot:extended` | `{ lotId, endAt, serverTime, extensionCount }` | Updates `endAt` + displays soft-close extension banner |
| `S → room` | `lot:ended` | `{ lotId, result, finalPrice?, winnerAlias? }` | Navigates/renders Won/Lost/Unsold result state |
| `S → user` | `order:updated` | `{ orderId, status }` | Invalidates `orderKeys.detail(orderId)` & exits `"Confirming payment…"` |
| `C → S` | `conv:join` | `{ conversationId }` | Subscribes to pre-auction conversation room |
| `S → conv` | `chat:message` | `{ conversationId, message }` | Appends message to conversation query cache |
| `S → user` | `notification:new` | `{ notification }` | Increments bell unread badge + prepends inbox cache |
| `C → S` | `auth:refresh` | `{ accessToken }` | Refreshes socket auth on token rotation |
