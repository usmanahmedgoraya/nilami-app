---
description: Nilami workspace strict rules — Spec-Driven NestJS 12 backend, Expo SDK 58 mobile app, strict folder allowlists, and mandatory automated verification gates.
---

# Nilami — Strict Workspace Rules & Architecture Gates

## 1. Repository & Package Manager

- `backend/` — NestJS 12 (ESM, TypeScript 6 Strict, Prisma 7 + PostgreSQL, Swagger OpenAPI, Helmet, Throttler, Vitest, Oxlint).
- `mobile/` — React Native / Expo SDK 58 (Expo Router `src/app`, NativeWind v4, TanStack React Query, Axios, Zustand, React Hook Form + Zod, Socket.IO, Expo Go compatible).
- `.agents/` — Workspace AI agent skills (`skills.json`, `skills/`) and architecture rules (`rules/`).
- **Package Manager**: Always use **`pnpm`** (`pnpm --dir backend <cmd>` or `pnpm --dir mobile <cmd>`). Never use `npm` or `yarn`.

## 2. Backend Strict Rules & Folder Structure (`backend/`)

Governed by `.agents/rules/backend-spec-driven.md` and **mechanically enforced** by `backend/scripts/verify-architecture.mjs`:

1. **Spec-First Gate (Mandatory)**:
   - Every feature module in `backend/src/modules/<feature>/` MUST first have a complete specification in `backend/specs/features/<feature>.spec.md` (based on `backend/specs/templates/feature.spec.template.md` and `backend/specs/architecture.spec.md`).
   - Creating a module without its `.spec.md` fails `pnpm --dir backend run check:arch`.
2. **Locked Folder Structure (`backend/src/`)**:
   - Allowed top-level folders ONLY: `common/`, `config/`, `database/`, `generated/`, `modules/`.
   - Allowed root files ONLY: `main.ts`, `app.module.ts`, `app.setup.ts`.
   - Allowed `src/modules/<feature>/` subfolders ONLY: `dto/`, `mappers/`, `policies/`, `types/`, `events/`, `gateways/`, `workers/`.
   - **Forbidden**: top-level `controllers/`, `services/`, `repositories/`, `utils/`, `shared/`, and **all barrel `index.ts` files**.
3. **Strict Layer & Code Rules**:
   - **Controllers**: HTTP routing, status codes, and Swagger decorators ONLY. Never import `PrismaService` or `*.repository.js`.
   - **Services**: Pure domain rules; HTTP-agnostic (no `express` imports); read config via `ConfigService` (no `process.env`); never return raw Prisma entities (map via `mappers/` to `*ResponseDto`).
   - **Repositories (`<feature>.repository.ts`)**: All Prisma queries, owner-scoped `where` clauses, cursor pagination, and `P2002` (409) / `P2025` (404) error translation.
   - **ESM & Strict TS/Lint**: Relative imports MUST end in `.js`; never `import type` injected classes; `no-explicit-any` and `no-console` are hard errors.
4. **Mandatory Per-Feature Test Gate (Enforced by `check:arch`)**:
   - Every feature `src/modules/<feature>/` MUST include unit tests (`<feature>.service.spec.ts`, `<feature>.controller.spec.ts` when a controller exists, `<feature>.repository.spec.ts` when a repository exists) AND an E2E contract test suite (`backend/test/<feature>.e2e-spec.ts`). Missing any of these fails `pnpm --dir backend run verify`.
5. **Activate Backend Skills**: Read `spec-driven-backend`, `prisma-7-postgres`, `nestjs`, `nestjs-feature`, `nestjs-data`, `nestjs-auth`, `nestjs-testing`, and `nestjs-production` when touching matching areas.

## 3. Mobile Strict Rules & Folder Structure (`mobile/`)

Governed by `.agents/rules/mobile-architecture.md`, `mobile/specs/README.md`, and **mechanically enforced** by `mobile/scripts/verify-architecture.mjs`:

1. **Spec-Driven Staged Roadmap (`mobile/specs/`)**:
   - Read `nilami-mobile-ui` skill, `mobile/specs/README.md`, `mobile/specs/mobile-architecture.spec.md`, `mobile/specs/design/COLOR_SCHEME.md`, and the active stage spec (`mobile/specs/stages/stage-00..13` & `mobile/specs/mobile-stages/M-01..M-11`) before coding.
   - Use semantic colour tokens from `COLOR_SCHEME.md` only (no raw hex values); source all UI strings from English & Urdu (`ur` RTL) translation files; never implement `Proposed` (`*`) edge cases without human approval.
2. **Locked Folder Structure (`mobile/src/`)**:
   - Allowed top-level folders ONLY: `app/`, `components/`, `config/`, `constants/`, `features/`, `hooks/`, `providers/`, `services/`, `store/`, `types/`, `utils/` (plus `global.css`).
   - **Forbidden**: barrel `index.ts`/`index.tsx` files outside `src/app/`, `console.log`, and `any`.
3. **Strict Layer Boundaries**:
   - `src/app/` is strictly thin Expo Router screens/layouts — zero direct `fetch`, `axios.create`, `expo-secure-store`, or `AsyncStorage` calls.
   - Domain logic, API hooks (React Query), Zod schemas, and feature UI live in `src/features/<feature>/`.

## 4. Mandatory Verification Gate Before Completing Any Change

- Backend changes MUST pass: `pnpm --dir backend run verify` (`check:arch` + `oxlint --type-aware` + `nest build` + unit & E2E tests).
- Mobile changes MUST pass: `pnpm --dir mobile run verify` (`check:arch` + `tsc --noEmit`).
