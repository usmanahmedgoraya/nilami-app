---
stage: 1
name: "Foundation"
checkpoint: CP-1
depends_on: [0]
unlocks: 2
tasks: [T-0.1, T-0.2, T-0.3, T-0.4, T-0.5, T-0.6, T-0.7]
use_cases: []
edge_cases_approved: []
edge_cases_proposed: [EC-65, EC-31]
spec_sections: [3.2, 4.1, 12.2, 3.3, 4.2, 6.1, 6.2, 6.10, 12.3, 12.7, 5.1, 10.1, 1.4, 1.5, 4.4, 5.8, 12.5]
allowed_paths: [**]
skills: [nilami-task-runner, nilami-api-module, nilami-db-migration, nilami-jobs-realtime, nilami-testing]
effort: "1 week"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 1 — Foundation

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-00-spec-freeze.md`](stage-00-spec-freeze.md) · Next: [`stage-02-identity-access.md`](stage-02-identity-access.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

A monorepo that installs, runs, tests and deploys an empty app.

**Why this stage exists:** Every later stage needs one command to install, run, test and deploy. Building that once, with CI, stops each feature from inventing its own setup.

**Entry condition:** CP-0 passed.  
**Exit condition:** `pnpm verify` exists and is green; golden tests for state machines and money helpers.  
**Effort:** 1 week

## 2. Scope

**In scope**

- pnpm + Turborepo monorepo: `apps/api`, `apps/worker`, `apps/admin`, `apps/mobile`, `packages/shared`, `packages/api-client`
- Docker Compose: MySQL 8, Redis 7, Mailpit, MinIO
- API skeleton with health (`/healthz`, `/readyz`), request IDs, error envelope, Zod validation
- Database layer (Prisma), migrations, seed command
- BullMQ queues + outbox + Socket.IO adapter wiring
- Shared package: money (paisa integers), time (Asia/Karachi), ids, state-machine helper
- CI: lint, typecheck, unit, integration, spec-guard

**Out of scope** (do not start it here)

- Business tables (they arrive with their stage)
- Any UI beyond an empty admin and mobile shell

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. Money is integer paisa everywhere; never floats (spec 1.6, 8).
2. All times stored UTC, shown Asia/Karachi.
3. Every external service sits behind an adapter with a console/fake implementation for dev and tests.

## 4. Design references

- Admin and mobile shells only: load fonts and colour tokens from `COLOR_SCHEME.md` so later stages never hard-code colours.

## 5. Deliverables

- [ ] `pnpm dev`, `pnpm verify`, `pnpm verify:full`
- [ ] Golden tests for money and state-machine helpers
- [ ] CI green on a clean clone
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-01-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-1`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-0.1** Monorepo scaffold | — | — | 3.2, 4.1 |
| 2 | **T-0.2** Local infrastructure | — | — | 12.2 |
| 3 | **T-0.3** API skeleton | — | EC-65* | 3.3, 4.2, 6.1, 6.2, 6.10, 12.3, 12.7 |
| 4 | **T-0.4** Database layer | — | — | 5.1 |
| 5 | **T-0.5** Jobs and events infrastructure | — | EC-31* | 3.3, 10.1 |
| 6 | **T-0.6** Shared package | — | — | 1.4, 1.5, 4.4, 5.8, 6.2 |
| 7 | **T-0.7** CI pipeline | — | — | 12.5 |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-0.1 — Monorepo scaffold

Read: 3.2, 4.1. Build: pnpm workspaces, Turborepo pipelines (`lint`, `typecheck`, `test`, `build`, `dev`), `packages/tsconfig`, `packages/eslint-config`, Prettier, Husky + lint-staged, commitlint, `.editorconfig`, `.env.example`, README. Done: `pnpm lint typecheck build` passes on empty apps.

**Review items:** F-27 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-0.2 — Local infrastructure

Read: 12.2. Build: `infra/docker-compose.yml` (MySQL 8 with `infra/mysql/init.sql` creating `nilami_app` without UPDATE/DELETE on `audit_logs`, Redis 7, MinIO + bucket bootstrap, Mailpit, stripe-cli), `pnpm infra:up/down`. Done: all services healthy; README steps work on a clean machine.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-0.3 — API skeleton

