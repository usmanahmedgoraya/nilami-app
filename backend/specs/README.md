# Nilami Backend — Specifications (`specs/`)

This directory is the **Single Source of Truth** for Nilami's backend architecture, data models, API contracts, and domain rules.

## Directory Layout

- [architecture.spec.md](./architecture.spec.md) — System-wide conventions (routing prefix, standard error contract, cursor pagination, security, money/time rules, module boundaries).
- [templates/feature.spec.template.md](./templates/feature.spec.template.md) — Mandatory blueprint for specifying any new feature module.
- `features/<feature>.spec.md` — Living feature specifications (1:1 with `src/modules/<feature>/`):
  - [features/health.spec.md](./features/health.spec.md) — Liveness & Readiness health check specification.

## Spec-Driven Lifecycle

1. **Draft Spec**: Create `specs/features/<feature>.spec.md` from the template.
2. **Schema**: Apply data model changes to `prisma/schema.prisma` and run `pnpm run prisma:generate` (and `prisma:migrate` when DB is active).
3. **Implement**: Build `src/modules/<feature>/` (DTOs -> Mapper -> Repository -> Service -> Controller -> Module) + OpenAPI decorators matching the spec 1:1.
4. **Verify**: Run unit tests (`src/modules/<feature>/*.spec.ts`) and E2E contract tests (`test/<feature>.e2e-spec.ts`), then check off acceptance criteria in the spec.
