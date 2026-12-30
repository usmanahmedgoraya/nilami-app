# Backend Agent Rules (Nilami — NestJS 12 ESM + Prisma 7)

## Spec-Driven Architecture Workflow

This backend strictly follows **Spec-Driven Development (SDD)**:

1. **Read/Write Spec First**: Every feature lives in `specs/features/<feature>.spec.md` (created from `specs/templates/feature.spec.template.md` and governed by `specs/architecture.spec.md`). Do not add or change endpoints, Prisma models, or domain rules without updating the spec first.
2. **Vertical Feature Modules (`src/modules/<feature>/`)**:
   - `<feature>.controller.ts` — HTTP routing, `@HttpCode()`, `@nestjs/swagger` decorators, delegates to one service method.
   - `<feature>.service.ts` — HTTP-agnostic business logic & domain rules; throws Nest `HttpException`s.
   - `<feature>.repository.ts` — All `PrismaService` queries; maps `P2002` -> `409 Conflict`, `P2025` -> `404 Not Found`.
   - `dto/` — `Create*Dto`, `Update*Dto`, `*QueryDto`, `*ResponseDto` with `class-validator` + `@ApiProperty`.
   - `mappers/` — Explicit Prisma-to-ResponseDto mapping (never return raw DB records).
   - No barrel `index.ts` files and no catch-all `SharedModule`.

## NestJS 12 & ESM Essentials

- Documentation index: https://docs.nestjs.com/llms.txt (each chapter available as `.md`).
- Activate workspace skills before implementing: `spec-driven-backend`, `prisma-7-postgres`, `nestjs`, `nestjs-feature`, `nestjs-data`, `nestjs-auth`, `nestjs-testing`, `nestjs-production`.
- **ESM**: Relative imports MUST end in `.js`. Use `import.meta.dirname` instead of `__dirname`.
- **DI Metadata**: Never `import type` a class injected via constructor; always `import type` plain interfaces used in decorated signatures (TS1272).
- **Shared Bootstrap**: Global prefix, CORS, Helmet, and Swagger live in `src/app.setup.ts` (`configureApp`), while `APP_PIPE`, `APP_FILTER`, `APP_INTERCEPTOR`, and `APP_GUARD` are registered in `src/app.module.ts` so `Test.createTestingModule({ imports: [AppModule] })` and `src/main.ts` behave identically.
- **Testing**: Vitest (`pnpm test`, `pnpm run test:e2e`) using `vi.fn()`, not `jest.fn()`.

## Observability: NestJS Observe

- `ObserveModule` is wired in `src/app.module.ts` (`enabled: process.env.NODE_ENV === 'production'`).
- To link telemetry keys (`OBSERVE_APP_KEY`, `OBSERVE_APP_SECRET`), run `npx @nestjs/observe link` inside `backend/`. Never invent or hardcode keys.
