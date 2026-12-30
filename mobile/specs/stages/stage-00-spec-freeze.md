---
stage: 0
name: "Spec freeze and agent setup"
checkpoint: CP-0
depends_on: []
unlocks: 1
tasks: [S0-1, S0-2, S0-3, S0-4, S0-5, S0-6, S0-7]
use_cases: []
edge_cases_approved: []
edge_cases_proposed: []
spec_sections: [0, 4.1, 5.8, 5.9, 14, 13.3, 11, 13.1]
allowed_paths: [docs/design/**]
skills: [nilami-stage-runner, nilami-edge-case-proposal, nilami-spec-change]
effort: "2–4 days"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 0 — Spec freeze and agent setup

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: none · Next: [`stage-01-foundation.md`](stage-01-foundation.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

Every rule an agent will need is decided, written down and versioned; every AI tool gets the same brief; no application code yet.

**Why this stage exists:** Agents follow whatever is written. Anything undecided now becomes a different guess in every tool later, so this stage turns open questions into decisions before a line of app code exists.

**Entry condition:** This kit copied into a new Git repository.  
**Exit condition:** Findings decided, Stage 1–4 edge cases and questions decided, spec v1.1 tagged `spec-v1.1`, `unlockedStage` set to 1.  
**Effort:** 2–4 days

## 2. Scope

**In scope**

- Repository created from this kit; Git hooks and CI spec-guard active
- Every review finding (F-01…F-31) marked Approved, Merged or Rejected
- Edge cases EC-21…EC-67 decided for Stages 1–4 at least
- Open questions OQ-01…OQ-20 answered or explicitly deferred with an owner
- Scope cut list recorded in `docs/progress/status.json` → `deferred`
- Design handoff: tokens, colour scheme, canvases and prototype linked from `docs/design/`
- Cross-agent dry run: Claude Code, Gemini CLI and Copilot produce the same brief hash

**Out of scope** (do not start it here)

- Any file under `apps/` or `packages/`
- Choosing libraries the spec already fixes (Section 3)

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`docs/design/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. Only a human edits `docs/NILAMI_SPEC.md`, `docs/stages/**`, `docs/roadmap/**` and `status.json` (protected paths, spec 15).
2. A finding is either merged into the spec (new spec version) or rejected with a reason; nothing stays 'Proposed' for Stage 1–4 items.
3. OQ-01 (payment provider for Pakistan) and OQ-02 (legal entity) may stay open, but Stage 13 cannot unlock until they are answered.

## 4. Design references

- `docs/design/COLOR_SCHEME.md` (this kit) — the only colour source
- `docs/design/design-system.md` + `tokens.json`
- Nilami mobile app canvas, Nilami admin panel canvas, Nilami Design System (links in `docs/design/README.md`)
- `docs/design/prototype/Nilami-prototype.html` — clickable reference for every flow
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] `spec-v1.1` Git tag
- [ ] Updated addendum files with statuses
- [ ] `docs/progress/stage-00-report.md`
- [ ] `unlockedStage: 1`
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-00-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-0`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **S0-1** Repository bootstrap | — | — | 0, 4.1 |
| 2 | **S0-2** Decide spec review findings | — | — | 5.8, 5.9 |
| 3 | **S0-3** Decide extended edge cases | — | — | 14 |
| 4 | **S0-4** Answer open questions | — | — | 0 |
| 5 | **S0-5** Confirm scope and cut list | — | — | 13.3 |
| 6 | **S0-6** Design handoff plan | — | — | 11 |
| 7 | **S0-7** Cross-agent dry run | — | — | 0, 13.1 |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 S0-1 — Repository bootstrap

Create the Git repository from this kit. Run `git config core.hooksPath .githooks`, `node scripts/spec/split.mjs --check` and `node scripts/agents/sync.mjs --check`. Push to GitHub and enable branch protection on main (CI required). Done: a fresh clone passes both checks; the pre-commit hook blocks a code commit without an active task.

**Done when:** the decision or file it asks for is committed and the stage report records it.

### 6.2 S0-2 — Decide spec review findings

A human reads docs/spec-addendum/A1-spec-review-findings.md and sets each F-xx to Approved or Rejected with a line in the decision log. Approved fixes are merged into docs/NILAMI_SPEC.md (follow the nilami-spec-change skill), the version note at the top becomes v1.1, then `node scripts/spec/split.mjs`. Done: no F-xx is Proposed; state machines in 5.8 include every approved transition.

**Done when:** the decision or file it asks for is committed and the stage report records it.

### 6.3 S0-3 — Decide extended edge cases

A human sets every EC-21 to EC-67 in A2 to Approved or Rejected. Approved rows stay in A2 (the scripts treat them exactly like Section 14.3) or are moved into 14.3. Done: no EC is Proposed for Stages 1-4; later ones may stay Proposed until the stage before theirs.

**Done when:** the decision or file it asks for is committed and the stage report records it.

### 6.4 S0-4 — Answer open questions

Answer the OQ-xx in A4. An unanswered question blocks only the tasks it lists, so answer those tagged to Stages 1-4 now and the rest before their stage. Done: every OQ tagged to Stages 1-4 is Answered and its answer merged into the spec or an Approved EC.

**Done when:** the decision or file it asks for is committed and the stage report records it.

### 6.5 S0-5 — Confirm scope and cut list

Decide full scope versus the MVP cut in 13.3, write docs/adr/0002-scope.md, and mark cut tasks in docs/progress/status.json under `deferred`. The gate refuses deferred tasks. Done: ADR merged.

**Review items:** BR-12 (Open)

**Done when:** the decision or file it asks for is committed and the stage report records it.

### 6.6 S0-6 — Design handoff plan

Agree where Claude Design output goes (docs/design/: tokens.json, screen PNGs or links, component notes) and which stage needs it (Stage 10 admin, Stage 11 mobile). Answer OQ-20. Done: docs/design/README.md says what exists and what UI tasks must follow.

**Review items:** OQ-20 (Open)

**Done when:** the decision or file it asks for is committed and the stage report records it.

### 6.7 S0-7 — Cross-agent dry run

Run `node scripts/spec/task.mjs T-0.1` and open the repository in each tool the team uses (Claude Code, Gemini CLI, GitHub Copilot, Cursor). Ask each: 'What is the first thing you must do before writing code?' Every tool must answer with the spec gate (brief + active task). Done: the brief hash printed by each tool's run is identical; findings recorded in docs/progress/stage-00.md.

**Done when:** the decision or file it asks for is committed and the stage report records it.

## 7. Use cases covered

None (setup stage).

## 8. Checkpoint CP-0

**Agent runs:** `node scripts/spec/split.mjs --check`, `node scripts/agents/sync.mjs --check`, `node scripts/spec/check-trace.mjs`

**Human demo:** Run `node scripts/spec/task.mjs T-0.1` in two different tools (e.g. Claude Code and Gemini CLI) and compare the printed brief hash; try to edit `apps/api/x.ts` without an active task and see the gate block it.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- The three Stage 0 checks pass.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 1.

## 9. Risks

- Skipping decisions to 'save time' — every later stage then stalls on the same question.
- Two tools reading different spec versions — the brief hash check catches this.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 0 — Spec freeze and agent setup.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-00-spec-freeze.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 0, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 0` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. S0-1 — Repository bootstrap
   2. S0-2 — Decide spec review findings
   3. S0-3 — Decide extended edge cases
   4. S0-4 — Answer open questions
   5. S0-5 — Confirm scope and cut list
   6. S0-6 — Design handoff plan
   7. S0-7 — Cross-agent dry run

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
Continue Nilami Stage 0. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 0 checkpoint (CP-0). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 0` and confirm every task is done or deferred.
2. Run: `node scripts/spec/split.mjs --check`, `node scripts/agents/sync.mjs --check`, `node scripts/spec/check-trace.mjs`
3. Check that every Approved edge case of this stage (none) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-00-spec-freeze.md`; list anything missing.
5. Write `docs/progress/stage-00-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Run `node scripts/spec/task.mjs T-0.1` in two different tools (e.g. Claude Code and Gemini CLI) and compare the printed brief hash; try to edit `apps/api/x.ts` without an active task and see the gate block it.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 0: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
