# Mobile Agent Rules (Nilami — Spec-Driven Expo SDK 58 + NativeWind v4)

## 0. Spec-Driven Mobile Workflow (`specs/`)

Every mobile screen, hook, real-time flow, and token rule is governed by `mobile/specs/`:

- **Master Roadmap & Index**: `specs/README.md` (All 14 Project Stages `stages/stage-00..stage-13` + 11 Mobile Build Stages `mobile-stages/M-01..M-11`).
- **System & Route Contract**: `specs/mobile-architecture.spec.md` (all 47 artboards, deep links, Socket.IO cache sync, server clock, uploads, Urdu RTL).
- **Design & Colour Authority**: `specs/design/COLOR_SCHEME.md`, `specs/design/design-system.md`, and `specs/design/tokens.json` (use semantic tokens only; zero raw hex colours in components).
- **Use Cases & Edge Cases**: `specs/use-cases/UC-*.md` and `specs/edge-cases/EC-*.md` (never build `Proposed` edge cases until marked `Approved`).
- **Activate Skill**: Always read `nilami-mobile-ui` before building or editing mobile features.

## 1. Strict Folder Structure (`src/`)

Enforced mechanically via `pnpm run check:arch` (`scripts/verify-architecture.mjs`):

- `src/app/` — **Expo Router routes & layouts ONLY**. Keep screens thin; never call `fetch`, `axios.create`, `expo-secure-store`, or `AsyncStorage` directly inside `src/app/`.
- `src/features/<feature>/` — Domain modules (`components/`, `hooks/`, `api/`, `schemas/`, `types/`).
- `src/components/` — Shared reusable UI components.
- `src/services/` — Transport clients (`api.ts` Axios, `socket.ts` Socket.IO).
- `src/store/` — Global client-state Zustand stores (`*.store.ts`).
- `src/providers/` — Root providers (`query-provider.tsx`).
- `src/hooks/`, `src/utils/`, `src/types/`, `src/config/`, `src/constants/`.
- **No barrel `index.ts`/`index.tsx` files** outside `src/app/`. Always import concrete files using `@/*`.

## 2. Expo SDK 58 & Expo Go Mandate

- Check `package.json` (`expo` SDK 58) and https://docs.expo.dev/llms.txt before using unfamiliar Expo APIs.
- Keep the app **100% Expo Go compatible** unless the user explicitly switches to EAS / prebuild dev clients. When adding native Expo modules, match exact versions from `node_modules/expo/bundledNativeModules.json`.
- Keep `publicHoistPattern: ['*']` in `pnpm-workspace.yaml` so NativeWind (`react-native-css-interop`) and Babel runtime helpers resolve in Metro.

## 3. Verification Gate

Before finishing any mobile task, run:
```bash
pnpm --dir mobile run verify
```
Both `check:arch` and `tsc --noEmit` must exit with 0 errors.
