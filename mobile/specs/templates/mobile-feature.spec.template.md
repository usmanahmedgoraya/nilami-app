# Mobile Stage / Feature Specification: `<Stage ID> — <Feature Name>`

- **Kit Task ID**: `T-10.X`
- **Master Stage**: `Stage 11 — Mobile App` (Depends on Backend `Stage N`)
- **Feature Path**: `mobile/src/features/<feature>/` & `mobile/src/app/<routes>`
- **Status**: `Planned` | `In Progress` | `Implemented`

---

## 1. Goal & Scope

### Goal
One-sentence deliverable and user outcome.

### Use Cases Covered
- `UC-XX` — Title ([use-cases/UC-XX.md](../use-cases/UC-XX.md))

### Edge Cases
- **Approved** (must implement & test):
- **Proposed** (do NOT build until approved; track as open question):

---

## 2. Screens & Expo Router Paths

| Screen | Route (`mobile/src/app/...`) | Design Artboard | Primary Actions & States |
| :--- | :--- | :--- | :--- |
| Example | `...` | `Example.dc.html` | ... |

---

## 3. Data, API & Socket Integration

- **REST Endpoints Consumed**:
- **TanStack Query Keys (`keys.ts`)**:
- **Socket.IO Events**:
- **Forms & Zod Validation**:

---

## 4. UI / UX & Token Rules

- **Colours & Chips**: Semantic tokens from [design/COLOR_SCHEME.md](../design/COLOR_SCHEME.md) only.
- **Loading / Offline / Error States**: Skeleton matching layout; offline banner & disabled mutations.
- **Urdu / RTL & Accessibility**: `>= 44px` tap targets (`52px` primary/bid buttons), `en` + `ur` keys.

---

## 5. Verification & Acceptance Checklist

- [ ] Screens match artboards in both Light and Dark themes (zero raw hex codes)
- [ ] All strings sourced from `en` and `ur` translation catalogues
- [ ] Unit / component tests for every UC acceptance criterion & Approved EC (`it('EC-XX ...')`)
- [ ] `pnpm --dir mobile run verify` (`check:arch` + `tsc --noEmit`) passes with 0 errors
