# Mobile Stage M-01 — Scaffold, Design Tokens & Core Foundations

- **Kit Task ID**: `T-10.1`
- **Master Stages**: `Stage 1 (Foundation)` + `Stage 11 (Mobile App)`
- **Spec Sections**: `4.6`, `7.2`, `11.1`
- **Target Paths**: `mobile/src/app/_layout.tsx`, `mobile/src/constants/`, `mobile/src/services/`, `mobile/src/providers/`, `mobile/src/hooks/`, `mobile/src/utils/`
- **Status**: `In Progress` (Base Expo SDK 58 + NativeWind + Query + Axios + Zustand + Socket scaffolded)

---

## 1. Goal & Scope

Establish the production mobile shell so every subsequent mobile stage (`M-02` → `M-11`) builds on unified navigation, official Nilami colour/typography tokens, resilient networking, server-synced time, device identification, and offline awareness.

### Deliverables
1. **Design Tokens & Theme**:
   - Map all 20 semantic tokens from [design/COLOR_SCHEME.md](../design/COLOR_SCHEME.md) and [design/tokens.json](../design/tokens.json) (`surface-100..300`, `line`, `line-strong`, `ink`, `ink-muted`, `on-ink`, `brand`, `brand-strong`, `brand-tint`, `on-brand`, `warning`, `warning-tint`, `danger`, `danger-tint`, `info`, `info-tint`, `focus`, `scrim`) into Tailwind/NativeWind and `useTheme()` for Light and Dark modes.
   - Load Google Fonts: `Space Grotesk` (tabular numerals for prices/timers), `Inter` (UI body), and `Noto Nastaliq Urdu` (Urdu RTL).
   - Shared `StatusChip` mapping all 5 status categories (`Positive`, `Waiting`, `Negative`, `Neutral`, `Inactive`).
2. **Expo Router & Deep Linking**:
   - Configure `scheme: "nilami"` in `app.json` supporting `nilami://lot/:id`, `nilami://order/:id`, and `nilami://chat/:id`.
   - Root auth gate in `src/app/_layout.tsx` redirecting unauthenticated protected routes to `(auth)` while allowing guest browse where permitted.
3. **Networking (`apiClient`) & Device Identity**:
   - Persistent `X-Device-Id` UUID stored in `expo-secure-store` and attached to every request.
   - Automatic single-flight token refresh on `401 TOKEN_EXPIRED`, queuing concurrent 401 requests and clearing session if refresh fails.
   - `Idempotency-Key` header helper for financial/bidding mutations.
   - Friendly localized error message mapper (English + Urdu).
4. **Server Clock Utility (`serverClock`)**:
   - Computes `offset = serverTime - Date.now()` from API/Socket payloads and exposes `useServerCountdown(endAt)` returning remaining ms and `"Closing…"` at zero.
5. **Global Offline / Reconnecting Banner & Skeleton Primitives**:
   - Offline banner (`danger-tint` + `danger`), back-online syncing banner (`info-tint` + `info`), layout-matching `Skeleton` (`surface-300` + `line` shimmer), and `52px` primary button primitives.

---

## 2. Acceptance Checklist

- [x] Expo SDK 58 + Expo Router (`src/app`) + strict TypeScript + `verify-architecture.mjs` active
- [x] Axios `apiClient`, TanStack `QueryProvider`, Zustand `auth.store`, `secureStorage`, and `socketService` wired
- [ ] Nilami semantic tokens from `tokens.json` replacing default Tailwind palette (zero raw hex in components)
- [ ] `X-Device-Id` header + single-flight `401 TOKEN_EXPIRED` refresh interceptor + `serverClock` utility tested
- [ ] `scheme: "nilami"` deep links and global offline banner verified
