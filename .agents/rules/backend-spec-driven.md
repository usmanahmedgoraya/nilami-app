---
description: Strict Spec-Driven Architecture, folder layout, ESM/DI, validation, and database rules for the Nilami NestJS backend.
---

# Nilami Backend — Spec-Driven Architecture & Coding Rules

## 1. Spec-Driven Development Gate

- Every feature module under `backend/src/modules/<feature>/` MUST have a corresponding specification in `backend/specs/features/<feature>.spec.md`.
- Before implementing or modifying routes, DTOs, Prisma models, or business rules:
  1. Create or update `backend/specs/features/<feature>.spec.md`.
  2. Define data models, endpoint paths, HTTP status codes, request/response DTO contracts, error codes, and acceptance criteria.
  3. Keep implementation, Swagger annotations, and tests strictly synchronized with the spec.

## 2. Canonical Backend Folder Structure

```text
backend/
├── specs/
│   ├── architecture.spec.md               # Global API, error, pagination & security contracts
│   ├── templates/feature.spec.template.md # Template for every new feature spec
│   └── features/<feature>.spec.md         # Source-of-truth specs per feature
├── prisma/
│   ├── schema.prisma                      # PostgreSQL models & enums (ESM client -> src/generated/prisma)
│   └── migrations/                        # Versioned SQL migrations
├── src/
│   ├── main.ts                            # Process bootstrap + HTTP listener
│   ├── app.setup.ts                       # Shared configureApp() & setupSwagger() for prod + E2E tests
│   ├── app.module.ts                      # Root composition module ONLY (no feature controllers/services)
│   ├── config/                            # Typed registerAs() config namespaces + env.validation.ts
│   ├── common/                            # Cross-cutting HTTP building blocks (dto, filters, guards, interceptors, pipes, decorators)
│   ├── database/                          # PrismaModule & PrismaService singleton
│   └── modules/
│       └── <feature>/                     # Vertical slice per business capability
│           ├── dto/                       # Create*Dto, Update*Dto, *QueryDto, *ResponseDto
│           ├── mappers/                   # Pure DB-record -> ResponseDto mappers
│           ├── <feature>.repository.ts    # Encapsulated Prisma queries
│           ├── <feature>.service.ts       # Pure domain rules (no HTTP Request/Response)
│           ├── <feature>.controller.ts    # HTTP routing + Swagger decorators only
│           ├── <feature>.module.ts        # Module boundary (minimal exports)
│           └── <feature>.service.spec.ts  # Vitest unit tests
└── test/
    ├── helpers/create-test-app.ts         # Shared E2E app initializer using configureApp()
    └── <feature>.e2e-spec.ts              # Supertest contract tests per feature spec
```

## 3. Non-Negotiable Coding & NestJS 12 ESM Rules

- **ESM Relative Imports**: Every relative import MUST end in `.js` (e.g., `import { HealthService } from './health.service.js'`). Never use `__dirname` (use `import.meta.dirname`).
- **Dependency Injection vs Type Imports**:
  - **NEVER** use `import type` for an injected class/provider (erases runtime decorator metadata and breaks Nest DI).
  - **ALWAYS** use `import type` for plain TypeScript interfaces/types referenced in decorated method signatures (`isolatedModules` + `emitDecoratorMetadata`, TS1272).
- **No Barrel Files (`index.ts`)**: Import directly from concrete files to prevent circular dependency bugs.
- **No Catch-All `SharedModule`**: Keep cross-cutting utilities stateless or in small, single-purpose infrastructure modules.
- **Strict Layer Responsibilities**:
  - **Controllers**: Parse params/body, set status codes (`@HttpCode(HttpStatus.OK)` on non-creating `@Post()`), declare Swagger metadata, and call **one** service method. Zero business logic, zero Prisma imports.
  - **Services**: Enforce domain invariants, coordinate transactions/events, and throw Nest `HttpException` subclasses (`NotFoundException`, `ConflictException`, `ForbiddenException`, `BadRequestException`). Zero Express/HTTP coupling.
  - **Repositories**: Own all `PrismaService` calls. Always scope reads/writes by owner/actor in `where`, use cursor pagination for lists, and translate Prisma constraint codes (`P2002` -> `409`, `P2025` -> `404`).
  - **Response Mapping**: Never return raw Prisma models directly from controllers or services. Map to explicit `*ResponseDto` classes/objects so internal columns and secrets never leak.
- **Validation Pitfalls**:
  - In `class-validator`, `@IsOptional()` allows `null`. When a field may be omitted (`undefined`) but must NOT be `null`, use `@ValidateIf((_, value) => value !== undefined)`.
  - Nested DTOs require both `@ValidateNested()` and `@Type(() => ChildDto)`.
- **Configuration**: Read configuration via injected `ConfigService` or typed `registerAs` tokens — never scatter raw `process.env` reads across feature services.
- **Logging**: Use `private readonly logger = new Logger(ClassName.name)` — never `console.log`.
- **Testing**: Use Vitest (`vi.fn()`, `vi.spyOn()`), never Jest globals. E2E tests MUST initialize the app with `configureApp(app)` from `src/app.setup.ts` so pipes, filters, and prefixes match production identically.
