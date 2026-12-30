# Feature Specification: Health & Readiness Probes

- **Module Path**: `src/modules/health/`
- **Status**: `Implemented`
- **Owner**: Backend Infrastructure
- **Last Updated**: `2026-12-17`

---

## 1. Domain Overview

### Purpose
Provide lightweight liveness and readiness HTTP probes for mobile client connectivity checks, load balancers, and container orchestrators.

### In Scope
- Process liveness probe (`GET /api/v1/health`) — never queries the database so a transient DB hiccup does not trigger unnecessary container restarts.
- Infrastructure readiness probe (`GET /api/v1/health/ready`) — verifies active PostgreSQL connectivity via `PrismaService`.

### Out of Scope
- Deep metrics/tracing export (handled via `@nestjs/observe`).

---

## 2. Data Model (`prisma/schema.prisma`)

No persistent tables required. Readiness executes `SELECT 1` via `PrismaService.isHealthy()`.

---

## 3. API Endpoints Contract

Base prefix: `/api/v1`

### 3.1 `GET /health` (Liveness Probe)
- **Summary**: Check API process liveness and runtime metadata
- **Auth**: `Public`
- **Rate Limit**: Exempt (`@SkipThrottle()`)
- **Success Status**: `200 OK`

#### Response Body (`HealthResponseDto`)
```json
{
  "status": "ok",
  "environment": "development",
  "uptime": 42,
  "timestamp": "2026-12-17T08:50:00.000Z"
}
```

### 3.2 `GET /health/ready` (Readiness Probe)
- **Summary**: Check whether the API and PostgreSQL database are ready to serve traffic
- **Auth**: `Public`
- **Rate Limit**: Exempt (`@SkipThrottle()`)
- **Success Status**: `200 OK`
- **Failure Status**: `503 Service Unavailable` when PostgreSQL is unreachable

#### Response Body (`ReadinessResponseDto` — `200 OK`)
```json
{
  "status": "ready",
  "database": "up",
  "timestamp": "2026-12-17T08:50:00.000Z"
}
```

#### Error Responses
| Status | Condition | Message |
| :--- | :--- | :--- |
| `503` | PostgreSQL query `SELECT 1` fails | `Database is not reachable` |

---

## 4. Business Rules & Invariants

1. `/health` MUST remain purely in-memory (`O(1)`) and NEVER touch PostgreSQL or external services.
2. Both `/health` and `/health/ready` MUST use `@SkipThrottle()` so frequent orchestrator/mobile health checks never trigger `429 Too Many Requests`.
3. `/health/ready` MUST throw `ServiceUnavailableException` (`503`) if `PrismaService.isHealthy()` returns `false`.

---

## 5. Acceptance Criteria & Verification Checklist

- [x] `HealthResponseDto` and `ReadinessResponseDto` defined with `@ApiProperty`
- [x] Swagger decorators (`@ApiTags('Health')`, `@ApiOperation`, `@ApiOkResponse`, `@ApiServiceUnavailableResponse`) applied
- [x] Unit tests (`health.service.spec.ts` / `health.controller.spec.ts`) cover liveness + ready (`200`) + DB down (`503`)
- [x] E2E tests (`test/health.e2e-spec.ts`) verify `/api/v1/health` and `/api/v1/health/ready`
- [x] `pnpm run build` and `pnpm run lint` pass with 0 warnings/errors