Read: 3.3, 4.2, 6.1, 6.2, 6.10, 12.3, 12.7. Build: `app.ts`, `server.ts`, `config/env.ts`, pino logger with redaction, request context, `AppError` + error middleware with the error shape, `validate()` middleware, helmet, CORS, `/healthz`, `/readyz`, graceful shutdown. Done: tests for error shape, validation errors, unknown route 404, readiness failing when MySQL is down.

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-65 API and worker clocks drift apart | Proposed | `/readyz` compares the host clock with MySQL `NOW(3)` and fails when the difference exceeds 1 s; an alert fires. | Fake 2 s skew → readyz 503 |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-0.4 — Database layer

Read: 5.1. Build: Sequelize connection (UTC, pool), Umzug migrator + CLI scripts, `withTransaction`, `withLock(model, id)`, `afterCommit`, `core/clock.ts`, ULID helper, base model conventions, `pnpm db:check`. Done: migration up/down test; `withLock` blocks a second transaction (test).

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-0.5 — Jobs and events infrastructure

Read: 3.3, 10.1. Build: Redis client, queue registry with typed payloads, `schedule(job, runAt, data, jobId)`, `worker.ts`, sweeper skeleton, typed event bus with after-commit dispatch, Bull Board for super admins. Done: delayed job fires with a fake clock; duplicate job IDs are not enqueued twice.

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-31 Redis is down | Proposed | Bids fail closed with `503 TRY_AGAIN` (no idempotency or rate limit without Redis). The worker also writes its heartbeat to a MySQL table; on recovery, a gap longer than `pause.heartbeatTimeoutSec` creates a retroactive `HEARTBEAT_LOST` incident so lots that ended in the gap are paused, not closed (UC-46 alternate). | Stop Redis for 2 min across a lot end → lot PAUSED on recovery, never ENDED |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-0.6 — Shared package

Read: 1.4, 1.5, 4.4, 5.8, 6.2. Build: enums, `transitions.ts` + `assertTransition`, `Money` helpers (`pkr()`, `formatPkr()`, bps math with BigInt), `minIncrement()`, error codes, socket event types. Done: unit tests for every transition map, increment band boundaries, rounding of commission.

**Review items:** F-04 (Proposed), F-05 (Proposed), F-06 (Proposed), F-08 (Proposed), F-12 (Proposed), F-28 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.7 T-0.7 — CI pipeline

Read: 12.5. Build: `.github/workflows/ci.yml` with MySQL and Redis services, caching, coverage upload; PR template with checklist 9.8. Done: CI green on the scaffold.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

None (setup stage).

## 8. Checkpoint CP-1

**Agent runs:** Full gate on a clean clone (`git clone` + README steps).

**Human demo:** `pnpm dev` starts everything; `/readyz` is green.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 2.

## 9. Risks

- Over-engineering the scaffold; keep to the spec's stack (Section 3).

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 1 — Foundation.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-01-foundation.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 1, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 1` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-0.1 — Monorepo scaffold
   2. T-0.2 — Local infrastructure
   3. T-0.3 — API skeleton
   4. T-0.4 — Database layer
   5. T-0.5 — Jobs and events infrastructure
   6. T-0.6 — Shared package
   7. T-0.7 — CI pipeline

For each task:
- Start it with `node scripts/spec/task.mjs <TASK_ID>` and read the whole brief, including the spec sections it prints.
- Write the tests first: one per acceptance criterion, one per Approved edge case, named by its ID (`it('EC-16 …')`).
- Implement the smallest change that makes them pass, only inside the allowed paths of this stage.
- Run `pnpm verify`. At most 3 fix attempts; if it is still red, stop and report.
- Write `docs/progress/tasks/<TASK_ID>.md` from the template, commit with the task ID in the message, run `node scripts/spec/task.mjs --done`.
- Then tell me in 3 lines what you built, what you tested and any open question, and move to the next task.

Never:
- edit protected files (`AGENTS.md`, `docs/NILAMI_SPEC.md`, `docs/stages/**`, `docs/roadmap/**`, `docs/specs/**`, `scripts/spec/**`, `status.json`);
- build behaviour from a Proposed or Open item; add it to `docs/spec-addendum/` as a question instead;
- invent a rule, error code, status or colour the spec does not define;
- start a task from another stage.

Stop and ask me when: an open question blocks the task, a test you need contradicts the spec, or `pnpm verify` stays red after 3 attempts.
```

### 10.2 Single task (use when you want one task only)

```text
Continue Nilami Stage 1. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 1 checkpoint (CP-1). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 1` and confirm every task is done or deferred.
2. Run: Full gate on a clean clone (`git clone` + README steps).
3. Check that every Approved edge case of this stage (none) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-01-foundation.md`; list anything missing.
5. Write `docs/progress/stage-01-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: `pnpm dev` starts everything; `/readyz` is green.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 1: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
