# Mobile Stage M-06 — Live Bidding Room, Proxy Max & Real-Time Engine UI

- **Kit Task ID**: `T-10.6`
- **Master Stages**: `Stage 11 (Mobile App)` · **Backend Prerequisite**: `Stage 7 — Bidding engine and live auctions` (`CP-7`)
- **Spec Sections**: `7.2`, `10.2`, `11.1`, `11.2`, `11.5`
- **Use Cases**: [UC-23](../use-cases/UC-23.md) (Join live room), [UC-24](../use-cases/UC-24.md) (Place manual bid), [UC-25](../use-cases/UC-25.md) (Set/raise proxy max), [UC-26](../use-cases/UC-26.md) (Soft close extension)
- **Proposed Edge Cases** *(do NOT implement until Approved)*: `EC-27*`, `EC-28*`, `EC-29*`, `EC-60*`, `EC-66*` (Review item: `BR-08`)
- **Target Paths**: `mobile/src/app/lot/[id]/live.tsx`, `mobile/src/app/lot/[id]/result.tsx`, `mobile/src/features/bidding/`

---

## 1. Screens & Artboards

| Screen / State | Route (`mobile/src/app/...`) | Artboard | Main Contents & Actions |
| :--- | :--- | :--- | :--- |
| Live Room — Winning | `lot/[id]/live.tsx` | `LiveRoom.dc.html` | `7px brand` dot + `"Live"`, `price-xl` (`38px Space Grotesk tnum` in `ink`), server-synced `timer` (`26px`), position banner (`brand-tint` + `brand-strong` *"You're the highest bidder"*), `reserveMet` chip, quick-bid row (`+1`, `+2`, `+5` increments, `52px` tall), custom amount, *Set a maximum* trigger, last 20 bids feed |
| Live Room — Outbid | `lot/[id]/live.tsx` | `LiveRoomOutbid.dc.html` | Position banner (`warning-tint` + `warning` *"You've been outbid"*), updated `minNextBid` quick-bid amounts |
| Live Room — Paused (`11.5`) | `lot/[id]/live.tsx` | `LiveRoomPaused.dc.html` | Banner (`info-tint` + `info` *"Auction paused — your time is protected"*), bid buttons disabled, remaining countdown frozen until `lot:resumed` |
| Live Room — Urdu RTL | `lot/[id]/live.tsx` | `LiveRoomUrdu.dc.html` | Full RTL mirrored live room with `Noto Nastaliq Urdu` labels and Latin digits for PKR/timer |
| Set a Maximum (Proxy) | Bottom Sheet in `live.tsx` | `ProxySheet.dc.html` | Current hidden max (if set), PKR money input, explanation *"Your max is hidden. We bid for you up to it."*, confirm CTA |
| Won / Lost Result | `lot/[id]/result.tsx` | `ResultWon.dc.html` | Final outcome announced by `lot:ended`, winning amount, payment deadline countdown & *Pay now* CTA (if winner) or deposit release notice (if non-winner) |

---

## 2. Business & Real-Time Rules

1. **Socket → Query Cache Sync (`10.2`)**:
   - Emit `lot:join { lotId }` on mount (`lot:leave` on unmount); acknowledgement returns authoritative `lot:state`.
   - Handle `lot:state`, `lot:opened`, `lot:bid`, `lot:outbid`, `lot:extended`, `lot:ended`, and pause/resume events via a pure, unit-tested **live-room state reducer** that updates TanStack Query (`queryClient.setQueryData`).
2. **Server Clock & Closing State (`7.2`)**:
   - `remaining = endAt - (Date.now() + offset)` where `offset = serverTime - Date.now()`.
   - Under `2 minutes`: timer text uses `warning` (never `danger`, never flashing/pulsing).
   - At `00:00`: display `"Closing…"` in `ink-muted` and disable bids until `lot:ended` arrives. Never declare a winner client-side.
3. **REST Bidding & Idempotency**:
   - Bids and proxy maxima submit over REST (`POST /lots/:id/bids`, `POST /lots/:id/proxy`) with a fresh `Idempotency-Key` per bid intent.
   - While a bid request is in flight: show spinner ONLY inside the tapped button and disable other quick-bid buttons (`45%` opacity).
4. **Offline & Reconnect Freeze**:
   - On network drop or socket disconnect: show offline/reconnecting banner and freeze all bid buttons immediately. Re-enable ONLY after receiving a fresh `lot:state` snapshot upon reconnect.
5. **Performance Risk Mitigation**:
   - Throttle high-frequency UI re-renders on low-end Android devices; avoid heavy animations/confetti (`design-system.md` Principle #2).

---

## 3. Open Questions / Proposed Edge Cases (Track Only Until Approved)

- `EC-27*` Double-tap quick-bid idempotency key reuse
- `EC-28*` Network timeout after server committed bid (automatic retry with same key before showing failure)
- `EC-29*` Buyer internet/power loss in final minute (suggest *"Set a maximum"* in last 10 min / after reconnect)
- `EC-60*` Phone clock skewed > 5 minutes warning banner
- `EC-66*` 30-minute soft-close extension cap reached (`"No more extensions"` banner)

---

## 4. Acceptance Checklist

- [ ] Pure live-room reducer unit tests cover join, manual bid, proxy auto-bids, outbid, soft-close extension, pause/resume, reconnect freeze, and `lot:ended`
- [ ] Two physical devices / Expo Go clients viewing the same live lot display identical PKR prices and countdowns in real time
- [ ] Light/Dark & English/Urdu RTL layouts verified with 0 raw hex colours
- [ ] `pnpm --dir mobile run verify` green
