---
name: nilami-mobile-ui
description: >-
  Spec-Driven Development and UI/UX workflow for the Nilami Expo React Native app (mobile/).
  Use whenever planning, building, styling, or testing any mobile screen, hook, real-time live room,
  payment sheet, upload wizard, or Urdu RTL flow across Stages M-01 through M-11.
---

# Nilami Mobile App Skill (`mobile/`)

Before building or modifying any mobile feature in `mobile/`, read:
1. [mobile/specs/README.md](../../../mobile/specs/README.md) — Stage registry (`Stages 0–13` and Mobile Stages `M-01..M-11`).
2. [mobile/specs/mobile-architecture.spec.md](../../../mobile/specs/mobile-architecture.spec.md) — Folder layout, routes, deep links, sockets, server clock, and invariants.
3. The matching mobile stage spec in `mobile/specs/mobile-stages/M-XX-*.spec.md` and its referenced `UC-*.md` / `EC-*.md` files.
4. [mobile/specs/design/COLOR_SCHEME.md](../../../mobile/specs/design/COLOR_SCHEME.md) and [mobile/specs/design/design-system.md](../../../mobile/specs/design/design-system.md).

## Mandatory Mobile Rules

- **Folder & Layer Gate**: Enforced by `mobile/scripts/verify-architecture.mjs` (`pnpm --dir mobile run verify`). Keep `src/app/` strictly thin Expo Router screens; put domain logic, React Query keys/hooks, Zod schemas, and feature components inside `src/features/<feature>/`.
- **Design Tokens Only**: Use semantic tokens from `COLOR_SCHEME.md` (`surface-100..300`, `line`, `line-strong`, `ink`, `ink-muted`, `brand`, `warning`, `danger`, `info`, `focus`, `scrim`). Never hardcode raw hex colours in components; never colour prices green or red; always pair status colours with text words.
- **Server Decides Money & Time**:
  - Format integer paisa amounts as `PKR` with South Asian grouping (`PKR 45,10,000`) in tabular `Space Grotesk`.
  - Sync countdowns via `offset = serverTime - Date.now()`; at zero show `"Closing…"` and wait for `lot:ended`.
- **Real-Time & Bidding Safety**:
  - TanStack Query holds server state; Socket.IO events update cache via `queryClient.setQueryData`; Zustand holds ONLY session & UI preferences.
  - Bids go over REST with one `Idempotency-Key` per bid intent; disable quick-bid buttons while in flight and freeze bidding on disconnect until a fresh `lot:state` arrives.
- **Uploads & Bilingual RTL**:
  - Resize uploads to `2048px` JPEG `0.8`, strip EXIF location, max `10 MB`, reject `HEIC`, retry per tile.
  - Source every string from English (`en`) and Urdu (`ur`) translation files (`Noto Nastaliq Urdu` `32px` line-height, RTL-safe, Latin numerals for PKR/timers).
- **Proposed Edge Cases (`*`)**: Never implement `Proposed` edge cases before human approval; document them under Open Questions.
