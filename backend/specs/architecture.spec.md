# Nilami Backend — System Architecture Specification

- **Status**: Active
- **Runtime**: Node.js (ESM `"type": "module"`), TypeScript 6 (`strict: true`)
- **Framework**: NestJS 12, Prisma 7 (`@prisma/adapter-pg` + PostgreSQL)

---

## 1. Base Routing & Documentation

- **API Global Prefix**: `/api/v1`
- **OpenAPI / Swagger UI**: `/api/docs` (JSON spec at `/api/docs-json`, controlled via `SWAGGER_ENABLED`)
- **Transport Security**: `helmet` HTTP headers + configurable `CORS_ORIGIN`

---

## 2. Standard Error Contract

All unhandled exceptions and Nest `HttpException`s are formatted by `AllExceptionsFilter` (`APP_FILTER`) into a deterministic JSON envelope (`ApiErrorResponseDto`):

```json
{
  "success": false,
  "statusCode": 400,
  "error": "Bad Request",
  "message": ["title must be longer than or equal to 3 characters"],
  "path": "/api/v1/auctions",
  "timestamp": "2026-12-17T08:50:00.000Z"
}
```

### Canonical HTTP Status Codes

| Code | Meaning | When to Use |
| :--- | :--- | :--- |
| `200` | OK | Successful `GET`, `PATCH`, `PUT`, or action `POST` (`@HttpCode(200)`) |
| `201` | Created | Resource created via `POST` |
| `204` | No Content | Resource deleted via `DELETE` (`@HttpCode(204)`) |
| `400` | Bad Request | DTO validation failure or malformed parameter |
| `401` | Unauthorized | Missing, expired, or invalid authentication credential |
| `403` | Forbidden | Authenticated user lacks permission/ownership |
| `404` | Not Found | Resource does not exist (or does not belong to scoped owner) |
| `409` | Conflict | Unique constraint violation (`P2002`) or invalid state transition (e.g. bid lower than current highest bid) |
| `429` | Too Many Requests | Rate limit exceeded (`Retry-After` header included) |
| `503` | Service Unavailable | Readiness probe failed (database/dependency unreachable) |

---

## 3. Standard Cursor Pagination Contract

List endpoints MUST use cursor-based pagination (`CursorPaginationQueryDto`) instead of `OFFSET`:

### Query Parameters
- `limit` (optional integer, default `20`, min `1`, max `100`)
- `cursor` (optional string — opaque ID of the last item from the previous page)

### Paginated Response Shape
```json
{
  "items": [],
  "meta": {
    "limit": 20,
    "nextCursor": "0193d4a0-...",
    "hasMore": true
  }
}
```

---

## 4. Data & Domain Invariants

1. **Identifiers**: Prefer UUIDv7 or UUIDv4 (`@id @default(uuid())`) for public entity IDs so record counts and sequence rates cannot be enumerated by competitors/bidders.
2. **Monetary Values**: Store all currency amounts (starting price, bid amount, bid increment, wallet balance) as **integer minor units** (`BigInt` / `Int`, e.g. paisa/cents) or `Decimal(12, 2)` — NEVER `Float`.
3. **Timestamps**: All database timestamps MUST use UTC (`@db.Timestamptz(3)`). Auction end-time comparisons MUST evaluate against server/database UTC time, never client-supplied timestamps.
4. **Concurrency**: High-contention writes (such as placing a bid on a live auction) MUST execute inside a short Prisma `$transaction` with atomic conditional updates or row locking, never a non-transactional read-then-write.

---

## 5. Module Boundary Rules

- Every business capability resides in `src/modules/<feature>/` as an encapsulated NestJS module.
- Controllers handle HTTP transport ONLY; Services handle domain logic ONLY; Repositories handle Prisma queries ONLY.
- Cross-module communication uses exported Services (for synchronous domain commands) or domain events/queues (for decoupled side effects), avoiding circular module imports.
