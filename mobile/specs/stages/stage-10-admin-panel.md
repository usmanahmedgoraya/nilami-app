---
stage: 10
name: "Admin panel"
checkpoint: CP-10
depends_on: [9]
unlocks: 11
tasks: [T-9.1, T-9.2, T-9.3, T-9.4, T-9.9, T-9.5, T-9.6, T-9.7, T-9.8, T-9.10]
use_cases: [UC-61, UC-08, UC-59, UC-14, UC-43, UC-16, UC-17, UC-37, UC-62, UC-41, UC-42, UC-60, UC-44, UC-45]
edge_cases_approved: []
edge_cases_proposed: [EC-50, EC-51]
spec_sections: [4.5, 11.3, 9.1, 11.4, 12.7]
allowed_paths: [apps/admin/**, packages/api-client/**, packages/shared/src/abilities/**, docs/design/**]
skills: [nilami-admin-ui, nilami-testing]
effort: "2 weeks (parallel with 11)"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 10 — Admin panel

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-09-trust-notifications.md`](stage-09-trust-notifications.md) · Next: [`stage-11-mobile-app.md`](stage-11-mobile-app.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

Every admin page in 11.4 and every admin row in 11.5.

**Why this stage exists:** Admins run verification, events, money and trust. Every admin action the API offers needs a safe screen.

**Entry condition:** CP-9 passed; design source for admin decided (S0-6).  
**Exit condition:** Every admin page of 11.4 and 11.5.  
**Effort:** 2 weeks (parallel with 11)

## 2. Scope

**In scope**

- Admin scaffold, login with TOTP for super admins
- UI kit and server-paginated data table
- KYC review, listing review, events, live monitor
- Orders, ledger, payouts, disputes
- Users, risk, reports, configuration
- Dashboard, audit log, system health

**Out of scope** (do not start it here)

- New API endpoints — use only what Stages 2–9 built

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`apps/admin/**` `packages/api-client/**` `packages/shared/src/abilities/**` `docs/design/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. Every destructive or money action asks for a reason; super-admin actions also need TOTP (spec 11.4).
2. Private documents open only through 5-minute signed links; each view is logged.
3. Admins see real users behind aliases and hidden maxima; nothing from admin views leaks to the app.
4. Colours only from `COLOR_SCHEME.md`; status chips use the status map.

## 4. Design references

- Nilami admin panel canvas — 30 pages, the source of truth for layout
- Prototype → Admin (dashboard, KYC, listings, events, monitor, orders, disputes, ledger, audit, rules, engine tests)
- `docs/design/COLOR_SCHEME.md`
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] Every admin page of spec 11.4 and admin row of 11.5
- [ ] Playwright admin suite
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-10-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-10`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-9.1** Scaffold and auth | UC-61 | — | 4.5, 11.3, 9.1 |
| 2 | **T-9.2** UI kit and data table | — | — | 11.3 |
| 3 | **T-9.3** KYC review | UC-08, UC-59 | — | 11.4 |
| 4 | **T-9.4** Listing review | UC-14 | — | — |
| 5 | **T-9.9** Configuration | UC-43, UC-61 | EC-50*, EC-51* | — |
| 6 | **T-9.5** Events and live monitor | UC-16, UC-17 | — | — |
| 7 | **T-9.6** Orders and money | — | — | 11.4 |
| 8 | **T-9.7** Disputes | UC-37, UC-62 | — | — |
| 9 | **T-9.8** Users, risk and reports | UC-41, UC-42, UC-60 | — | — |
| 10 | **T-9.10** Dashboard, audit, system health | UC-44, UC-45 | — | 12.7 |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-9.1 — Scaffold and auth

Read: 4.5, 11.3, 9.1. Vite + Tailwind + Router + Query, api-client, login with TOTP, role guards, layout. Done: Playwright login test.

**Use cases to satisfy:** UC-61 Manage admin users and two-factor sign-in

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-9.2 — UI kit and data table

Read: 11.3. Shared table with server pagination, filters, CSV export; `MoneyText`, `StatusPill`, confirm-with-reason dialog. Done: component tests.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-9.3 — KYC review

Read: UC-08, 11.4. Queue, claim, document viewer, decisions. Done: e2e approve and reject.

**Use cases to satisfy:** UC-08 Review KYC (admin); UC-59 Submit buyer KYC

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-9.4 — Listing review

Read: UC-14. Queue and review page. Done: e2e request changes.

**Use cases to satisfy:** UC-14 Review listing (admin)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-9.9 — Configuration

Read: UC-43. Categories with attribute-schema editor, settings, admin users. Done: validation errors shown from the shared schema.

**Use cases to satisfy:** UC-43 Manage categories and settings; UC-61 Manage admin users and two-factor sign-in

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-50 Admin saves settings that contradict each other | Proposed | Cross-field validation: `softClose.windowSec ≤ lot.minDurationMin × 60`; increment table ascending, contiguous and starting at 0; `deposit.minAmount ≤` category deposit; all durations > 0. | Each bad combination returns VALIDATION_FAILED with the field |
| EC-51 Last super admin removes their own role or loses their TOTP device | Proposed | The API refuses to remove, suspend or demote the last active super admin. A break-glass runbook (database script run by the owner, audit-logged) resets TOTP. | Removing the last super admin → 409 |

**Review items:** F-24 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-9.5 — Events and live monitor

Read: UC-16, UC-17. Event builder with stagger preview; live monitor over sockets. Done: e2e create and publish an event.

**Use cases to satisfy:** UC-16 Create auction event (admin); UC-17 Assign listings to an event (admin)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.7 T-9.6 — Orders and money

Read: 11.4. Orders, deposits, payouts (retry), refunds, ledger views. Done: payout retry e2e against a mock.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.8 T-9.7 — Disputes

Read: UC-37. Queue and decision page with evidence viewer. Done: e2e partial refund.

**Use cases to satisfy:** UC-37 Resolve a dispute (admin); UC-62 Post-completion claim

**Review items:** F-03 (Proposed), F-25 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.9 T-9.8 — Users, risk and reports

Read: UC-41, UC-42. Users, risk flags, abuse reports, suspension. Done: e2e suspend.

**Use cases to satisfy:** UC-41 Suspicious bidding monitor; UC-42 Suspend or ban a user (admin); UC-60 Report a user, listing, conversation or review

**Review items:** F-23 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.10 T-9.10 — Dashboard, audit, system health

Read: UC-44, UC-45, 12.7. KPI cards, Recharts time series, audit search, queue and webhook health. Done: numbers match API stats in a seeded test.

**Use cases to satisfy:** UC-44 Dashboard and reports; UC-45 Audit log

**Review items:** BR-02 (Open), BR-04 (Open), BR-05 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

- UC-61 — Manage admin users and two-factor sign-in
- UC-08 — Review KYC (admin)
- UC-59 — Submit buyer KYC
- UC-14 — Review listing (admin)
- UC-43 — Manage categories and settings
- UC-16 — Create auction event (admin)
- UC-17 — Assign listings to an event (admin)
- UC-37 — Resolve a dispute (admin)
- UC-62 — Post-completion claim
- UC-41 — Suspicious bidding monitor
- UC-42 — Suspend or ban a user (admin)
- UC-60 — Report a user, listing, conversation or review
- UC-44 — Dashboard and reports
- UC-45 — Audit log

## 8. Checkpoint CP-10

**Agent runs:** Playwright full admin suite.

**Human demo:** Run a whole event from the admin panel, including a bid void and an event cancel.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 11.

## 9. Risks

- Table performance on large ledgers — server pagination from day one.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 10 — Admin panel.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-10-admin-panel.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 10, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 10` and show me the task list with what is already done.
4. This stage builds UI: read `docs/design/COLOR_SCHEME.md` and `docs/design/design-system.md`, and open the design canvas and prototype listed in section 4 of the stage spec. Use tokens only; no raw hex colours.

Then do the tasks of this stage in order, one task at a time:
   1. T-9.1 — Scaffold and auth
   2. T-9.2 — UI kit and data table
   3. T-9.3 — KYC review
   4. T-9.4 — Listing review
   5. T-9.9 — Configuration
   6. T-9.5 — Events and live monitor
   7. T-9.6 — Orders and money
   8. T-9.7 — Disputes
   9. T-9.8 — Users, risk and reports
   10. T-9.10 — Dashboard, audit, system health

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
Continue Nilami Stage 10. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 10 checkpoint (CP-10). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 10` and confirm every task is done or deferred.
2. Run: Playwright full admin suite.
3. Check that every Approved edge case of this stage (none) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-10-admin-panel.md`; list anything missing.
5. Write `docs/progress/stage-10-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Run a whole event from the admin panel, including a bid void and an event cancel.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 10: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
