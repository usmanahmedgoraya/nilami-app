# Feature Specification: `<Feature Name>`

- **Module Path**: `src/modules/<feature>/`
- **Status**: `Draft` | `Approved` | `Implemented`
- **Owner**: Backend
- **Last Updated**: `YYYY-MM-DD`

---

## 1. Domain Overview

### Purpose
Describe what business capability this feature provides in Nilami.

### In Scope
- Bullet 1
- Bullet 2

### Out of Scope
- Bullet 1

---

## 2. Data Model (`prisma/schema.prisma`)

```prisma
// Paste exact Prisma models, enums, indexes, and relations required by this feature
```

### Indexes & Constraints
- Unique constraints (mapped to `409 Conflict`):
- Foreign keys & `onDelete` behavior:

---

## 3. API Endpoints Contract

Base prefix: `/api/v1`

### 3.1 `<METHOD> /<resource>`
- **Summary**: Short description for Swagger `@ApiOperation`
- **Auth / Permissions**: `Public` | `Authenticated` | `Role / Policy`
- **Rate Limit**: Default (`100/60s`) | Custom (`@Throttle(...)`)
- **Success Status**: `200` | `201` | `204`

#### Path / Query Parameters
| Name | Type | Required | Validation | Description |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | Yes | `ParseUUIDPipe` | Resource identifier |

#### Request Body (`Create<Feature>Dto`)
| Field | Type | Required | Nullable | Validation Rules |
| :--- | :--- | :--- | :--- | :--- |
| `example` | `string` | Yes | No | `@IsString()`, `@MinLength(3)`, `@MaxLength(120)` |

#### Response Body (`<Feature>ResponseDto`)
```json
{
  "id": "uuid",
  "createdAt": "2026-12-17T08:50:00.000Z"
}
```

#### Error Responses
| Status | Condition | Message / Rule |
| :--- | :--- | :--- |
| `400` | Invalid DTO payload | Validation error details |
| `401` | Missing/invalid bearer token | Unauthorized |
| `403` | Caller does not own resource | Forbidden |
| `404` | Resource not found | `<Feature> not found` |
| `409` | Duplicate / invalid state | `<Specific conflict message>` |

---

## 4. Business Rules & Invariants

1. **Rule 1**: ...
2. **Rule 2**: ...
3. **Concurrency / Transactions**: ...

---

## 5. Acceptance Criteria & Verification Checklist

- [ ] Prisma schema updated & client generated (`pnpm run prisma:generate`)
- [ ] DTOs & Mappers match Request/Response contracts 1:1 (no raw Prisma entity leaks)
- [ ] Swagger decorators (`@ApiTags`, `@ApiOperation`, `@ApiResponse`) documented
- [ ] Unit tests (`<feature>.service.spec.ts`) cover all business rules & error branches
- [ ] E2E tests (`test/<feature>.e2e-spec.ts`) verify status codes, validation `400`, and happy paths
- [ ] `pnpm run build` and `pnpm run lint` pass with 0 warnings/errors
