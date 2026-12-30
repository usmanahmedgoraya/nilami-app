---
name: spec-driven-backend
description: >-
  Spec-Driven Development (SDD) workflow for the Nilami NestJS backend.
  Use whenever planning, adding, modifying, or reviewing any backend feature,
  database model, API endpoint, business rule, or integration test in backend/.
---

# Spec-Driven Backend Development (Nilami)

Every backend feature in `backend/` follows a strict **Spec-First** lifecycle. Never implement controllers, services, repositories, or Prisma models before creating or updating the feature's specification.

## Phase 1: Write or Update the Feature Spec

1. Copy [feature.spec.template.md](../../../backend/specs/templates/feature.spec.template.md) to `backend/specs/features/<feature>.spec.md` (or update the existing spec).
2. Complete every required section before coding:
   - **Overview & Domain Scope**: What capability this module owns and what is out of scope.
   - **Data Model**: Prisma models, enums, indexes, relations, and cascade rules.
   - **API Contract**: Exact HTTP method, path (relative to `/api/v1`), auth/permission requirement, success status code (`200`, `201`, `204`), Request DTO fields & validation rules, Response DTO shape, and explicit error responses (`400`, `401`, `403`, `404`, `409`, `429`).
   - **Business Rules & Invariants**: Concurrency rules, ownership scoping, state transitions, and side effects.
   - **Acceptance & Test Scenarios**: Unit test cases (business rules) and E2E contract cases.
3. Cross-check against [architecture.spec.md](../../../backend/specs/architecture.spec.md).

## Phase 2: Database Schema & Migration

1. Update `backend/prisma/schema.prisma` according to the spec's Data Model section.
2. Regenerate the typed ESM Prisma client:
   - `pnpm --dir backend run prisma:generate`
3. When PostgreSQL is active, create and apply a named migration:
   - `pnpm --dir backend exec prisma migrate dev --name <descriptive_name>`

## Phase 3: Implement the Feature Module

Create all feature files inside `backend/src/modules/<feature>/` (no top-level layer folders, no barrel `index.ts`):

```text
backend/src/modules/<feature>/
├── dto/
│   ├── create-<feature>.dto.ts      # Input validation + @ApiProperty
│   ├── update-<feature>.dto.ts      # Input validation + @ApiPropertyOptional
│   ├── <feature>-query.dto.ts       # Cursor pagination / filter params (if list endpoint)
│   └── <feature>-response.dto.ts    # Explicit output contract + @ApiProperty
├── mappers/
│   └── <feature>.mapper.ts          # Maps Prisma records -> Response DTO (never return raw DB rows)
├── <feature>.repository.ts          # All Prisma queries scoped by owner/tenant
├── <feature>.service.ts             # Pure business logic; HTTP-agnostic; throws Nest HttpExceptions
├── <feature>.controller.ts          # HTTP routing, status codes, Swagger decorators; calls ONE service method per route
├── <feature>.module.ts              # Declares controller, service, repository; exports ONLY what other modules inject
└── <feature>.service.spec.ts        # Unit tests for business rules with mocked repository (vi.fn())
```

Register `<Feature>Module` in `backend/src/app.module.ts`.

## Phase 4: Contract Verification (Mandatory Unit + E2E Gate)

`backend/scripts/verify-architecture.mjs` mechanically fails if any feature is missing its required test files:
1. `<feature>.service.spec.ts` — Unit tests covering all business rules, edge cases, and error branches.
2. `<feature>.controller.spec.ts` — Unit tests verifying controller delegation and response mapping (whenever `<feature>.controller.ts` exists).
3. `<feature>.repository.spec.ts` — Unit tests verifying owner scoping, cursor pagination, and `P2002`/`P2025` Prisma error mapping (whenever `<feature>.repository.ts` exists).
4. `backend/test/<feature>.e2e-spec.ts` — Full Supertest E2E contract tests using `createTestApp()` from `backend/test/helpers/create-test-app.ts` covering happy paths, `400` validation rejections, `401`/`403` auth checks, `404`/`409` domain errors, and response DTO shapes.
5. Run the full verification & coverage suite:
   - Full gate: `pnpm --dir backend run verify`
   - Coverage: `pnpm --dir backend run test:cov`
6. Mark completed acceptance criteria in `backend/specs/features/<feature>.spec.md`.
