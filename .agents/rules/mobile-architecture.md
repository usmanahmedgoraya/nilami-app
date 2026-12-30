---
description: Strict folder structure, Expo Go compatibility, layer separation, and TypeScript rules for the Nilami Expo mobile app.
---

# Nilami Mobile — Strict Folder Structure & Coding Rules

## 0. Spec-Driven Source of Truth (`mobile/specs/`)

Before any mobile work, read the `nilami-mobile-ui` skill, then `mobile/specs/README.md`, `mobile/specs/mobile-architecture.spec.md`, the active stage (`mobile/specs/stages/stage-NN-*.md` and `mobile/specs/mobile-stages/M-XX-*.spec.md`), plus every `use-cases/UC-*.md` and `edge-cases/EC-*.md` it references. Colours come only from `mobile/specs/design/COLOR_SCHEME.md`. If a spec and a design disagree, the spec wins; report the conflict instead of guessing.

## 1. Canonical Mobile Folder Structure (`mobile/src/`)

Only the following top-level directories are permitted inside `mobile/src/` (enforced by `mobile/scripts/verify-architecture.mjs`):

```text
mobile/src/
├── app/            # Expo Router routes & _layout.tsx ONLY (thin screen wrappers, zero raw HTTP/storage)
├── components/     # Reusable UI primitives & shared presentational components
├── features/       # Domain feature modules: src/features/<feature>/{api,components,hooks,schemas,types}
├── hooks/          # Cross-feature reusable React hooks
├── providers/      # Root React context providers (QueryProvider, etc.)
├── services/       # Singleton transport clients ONLY (apiClient Axios, socketService Socket.IO)
├── store/          # Global client-state Zustand stores (*.store.ts)
├── config/         # Typed environment configuration (env.ts)
├── constants/      # Design tokens, static constants, theme definitions
├── types/          # Shared API/domain TypeScript types aligned with backend Swagger contracts
├── utils/          # Pure helper functions & storage adapters (storage.ts)
└── global.css      # NativeWind Tailwind directives
```

## 2. Non-Negotiable Mobile Rules

- **Expo Go Compatibility**: Never add third-party packages requiring custom native code unless explicitly approved for a custom Dev Build. Always match Expo SDK 58 versions from `expo/bundledNativeModules.json` and keep `publicHoistPattern: ['*']` in `mobile/pnpm-workspace.yaml`.
- **Thin Route Files (`src/app/`)**: Files in `src/app/` define navigation layouts and compose feature screens/hooks. Never place `axios.create`, `fetch()`, `expo-secure-store`, or `AsyncStorage` calls directly inside `src/app/`.
- **Data Fetching & Forms**:
  - All REST calls go through `apiClient` (`@/services/api`) wrapped in **TanStack React Query** (`useQuery` / `useMutation`) inside `src/features/<feature>/hooks/` or `src/hooks/`.
  - All forms use **React Hook Form + Zod** (`@hookform/resolvers/zod`).
  - Keep **Zustand** (`src/store/`) strictly for client/session UI state — never duplicate server cache inside Zustand.
- **Styling**: Use **NativeWind** (`className`) consistently for layout and styling.
- **No Barrel Files (`index.ts`)**: Forbidden outside `src/app/` to avoid Metro circular dependency issues. Always use `@/*` path aliases.
- **No `any` or `console.log`**: Strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`) and `pnpm --dir mobile run verify` must pass with 0 errors.
