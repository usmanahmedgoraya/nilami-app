---
stage: 13
name: "Production launch"
checkpoint: CP-13
depends_on: [12]
unlocks: none
tasks: [T-13.1, T-13.2, T-13.3, T-13.4, T-13.5, T-13.6]
use_cases: []
edge_cases_approved: []
edge_cases_proposed: []
spec_sections: [8.1, 8.2, 8.3, 8.5, 8.10, 1.4, 1.7, 9.4, 9.5, 12.4, 12.6, 12.7, 11.2, 11.4, 12.5]
allowed_paths: [**]
skills: [nilami-security-review, nilami-money-ledger]
effort: "depends on OQ-01, OQ-02"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 13 — Production launch

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-12-hardening-release.md`](stage-12-hardening-release.md) · Next: none.
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

Real users and real money on a provider that works in Pakistan, with legal cover, monitoring and a rollback plan.

**Why this stage exists:** Real users and real money need a payment provider that works in Pakistan, legal cover, monitoring and a way back if something breaks.

**Entry condition:** CP-12 passed; OQ-01 and OQ-02 answered.  
**Exit condition:** Go-live checklist signed.  
**Effort:** depends on OQ-01, OQ-02

## 2. Scope

**In scope**

- Live payment provider
- Terms, privacy and refund policy
- Production infrastructure and monitoring
- Closed beta
- Play Store (and App Store) release
- Go-live and first week

**Out of scope** (do not start it here)

- New features

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. Go-live only with OQ-01 and OQ-02 answered and the checklist signed.
2. A rollback plan exists for every deploy.
3. First real event is reconciled to the paisa before the second is published.

## 4. Design references

- Store listing assets use the design system; no new colours.

## 5. Deliverables

- [ ] Signed go-live checklist
- [ ] Beta reconciliation report
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-13-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-13`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-13.1** Live payment provider | — | — | 8.1, 8.2, 8.3, 8.5, 8.10 |
| 2 | **T-13.2** Terms, privacy and refund policy | — | — | 1.4, 1.7, 9.4, 9.5 |
| 3 | **T-13.3** Production infrastructure | — | — | 12.4, 12.6, 12.7 |
| 4 | **T-13.4** Closed beta | — | — | 11.2, 11.4 |
| 5 | **T-13.5** App store release | — | — | 12.5 |
| 6 | **T-13.6** Go-live and first week | — | — | 12.7 |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-13.1 — Live payment provider

After OQ-01 and OQ-02 are answered: implement the chosen provider behind PaymentProvider (holds or a wallet-based deposit model), run every payment, webhook and ledger suite against it, and reconcile a full test event. Done: the payment suites pass on both providers; reconciliation shows zero mismatches.

**Review items:** OQ-01 (Open), OQ-02 (Open), BR-01 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-13.2 — Terms, privacy and refund policy

Write user-facing terms, privacy policy, refund and dispute policy and seller agreement from the business rules, reviewed by a lawyer (BR-09). Show them at registration, KYC and deposit. Done: documents published and versioned; acceptance stored per user.

**Review items:** BR-09 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-13.3 — Production infrastructure

Paid instances (no spin-down), managed MySQL with point-in-time recovery, Redis with TLS, secrets in the host's secret store with a rotation runbook, alert routing to a phone, status page. Done: restore drill and secret rotation done on production-like data.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-13.4 — Closed beta

One city, one category, invited sellers (BR-03). Track the funnel (BR-04), queue ages (BR-05) and net revenue after fees (BR-02). Done: three beta events completed with every order reconciled; issues logged as T-x.y-fix tasks.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-13.5 — App store release

EAS production builds, store listings, data-safety and privacy forms, review notes with a demo account. Done: Android app approved on the Play Store (iOS if in scope).

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-13.6 — Go-live and first week

Go-live checklist, rollback plan to the last checkpoint tag, daily reconciliation review and incident drills during the first week. Done: checklist signed; one week with no unreconciled money.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

None (setup stage).

## 8. Checkpoint CP-13

**Agent runs:** Payment suites on the live provider; reconciliation of a real beta event; restore drill on production.

**Human demo:** A real beta event from listing to payout with real money, reconciled.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to done.

## 9. Risks

- Provider onboarding delays — start in Stage 0.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 13 — Production launch.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-13-production-launch.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 13, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 13` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-13.1 — Live payment provider
   2. T-13.2 — Terms, privacy and refund policy
   3. T-13.3 — Production infrastructure
   4. T-13.4 — Closed beta
   5. T-13.5 — App store release
   6. T-13.6 — Go-live and first week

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
Continue Nilami Stage 13. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 13 checkpoint (CP-13). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 13` and confirm every task is done or deferred.
2. Run: Payment suites on the live provider; reconciliation of a real beta event; restore drill on production.
3. Check that every Approved edge case of this stage (none) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-13-production-launch.md`; list anything missing.
5. Write `docs/progress/stage-13-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: A real beta event from listing to payout with real money, reconciled.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 13: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
