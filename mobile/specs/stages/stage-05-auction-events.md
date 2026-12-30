---
stage: 5
name: "Auction events and pre-auction"
checkpoint: CP-5
depends_on: [4]
unlocks: 6
tasks: [T-4.1, T-4.2, T-4.3, T-4.4, T-4.5, T-4.6, T-4.7, T-12.8]
use_cases: [UC-16, UC-17, UC-18, UC-19, UC-20, UC-60, UC-21, UC-54]
edge_cases_approved: [EC-07, EC-20, EC-13, EC-09]
edge_cases_proposed: [EC-53, EC-54, EC-36]
spec_sections: [5.5, 1.6, 7.1, 10.1, 6.5, 9.6, 10.2]
allowed_paths: [apps/api/**, packages/shared/**, packages/api-client/**, infra/**]
skills: [nilami-api-module, nilami-jobs-realtime, nilami-state-machine]
effort: "1 week"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 5 — Auction events and pre-auction

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-04-catalogue-listings.md`](stage-04-catalogue-listings.md) · Next: [`stage-06-money-deposits.md`](stage-06-money-deposits.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

Approved listings go into scheduled events that buyers can browse, watch, ask about and inspect.

**Why this stage exists:** Auctions run as scheduled, category-based events. Buyers need to find, watch and prepare for lots before they open.

**Entry condition:** CP-4 passed.  
**Exit condition:** Events open on time; chat filter holds; inspections work.  
**Effort:** 1 week

## 2. Scope

**In scope**

- Auction events and lots, scheduling and publishing
- Lot rule snapshot at publish (deposit, increments, soft close)
- Browse, search, watchlist, reminders
- Pre-auction questions and inspections
- Inspection no-shows

**Out of scope** (do not start it here)

- Bidding itself (Stage 7)

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`apps/api/**` `packages/shared/**` `packages/api-client/**` `infra/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. Rules are snapshotted onto the lot at publish; later setting changes never affect a published lot.
2. Lot duration 15 minutes to 24 hours.
3. Deposits open 5 days before lot start (`deposit.opensBeforeStart`).

## 4. Design references

- Prototype → Home (live now / starting soon), lot detail, watchlist
- Nilami mobile app canvas → Browse pages; Nilami admin panel canvas → Events
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] Event and lot endpoints
- [ ] Scheduler jobs to open lots
- [ ] Watchlist + reminder notifications
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-05-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-5`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-4.1** Events | UC-16 | EC-53* | 5.5 |
| 2 | **T-4.2** Lot assignment | UC-17 | EC-07, EC-20, EC-54* | 1.6 |
| 3 | **T-4.3** Lot open job | — | EC-36* | 7.1, 10.1 |
| 4 | **T-4.4** Public browse and search | UC-18 | — | 6.5 |
| 5 | **T-4.5** Watchlist and reminders | UC-19 | — | — |
| 6 | **T-4.6** Chat and contact filter | UC-20, UC-60 | EC-13 | 9.6, 10.2 |
| 7 | **T-4.7** Inspection appointments | UC-21 | EC-09 | — |
| 8 | **T-12.8** Inspection no-shows | UC-54 | — | — |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-4.1 — Events

Read: UC-16, 5.5. Build: `auction_events`, admin create/edit/publish with validation. Done: start time rule enforced.

**Use cases to satisfy:** UC-16 Create auction event (admin)

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-53 Event start time changed after publishing | Proposed | Not allowed once any deposit on the event is `HELD`. Otherwise allowed only to a time ≥ 24 h ahead; lot times are recomputed, jobs rescheduled under new job IDs, and watchers told. | Edit with a held deposit → 409; edit without → jobs moved |

**Review items:** F-10 (Proposed), OQ-16 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-4.2 — Lot assignment

Read: UC-17, 1.6. Build: `auction_lots` with snapshots (listing, deposit, increments, soft close, inspection hours), staggered end times, listing → `SCHEDULED`, schedule `lotOpen`. Done: invariant checks (KYC, payouts enabled, one active lot per listing).

**Use cases to satisfy:** UC-17 Assign listings to an event (admin)

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-07 Deposit larger than the item's price | Approved | Lot deposit = min(category deposit, 20% of the starting price), never below PKR 500, computed once in the lot snapshot. | PKR 1,500 item gets a PKR 500 deposit; PKR 40 lakh car keeps PKR 50,000 |
| EC-20 Many lots of one event end at the same moment | Approved | Lot end times are staggered by at least `auction.minStaggerSec` (30 s); the close worker runs 10 jobs in parallel with per-lot locks; a user who wins several lots in one minute gets one combined notification. | Event with 50 lots closes all within 2 minutes; one combined push |
| EC-54 Lots added after the event is published | Proposed | Allowed until 24 h before the event starts (OQ-16 may change this); later additions are refused. | Add at start − 23 h → 409 |

**Review items:** F-10 (Proposed), OQ-16 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-4.3 — Lot open job

Read: 7.1, 10.1. Build: `lotOpen` processor, event status roll-up (`LIVE` when the first lot opens, `ENDED` when the last closes), sweeper rule. Done: opens exactly once with a fake clock.

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-36 Seller becomes ineligible between lot assignment and lot start | Proposed | `lotOpen` re-checks the invariants in 1.6 (seller active, KYC approved, `payouts_enabled`). If any fails, the lot is `WITHDRAWN`, the listing returns to `APPROVED`, deposits are released and watchers are told. | Seller payouts disabled the night before → lot withdrawn at open |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-4.4 — Public browse and search

Read: UC-18, 6.5. Build: `/events`, `/events/:id`, `/lots` filters and cursor pagination, `/lots/:id` public DTO with `reserveMet` and `serverTime`, `/lots/:id/bids` with aliases, 15 s cache. Done: mapper test proves reserve and proxy data never leak.

**Use cases to satisfy:** UC-18 Browse upcoming and live auctions

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-4.5 — Watchlist and reminders

Read: UC-19. Build: `watchlists`, watch/unwatch, reminder jobs at schedule time, cancel on withdrawal. Done: reminder job IDs are unique per user and kind.

**Use cases to satisfy:** UC-19 Watchlist

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-4.6 — Chat and contact filter

Read: UC-20, 9.6, 10.2. Build: `conversations`, `messages`, filter with normalisation, mute after violations, Socket.IO conversation rooms, report endpoint. Done: 60+ filter cases pass; blocked messages never reach the other party.

**Use cases to satisfy:** UC-20 Pre-auction chat; UC-60 Report a user, listing, conversation or review

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-13 Contact details hidden in images | Approved | Chat is text-only in v1. Listing images are checked during admin review; "contact details in images" is a rejection reason. An optional OCR step (Cloudinary add-on) can pre-flag images. | Rejection reason available; chat API rejects attachments |

**Review items:** F-02 (Proposed), F-18 (Proposed), F-19 (Proposed), F-23 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.7 T-4.7 — Inspection appointments

Read: UC-21. Build: table, propose / respond / cancel, reminders, location reveal on acceptance. Done: state transitions tested.

**Use cases to satisfy:** UC-21 Request an inspection appointment

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-09 Item damaged during a pre-auction inspection or test drive | Approved | Inspection requests require the buyer to accept inspection terms (the visitor is responsible for damage they cause). Either party can report an incident from the appointment; support mediates off-platform and can suspend the account. Nilami does not insure items. | Terms acceptance stored; incident report creates a support item |

**Review items:** F-09 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.8 T-12.8 — Inspection no-shows

Read: UC-54. Build: attendance endpoint, prompt and contest jobs, counters, inspection ban, support queue for contested reports. Done: uncontested report counts; contested report waits for support.

**Use cases to satisfy:** UC-54 Inspection appointment no-show

**Review items:** F-09 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

- UC-16 — Create auction event (admin)
- UC-17 — Assign listings to an event (admin)
- UC-18 — Browse upcoming and live auctions
- UC-19 — Watchlist
- UC-20 — Pre-auction chat
- UC-60 — Report a user, listing, conversation or review
- UC-21 — Request an inspection appointment
- UC-54 — Inspection appointment no-show

## 8. Checkpoint CP-5

**Agent runs:** Chat filter full case list; job tests with a fake clock.

**Human demo:** Schedule an event, watch it open, chat, book an inspection.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 6.

## 9. Risks

- Clock drift between worker and API — the server clock is the only clock.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 5 — Auction events and pre-auction.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-05-auction-events.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 5, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 5` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-4.1 — Events
   2. T-4.2 — Lot assignment
   3. T-4.3 — Lot open job
   4. T-4.4 — Public browse and search
   5. T-4.5 — Watchlist and reminders
   6. T-4.6 — Chat and contact filter
   7. T-4.7 — Inspection appointments
   8. T-12.8 — Inspection no-shows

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
Continue Nilami Stage 5. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 5 checkpoint (CP-5). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 5` and confirm every task is done or deferred.
2. Run: Chat filter full case list; job tests with a fake clock.
3. Check that every Approved edge case of this stage (EC-07, EC-20, EC-13, EC-09) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-05-auction-events.md`; list anything missing.
5. Write `docs/progress/stage-05-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Schedule an event, watch it open, chat, book an inspection.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 5: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
