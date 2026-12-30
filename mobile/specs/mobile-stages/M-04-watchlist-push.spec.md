# Mobile Stage M-04 — Watchlist, Push Registration & Deep Links

- **Kit Task ID**: `T-10.4`
- **Master Stages**: `Stage 11 (Mobile App)` · **Backend Prerequisite**: `Stage 5 (Watchlist)` & `Stage 9 (Notifications)`
- **Spec Sections**: `10.3` (Notification Catalogue), `11.1`, `11.2`
- **Use Cases**: [UC-19](../use-cases/UC-19.md) (Watchlist)
- **Target Paths**: `mobile/src/app/(tabs)/watchlist.tsx`, `mobile/src/features/watchlist/`, `mobile/src/features/notifications/`

---

## 1. Screens & Artboards

| Screen | Route (`mobile/src/app/...`) | Artboard | Main Contents & Actions |
| :--- | :--- | :--- | :--- |
| Watchlist | `(tabs)/watchlist.tsx` | `Watchlist.dc.html` | Watched lots with live server-synced countdowns, current PKR price, status chip, quick unwatch, empty state |

---

## 2. Business & UX Rules

1. **Optimistic Watch Toggle**: Heart/Watch toggle on Lot cards and Lot Detail updates TanStack Query cache optimistically and rolls back cleanly on network error.
2. **Push Token Registration (`10.3`)**:
   - Obtain native FCM/APNs push token via `expo-notifications` (`getDevicePushTokenAsync()`) and register against `/devices` with `X-Device-Id` and current user language (`en` | `ur`).
   - Re-sync token on login and unregister/detach on logout.
3. **Deep-Link Navigation on Notification Tap**:
   - Handle foreground, background, and cold-start notification taps carrying `deepLink` payloads (`nilami://lot/:id`, `nilami://lot/:id/live`, `nilami://order/:id`, `nilami://chat/:id`) and route directly via Expo Router.
   - Listen to `notification:new` on Socket.IO to keep the in-app unread bell badge live.

---

## 3. Acceptance Checklist

- [ ] Watch/unwatch toggle syncs across Home, Search, Lot Detail, and Watchlist tab (`UC-19`)
- [ ] Push registration and cold/warm deep-link routing (`nilami://lot/:id`) open the target screen accurately
- [ ] Unit/component tests pass and `pnpm --dir mobile run verify` is green
