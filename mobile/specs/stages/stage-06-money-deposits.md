---
stage: 6
name: "Money base and deposits"
checkpoint: CP-6
depends_on: [5]
unlocks: 7
tasks: [T-5.1, T-5.2, T-5.3, T-5.4, T-5.5]
use_cases: [UC-22, UC-29, UC-24, UC-59]
edge_cases_approved: [EC-12, EC-05]
edge_cases_proposed: [EC-32, EC-34, EC-33]
spec_sections: [8.9, 8.1, 8.2, 8.3, 10.1, 1.6]
allowed_paths: [apps/api/**, packages/shared/**, packages/api-client/**, infra/**]
skills: [nilami-money-ledger, nilami-api-module, nilami-testing]
effort: "1 week"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 6 — Money base and deposits

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-05-auction-events.md`](stage-05-auction-events.md) · Next: [`stage-07-bidding-engine.md`](stage-07-bidding-engine.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

A double-entry ledger, the Stripe provider and refundable deposits that gate bidding.

**Why this stage exists:** Money must balance to the paisa before any bid counts. Deposits are what make bidders serious.

**Entry condition:** CP-5 passed.  
**Exit condition:** Deposits gate bidding; ledger balances.  
**Effort:** 1 week

## 2. Scope

**In scope**

- Double-entry ledger with balance invariants
- Stripe provider adapter (holds, capture, release, refunds)
- Deposit flow: create hold, webhook confirms HELD, release on loss
- Deposit gating of bidding

**Out of scope** (do not start it here)

- Order payment (Stage 8)

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`apps/api/**` `packages/shared/**` `packages/api-client/**` `infra/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. Every money movement is a balanced ledger transaction; the sum per transaction is zero.
2. Deposit amounts: Automobiles PKR 50,000, Electronics PKR 2,000, other PKR 5,000 (spec 1.4).
3. One deposit per buyer per lot; status comes only from webhooks, never from the client.
4. Losing bidders' holds are released; the runner-up's hold stays until the winner pays.

## 4. Design references

- Prototype → lot detail → deposit sheet; Admin → Ledger (balance check)
- Nilami mobile app canvas → Deposit sheet
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] Ledger module with invariant tests
- [ ] Deposit endpoints + webhook handlers
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-06-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-6`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-5.1** Ledger | — | — | 8.9 |
| 2 | **T-5.2** Payment provider | — | — | 8.1, 8.2 |
| 3 | **T-5.3** Deposit creation | UC-22 | EC-12, EC-32*, EC-34* | 8.3 |
| 4 | **T-5.4** Deposit release, capture, expiry | UC-29 | EC-05, EC-33* | 8.3, 10.1 |
| 5 | **T-5.5** Eligibility service | UC-24, UC-59 | — | 1.6 |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-5.1 — Ledger

Read: 8.9. Build: `ledger_entries`, `postTransaction(txnId, entries[])` that refuses unbalanced input, account balance queries. Done: unbalanced post throws; balances per order are correct.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-5.2 — Payment provider

Read: 8.1, 8.2. Build: `PaymentProvider` interface, Stripe implementation with pinned API version, Stripe customer creation, `payments` table with settlement fields, mock provider for tests. Done: interface fully mocked in unit tests.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-5.3 — Deposit creation

Read: UC-22, 8.3. Build: `deposits` table, `/lots/:id/deposit` returning PaymentSheet secrets, opening-window rule, `amount_capturable_updated` handler. Done: deposit `HELD` only after the webhook; second deposit rejected.

**Use cases to satisfy:** UC-22 Pay security deposit

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-12 Deposit webhook arrives after the lot has started | Approved | On a bid with a `PENDING` deposit, the API retrieves the PaymentIntent from Stripe synchronously; `requires_capture` marks the deposit `HELD` and the bid continues. The app also polls the deposit status for 30 s after PaymentSheet closes. | Bid succeeds although the webhook was never delivered |
| EC-32 Deposit authorised after the lot already ended or was withdrawn | Proposed | The webhook handler sees a final lot, cancels the PaymentIntent at once, marks the deposit `RELEASED` and notifies the user. | Late `amount_capturable_updated` on an ended lot → cancel called once |
| EC-34 User re-authorises an expired deposit | Proposed | The same `deposits` row moves `EXPIRED → PENDING` with a new PaymentIntent (idempotency key with an attempt number); bidding resumes once it is `HELD`. Requires F-05. | EXPIRED → PENDING → HELD on one row; old PI id kept in `payments` |

**Review items:** F-05 (Proposed), F-14 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-5.4 — Deposit release, capture, expiry

Read: UC-29, 8.3, 10.1. Build: `depositRelease`, `captureDeposit` jobs, `payment_intent.canceled` handler, sweeper expiry rule. Done: retries on Stripe errors; ledger rows on capture.

**Use cases to satisfy:** UC-29 Release deposits

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-05 A pause lasts so long that card holds expire | Approved | On resume, deposits whose `auth_expires_at` is before the new `end_at + 1 h` become `EXPIRED`; those users must authorise again before bidding and are notified. If the winner's hold has expired at close, capture is skipped: the winner pays the full price, and a default then gives a strike without forfeiture. Pauses over 24 h prompt the admin to cancel the event (UC-49). | Fake clock with a 6-day pause; expired deposit blocks bids; winner amount due = full price |
| EC-33 PaymentSheet abandoned (3-D Secure never finished) | Proposed | The sweeper cancels `PENDING` deposit PaymentIntents 1 h after creation or when the lot result is final, and marks the deposit `FAILED`. | PENDING deposit after 1 h → FAILED, Stripe cancel called |

**Review items:** F-05 (Proposed), F-13 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-5.5 — Eligibility service

Read: 1.6, UC-24. Build: `canBid(user, lot)` returning a typed reason (suspended, seller, KYC, deposit, new-account limit). Done: one test per reason.

**Use cases to satisfy:** UC-24 Place a manual bid; UC-59 Submit buyer KYC

**Review items:** F-11 (Proposed), F-22 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

- UC-22 — Pay security deposit
- UC-29 — Release deposits
- UC-24 — Place a manual bid
- UC-59 — Submit buyer KYC

## 8. Checkpoint CP-6

**Agent runs:** Ledger balance invariants; Stripe hold, capture and release with test cards.

**Human demo:** Pay a deposit with a test card and see it held.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 7.

## 9. Risks

- Card hold expiry (7 days) vs long events — covered by `deposit.opensBeforeStart`.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 6 — Money base and deposits.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-06-money-deposits.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 6, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 6` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-5.1 — Ledger
   2. T-5.2 — Payment provider
   3. T-5.3 — Deposit creation
   4. T-5.4 — Deposit release, capture, expiry
   5. T-5.5 — Eligibility service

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
Continue Nilami Stage 6. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 6 checkpoint (CP-6). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 6` and confirm every task is done or deferred.
2. Run: Ledger balance invariants; Stripe hold, capture and release with test cards.
3. Check that every Approved edge case of this stage (EC-12, EC-05) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-06-money-deposits.md`; list anything missing.
5. Write `docs/progress/stage-06-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Pay a deposit with a test card and see it held.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 6: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
