---
stage: 12
name: "Hardening and release"
checkpoint: CP-12
depends_on: [11]
unlocks: 13
tasks: [T-11.1, T-11.2, T-11.3, T-11.4, T-11.5, T-11.6, T-11.7]
use_cases: []
edge_cases_approved: []
edge_cases_proposed: [EC-65]
spec_sections: [9, 7.8, 2, 12.5, 12.6, 12.7]
allowed_paths: [**]
skills: [nilami-security-review, nilami-testing]
effort: "1 week"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 12 — Hardening and release

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-11-mobile-app.md`](stage-11-mobile-app.md) · Next: [`stage-13-production-launch.md`](stage-13-production-launch.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

A secure, load-tested, documented system running on staging and ready for the supervisor demo.

**Why this stage exists:** Before anyone relies on it, the system must survive attacks, load and outages, and the team must be able to run it.

**Entry condition:** CP-11 passed.  
**Exit condition:** FYP release: secure, load-tested, documented, preview APK.  
**Effort:** 1 week

## 2. Scope

**In scope**

- Security review (OWASP ASVS L2 items in the spec)
- Load and resilience tests (k6, outage simulation)
- End-to-end scenario
- Staging deploy, runbooks, demo data, preview APK, FYP documentation

**Out of scope** (do not start it here)

- Real money (Stage 13)

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. No secrets in the repo; all keys from the secret store.
2. Restore from backup is tested, not assumed.
3. Every runbook has been executed once on staging.

## 4. Design references

- Visual QA pass: every screen against the canvases in light and dark, English and Urdu.

## 5. Deliverables

- [ ] Security report with fixes
- [ ] Load test report
- [ ] Runbooks
- [ ] Preview APK
- [ ] FYP docs
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-12-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-12`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-11.1** Security review | — | — | 9 |
| 2 | **T-11.2** Load and resilience | — | EC-65* | 7.8 |
| 3 | **T-11.3** End-to-end scenario | — | — | 2 |
| 4 | **T-11.4** Production deploy | — | — | 12.5, 12.6 |
| 5 | **T-11.5** Runbooks | — | — | 12.7 |
| 6 | **T-11.6** Demo data and APK | — | — | — |
| 7 | **T-11.7** FYP documentation | — | — | — |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-11.1 — Security review

Read: 9. Walk the OWASP API Top 10 against every route; run `pnpm audit`; fix findings. Done: written report in `docs/security-review.md`.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-11.2 — Load and resilience

Read: 7.8, 12.7. k6 on staging; kill the worker mid-auction and confirm the sweeper recovers. Done: results recorded.

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-65 API and worker clocks drift apart | Proposed | `/readyz` compares the host clock with MySQL `NOW(3)` and fails when the difference exceeds 1 s; an alert fires. | Fake 2 s skew → readyz 503 |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-11.3 — End-to-end scenario

Read: 2. Scripted demo covering Section 2 E–F with three buyers and one seller on staging, including a default and a dispute. Done: video recording and checklist.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-11.4 — Production deploy

Read: 12.5, 12.6. Hosting, secrets, domains, backups, alerts. Done: `/readyz` green; restore test done.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-11.5 — Runbooks

Read: 12.7. Write the runbooks listed there. Done: each runbook tried once on staging.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-11.6 — Demo data and APK

Seed realistic events; build the preview APK. Done: supervisors can install and use it.

**Review items:** BR-03 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.7 T-11.7 — FYP documentation

Export this spec; add diagrams, test results and screenshots to the university report. Done: report submitted.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

None (setup stage).

## 8. Checkpoint CP-12

**Agent runs:** Full gate + all checkpoint suites on staging; restore test.

**Human demo:** Supervisor demo script (T-11.3).

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 13.

## 9. Risks

- Late findings — fix in this stage, never defer security issues.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 12 — Hardening and release.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-12-hardening-release.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 12, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 12` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-11.1 — Security review
   2. T-11.2 — Load and resilience
   3. T-11.3 — End-to-end scenario
   4. T-11.4 — Production deploy
   5. T-11.5 — Runbooks
   6. T-11.6 — Demo data and APK
   7. T-11.7 — FYP documentation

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
Continue Nilami Stage 12. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 12 checkpoint (CP-12). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 12` and confirm every task is done or deferred.
2. Run: Full gate + all checkpoint suites on staging; restore test.
3. Check that every Approved edge case of this stage (none) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-12-hardening-release.md`; list anything missing.
5. Write `docs/progress/stage-12-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Supervisor demo script (T-11.3).
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 12: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
