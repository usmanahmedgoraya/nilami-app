---
stage: 7
name: "Bidding engine and live auctions"
checkpoint: CP-7
depends_on: [6]
unlocks: 8
tasks: [T-6.1, T-6.2, T-12.5, T-6.3, T-6.4, T-6.5, T-6.6, T-12.1, T-12.4, T-6.7]
use_cases: [UC-50, UC-24, UC-25, UC-26, UC-27, UC-28, UC-46, UC-49]
edge_cases_approved: [EC-06, EC-20, EC-05]
edge_cases_proposed: [EC-56, EC-27, EC-66, EC-22, EC-30, EC-31, EC-57]
spec_sections: [7.4, 7.6, 7.5, 7.9, 7.3, 10.2, 7.2, 7.7, 1.7, 5.9, 10.4, 7.8]
allowed_paths: [apps/api/**, packages/shared/**, packages/api-client/**, infra/**]
skills: [nilami-bidding-engine, nilami-jobs-realtime, nilami-state-machine, nilami-testing]
effort: "2 weeks"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 7 — Bidding engine and live auctions

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-06-money-deposits.md`](stage-06-money-deposits.md) · Next: [`stage-08-orders-fulfilment.md`](stage-08-orders-fulfilment.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

Correct, concurrent, real-time bidding with proxy, reserve, soft close, pause and resume, voids and event cancellation.

**Why this stage exists:** This is the product. Bids must be correct under concurrency, fair at the close and visible to everyone in real time.

**Entry condition:** CP-6 passed.  
**Exit condition:** Correct concurrent bidding, soft close, pause/resume, void, event cancel.  
**Effort:** 2 weeks

## 2. Scope

**In scope**

- Bid engine with proxy bidding and increments (spec 7.4)
- Soft close (spec 7.6)
- Bid requests with idempotency, bid void
- Real-time lot rooms over Socket.IO with resync on reconnect
- Pause and resume, incidents, event cancellation
- Lot close and winner selection

**Out of scope** (do not start it here)

- Payment after winning (Stage 8)

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`apps/api/**` `packages/shared/**` `packages/api-client/**` `infra/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. Can bid only if: lot LIVE, not the seller, deposit HELD, not suspended, buyer KYC where the category needs it (spec 1.6).
2. Minimum increment from the table in spec 1.5.
3. Soft close: a bid in the last 120 s sets end = bid time + 120 s; total extension capped at 1800 s.
4. Proxy maxima and reserve are never sent to other clients; public data shows only `reserveMet`.
5. Bidders appear as aliases ('Bidder 3'), never names.
6. A paused lot gives bidders their remaining time back on resume.
7. A timer at zero shows 'Closing…'; only the server announces the winner.

## 4. Design references

- Prototype → Buyer · Ahmed → live Honda City room (quick bids, proxy sheet, offline and syncing states)
- Prototype → Admin → Live monitor
- Nilami mobile app canvas → Live room pages
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] Engine with golden replays
- [ ] Concurrency suite (20 runs)
- [ ] Socket events documented
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-07-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-7`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-6.1** Engine skeleton | — | EC-06 | 7.4, 7.6 |
| 2 | **T-6.2** Proxy engine | — | — | 7.4, 7.5 |
| 3 | **T-12.5** Bid requests and void | UC-50 | EC-56* | 7.9 |
| 4 | **T-6.3** Bid service | UC-24, UC-25 | EC-06, EC-27* | 7.3 |
| 5 | **T-6.4** Soft close scheduling | UC-26 | EC-66* | 7.6 |
| 6 | **T-6.5** Socket server and lot rooms | — | — | 10.2, 7.2 |
| 7 | **T-6.6** Lot close job | UC-27, UC-28 | EC-20, EC-22* | 7.7 |
| 8 | **T-12.1** Incidents, pause and resume | UC-46 | EC-05, EC-30*, EC-31* | 1.7, 5.9, 7.9, 10.4 |
| 9 | **T-12.4** Event cancellation | UC-49 | EC-57* | 7.9 |
| 10 | **T-6.7** Concurrency and load | — | — | 7.8 |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-6.1 — Engine skeleton

Read: 7.4, 7.6. Build: `LotState`, `BidInput`, `BidResult` types and `applyBid` branches 1–2 with soft close, in `packages/shared/src/bidding`. Done: first-bid and leader-raise tests.

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-06 Odd or fat-finger bid amounts | Approved | Amounts must be whole rupees and ≥ the minimum next bid; they need not be multiples of the increment. A bid above `bidding.maxJumpMultiplier` × the current price (or starting price) is rejected with `422 LARGE_BID_CONFIRMATION_REQUIRED` unless `confirmLargeBid: true`; the app shows a confirmation dialog. Nothing above `bidding.maxAmount`. | Paisa fractions rejected; 41,234 accepted; 6× jump needs confirmation |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-6.2 — Proxy engine

Read: 7.4, 7.5. Build: branches 3–4, reserve lifting, ties. Done: the 7-row worked example table and every "additional required test" in 7.4 pass.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-12.5 — Bid requests and void

Read: UC-50, 7.9. Build: `bid_requests` writes in the bid service (migrate T-6.3), `replayLot`, void endpoint, winner-change path for ended lots. Done: property test — for random request sequences, `replayLot` reproduces the live state; voiding the leader hands the lot to the right bidder.

**Use cases to satisfy:** UC-50 Void a bid (admin)

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-56 Bid history after a bid void | Proposed | Bidder aliases never change. Voided bids stay in the history marked "voided" for admins and are hidden from the public list; the public bid count drops. | Alias of Bidder 3 unchanged after voiding Bidder 2 |

**Review items:** F-05 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-6.3 — Bid service

Read: 7.3, UC-24, UC-25. Build: `bids`, `proxy_bids` tables; `POST /lots/:id/bids`, `PUT/DELETE /lots/:id/proxy`; row lock, persistence, alias assignment, after-commit events, `503 TRY_AGAIN` on lock timeout. Done: idempotency test; stale price returns 409 with `minAmount`.

**Use cases to satisfy:** UC-24 Place a manual bid; UC-25 Set or raise a proxy maximum

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-06 Odd or fat-finger bid amounts | Approved | Amounts must be whole rupees and ≥ the minimum next bid; they need not be multiples of the increment. A bid above `bidding.maxJumpMultiplier` × the current price (or starting price) is rejected with `422 LARGE_BID_CONFIRMATION_REQUIRED` unless `confirmLargeBid: true`; the app shows a confirmation dialog. Nothing above `bidding.maxAmount`. | Paisa fractions rejected; 41,234 accepted; 6× jump needs confirmation |
| EC-27 User double-taps a quick-bid button | Proposed | The client creates one `Idempotency-Key` per bid intent and reuses it until a response arrives; buttons stay disabled while a bid is in flight. The server stores one bid. | Two identical requests with one key → one bid row; UI test: second tap ignored |

**Review items:** F-30 (Proposed), OQ-10 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-6.4 — Soft close scheduling

Read: UC-26, 7.6. Build: extension persistence and close-job rescheduling with versioned job IDs. Done: fake-clock test of several extensions and the 30-minute cap.

**Use cases to satisfy:** UC-26 Soft close extension

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-66 Bid arrives when the 30-minute extension cap is used up | Proposed | The bid is accepted if before `end_at` but does not extend; the live room shows "No more extensions". | Cap reached → bid accepted, end unchanged, banner shown |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-6.5 — Socket server and lot rooms

Read: 10.2, 7.2. Build: Socket.IO with Redis adapter, JWT handshake, `lot:join/leave`, `lot:state` snapshot, broadcasts for bid, outbid, extended, opened, ended; `auth:refresh`. Done: two API instances in a test share broadcasts.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.7 T-6.6 — Lot close job

Read: UC-27, UC-28, 7.7. Build: `lotClose` processor, results, order creation stub, deposit release fan-out (keeping winner and runner-up), reserve decision endpoint and expiry job. Done: closing twice is a no-op; each of the 3 results tested.

**Use cases to satisfy:** UC-27 Close a lot and determine the result; UC-28 Reserve not met

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-20 Many lots of one event end at the same moment | Approved | Lot end times are staggered by at least `auction.minStaggerSec` (30 s); the close worker runs 10 jobs in parallel with per-lot locks; a user who wins several lots in one minute gets one combined notification. | Event with 50 lots closes all within 2 minutes; one combined push |
| EC-22 Seller accepts a below-reserve bid after the high bidder's hold has expired | Proposed | Same as EC-05 at close: capture is skipped, the order's `amount_due` is the full price, payment deadline counts from the acceptance, and a default gives a strike without forfeiture. | Reserve accepted on day 7 → amount due = full price; default → no FORFEITED ledger row |

**Review items:** F-13 (Proposed), F-31 (Proposed), OQ-17 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.8 T-12.1 — Incidents, pause and resume

Read: UC-46, 1.7, 5.9, 7.9, 10.4. Build: `system_incidents`, API heartbeat writer, `incidentMonitor`, `pauseLots` / `resumeLots`, `PAUSED` handling in bid service and `lotClose`, retroactive pause in the sweeper, admin incident endpoints, `lot:paused` / `lot:resumed`. Done: fake-clock tests for automatic pause, manual pause, resume with the 5-minute minimum, and a lot whose end fell inside an outage.

**Use cases to satisfy:** UC-46 Pause and resume a live auction during an incident

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-05 A pause lasts so long that card holds expire | Approved | On resume, deposits whose `auth_expires_at` is before the new `end_at + 1 h` become `EXPIRED`; those users must authorise again before bidding and are notified. If the winner's hold has expired at close, capture is skipped: the winner pays the full price, and a default then gives a strike without forfeiture. Pauses over 24 h prompt the admin to cancel the event (UC-49). | Fake clock with a 6-day pause; expired deposit blocks bids; winner amount due = full price |
| EC-30 Mobile data is suspended in a city or province during an event | Proposed | Heartbeats stay healthy, so the automatic monitor will not fire. Alert super admins when live-room sockets drop by more than 50% against the 5-minute baseline during live lots; they may open a manual incident (UC-46) for the affected events. | Simulated socket drop raises an alert, does not pause by itself |
| EC-31 Redis is down | Proposed | Bids fail closed with `503 TRY_AGAIN` (no idempotency or rate limit without Redis). The worker also writes its heartbeat to a MySQL table; on recovery, a gap longer than `pause.heartbeatTimeoutSec` creates a retroactive `HEARTBEAT_LOST` incident so lots that ended in the gap are paused, not closed (UC-46 alternate). | Stop Redis for 2 min across a lot end → lot PAUSED on recovery, never ENDED |

**Review items:** F-14 (Proposed), BR-08 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.9 T-12.4 — Event cancellation

Read: UC-49, 7.9. Build: admin endpoint with TOTP, ordered locking, job removal, deposit release fan-out, notifications. Done: no orders from withdrawn lots; all deposits released in the test.

**Use cases to satisfy:** UC-49 Cancel a whole auction event (admin)

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-57 User watches many lots of an event that is cancelled | Proposed | One notification per user per event, listing the affected lots. | 5 watched lots → 1 push |

**Review items:** F-04 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.10 T-6.7 — Concurrency and load

Read: 7.8. Build: concurrency test suite and k6 script. Done: passes 20 consecutive runs; load target met on staging.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

- UC-50 — Void a bid (admin)
- UC-24 — Place a manual bid
- UC-25 — Set or raise a proxy maximum
- UC-26 — Soft close extension
- UC-27 — Close a lot and determine the result
- UC-28 — Reserve not met
- UC-46 — Pause and resume a live auction during an incident
- UC-49 — Cancel a whole auction event (admin)

## 8. Checkpoint CP-7

**Agent runs:** Concurrency suite ×20; golden bidding replays; k6 on a local stack; outage simulation (kill API and worker mid-auction).

**Human demo:** Two terminals bidding on one lot; proxy and soft close as in 7.4 and 7.6; pause and resume.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 8.

## 9. Risks

- Race conditions — single-writer per lot (Redis lock or DB row lock) as the spec says.
- Reconnect storms — clients resync state, never replay local guesses.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 7 — Bidding engine and live auctions.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-07-bidding-engine.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 7, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 7` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-6.1 — Engine skeleton
   2. T-6.2 — Proxy engine
   3. T-12.5 — Bid requests and void
   4. T-6.3 — Bid service
   5. T-6.4 — Soft close scheduling
   6. T-6.5 — Socket server and lot rooms
   7. T-6.6 — Lot close job
   8. T-12.1 — Incidents, pause and resume
   9. T-12.4 — Event cancellation
   10. T-6.7 — Concurrency and load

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
Continue Nilami Stage 7. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 7 checkpoint (CP-7). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 7` and confirm every task is done or deferred.
2. Run: Concurrency suite ×20; golden bidding replays; k6 on a local stack; outage simulation (kill API and worker mid-auction).
3. Check that every Approved edge case of this stage (EC-06, EC-20, EC-05) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-07-bidding-engine.md`; list anything missing.
5. Write `docs/progress/stage-07-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Two terminals bidding on one lot; proxy and soft close as in 7.4 and 7.6; pause and resume.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 7: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
