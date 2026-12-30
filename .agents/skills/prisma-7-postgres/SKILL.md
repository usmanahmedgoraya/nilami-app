---
name: prisma-7-postgres
description: >-
  Prisma 7 + PostgreSQL (@prisma/adapter-pg) patterns for the Nilami NestJS 12 ESM backend.
  Use whenever editing prisma/schema.prisma, running migrations, writing repositories,
  handling transactions, cursor pagination, or mapping Prisma errors in backend/.
---

# Prisma 7 + PostgreSQL in Nilami Backend

Nilami uses **Prisma 7** (`prisma-client` TypeScript generator with `moduleFormat = "esm"`) and `@prisma/adapter-pg` inside an ESM (`"module": "nodenext"`) NestJS 12 application.

## Key Files

- Schema: `backend/prisma/schema.prisma` (`output = "../src/generated/prisma"`, `moduleFormat = "esm"`)
- CLI config: `backend/prisma7.config.ts` (reads `DATABASE_URL` via Node's `process.loadEnvFile`)
- Runtime singleton: `backend/src/database/prisma.service.ts` (injected via `PrismaModule`)
- Generated client import path (always include `.js` in ESM):
  ```typescript
  import { Prisma } from '../../generated/prisma/client.js';
  import type { User } from '../../generated/prisma/client.js';
  ```

## Mandatory Repository Rules

1. **Encapsulate all queries in `<feature>.repository.ts`**:
   - Inject `PrismaService` into repositories only — never into controllers, and avoid raw Prisma calls scattered across services.
2. **Owner-scoped writes & reads**:
   - Always include ownership/state conditions in the `where` clause (`where: { id, sellerId }`), never fetch-then-check outside a transaction.
3. **Map constraint errors instead of pre-checking**:
   - Do not run `findUnique` before `create` to check uniqueness (race condition under concurrent requests). Catch `Prisma.PrismaClientKnownRequestError`:
     - `P2002` (unique violation) -> throw `ConflictException` (`409`)
     - `P2025` (record not found on update/delete) -> throw `NotFoundException` (`404`)
     - `P2003` (foreign key violation) -> throw `BadRequestException` (`400`)
4. **Cursor Pagination over OFFSET**:
   - Use cursor pagination (`take: limit + 1`, `cursor: after ? { id: after } : undefined`, `skip: after ? 1 : 0`, `orderBy: { id: 'desc' }`) with `CursorPaginationQueryDto`.
5. **Money, Decimals, and Timestamps**:
   - Store monetary amounts (bids, reserve prices, deposits) as **integer minor units** (`BigInt` or `Int` in paisa/cents) or `Decimal` (`@db.Decimal(12, 2)`), never `Float`.
   - Store all timestamps in UTC (`@db.Timestamptz(3)`, `@default(now())`, `@updatedAt`).
6. **Short Transactions**:
   - Use `this.prisma.$transaction(async (tx) => { ... })` for multi-step atomic writes (e.g., placing a bid + updating highest bid). Never perform external HTTP calls, email sending, or long I/O inside `$transaction`.
