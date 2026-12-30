# Mobile Stage M-03 — Browse, Search, Events & Lot Detail

- **Kit Task ID**: `T-10.3`
- **Master Stages**: `Stage 11 (Mobile App)` · **Backend Prerequisite**: `Stage 4 (Catalogue)` & `Stage 5 (Auction events)` (`CP-5`)
- **Use Cases**: [UC-18](../use-cases/UC-18.md) (Browse upcoming and live auctions)
- **Target Paths**: `mobile/src/app/(tabs)/index.tsx`, `mobile/src/app/(tabs)/search.tsx`, `mobile/src/app/event/[id].tsx`, `mobile/src/app/lot/[id]/index.tsx`, `mobile/src/app/lot/[id]/bids.tsx`, `mobile/src/features/catalogue/`

---

## 1. Screens & Artboards

| Screen | Route (`mobile/src/app/...`) | Artboard | Main Contents & Actions |
| :--- | :--- | :--- | :--- |
| Home | `(tabs)/index.tsx` | `Main.dc.html` | *Live now* horizontal carousel (`7px brand` dot + `"Live"`), *Starting soon* list, category chips, search entry |
| Search & Filters | `(tabs)/search.tsx` | `Search.dc.html` | Debounced search, category, city, PKR price range, condition, sort order, cursor-paginated virtualized list |
| Auction Event | `event/[id].tsx` | `Event.dc.html` | Event banner/header, server-synced event countdown, virtualized lot grid |
| Lot Detail | `lot/[id]/index.tsx` | `LotDetail.dc.html` | Pinch-to-zoom image gallery, dynamic category attributes, condition, seller rating card, countdown, current PKR price (`ink`), `reserveMet` status chip, Watch toggle, Chat, Request inspection, *Pay deposit* / *Enter live room* CTA |
| Bid History | `lot/[id]/bids.tsx` | `BidHistory.dc.html` | Chronological list showing bidder alias (`"Bidder 1"`), `"You"` chip if viewer, `Auto` tag if proxy, PKR amount, timestamp |

---

## 2. Business & UX Rules

1. **Money & Aliases**: Prices always formatted as `PKR 45,10,000` (South Asian grouping, tabular `Space Grotesk`, `ink` colour). Bidder identities NEVER show real names or phone numbers — only server-assigned lot aliases (`"Bidder 3"`).
2. **Reserve Secrecy**: Never display a lot's numeric reserve price; only display the boolean `reserveMet` status badge (`Reserve met` vs `Reserve not met`).
3. **Performance**: Virtualized lists with cursor pagination, pull-to-refresh, layout-matching `surface-300` skeletons during initial fetch.

---

## 3. Acceptance Checklist

- [ ] Home, Search/Filters, Event, Lot Detail (pinch-zoom gallery), and Bid History screens implemented in Light & Dark modes
- [ ] Virtualized list scrolling, cursor pagination, and pull-to-refresh verified
- [ ] Component tests for `UC-18` acceptance criteria pass and `pnpm --dir mobile run verify` is green
