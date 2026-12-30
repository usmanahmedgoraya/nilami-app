---
stage: 8
name: "Orders, payment and fulfilment"
checkpoint: CP-8
depends_on: [7]
unlocks: 9
tasks: [T-7.1, T-7.2, T-7.3, T-7.4, T-7.5, T-7.6, T-7.7, T-7.8, T-7.9, T-12.2, T-12.3, T-12.10]
use_cases: [UC-30, UC-31, UC-32, UC-33, UC-63, UC-64, UC-34, UC-35, UC-38, UC-47, UC-48, UC-56]
edge_cases_approved: [EC-01, EC-02, EC-08]
edge_cases_proposed: [EC-44, EC-21, EC-48, EC-45, EC-47, EC-55]
spec_sections: [5.6, 5.8, 8.4, 8.3, 8.6, 8.5, 8.7, 8.9, 8.11]
allowed_paths: [apps/api/**, packages/shared/**, packages/api-client/**, infra/**]
skills: [nilami-money-ledger, nilami-state-machine, nilami-api-module, nilami-testing]
effort: "2 weeks"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 8 — Orders, payment and fulfilment

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-07-bidding-engine.md`](stage-07-bidding-engine.md) · Next: [`stage-09-trust-notifications.md`](stage-09-trust-notifications.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

Winners pay, items are handed over and inspected, sellers are paid, and every cancellation path refunds correctly.

**Why this stage exists:** Winning is only half the deal. The buyer pays, the seller hands over, the buyer inspects, then the seller is paid — and every failure path refunds correctly.

**Entry condition:** CP-7 passed.  
**Exit condition:** Money flows end to end; every cancellation path refunds correctly.  
**Effort:** 2 weeks

## 2. Scope

**In scope**

- Orders, payment (24 h deadline), default and second-chance offers
- Handover code, handover deadline, inspection window, auto-complete
- Payouts minus commission
- Reserve-not-met seller decision
- Seller back-out, mutual cancellation, multiple wins and limits

**Out of scope** (do not start it here)

- Disputes (Stage 9)

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`apps/api/**` `packages/shared/**` `packages/api-client/**` `infra/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. Payment deadline 24 h; a missed payment forfeits the deposit and may trigger a second-chance offer (max 2).
2. Handover code: 6 digits, shown only to the buyer, stored hashed, 5 attempts then lock.
3. Inspection: Automobiles 48 h, others 24 h; silence auto-completes.
4. Commission 5% on completed orders only; payout = final − commission.
5. Seller must hand over within 7 days or the buyer may cancel for a full refund.

## 4. Design references

- Prototype → Activity → order timeline, pay sheet, handover code; Seller → enter code
- Nilami mobile app canvas → Orders pages; Nilami admin panel canvas → Orders and money
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] Order state machine with golden tests
- [ ] Webhook replay test (duplicates, out of order)
- [ ] Reconciliation job
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-08-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-8`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-7.1** Orders core | — | — | 5.6, 5.8 |
| 2 | **T-7.2** Winner payment | UC-30 | — | 8.4 |
| 3 | **T-7.3** Default and forfeiture | UC-31 | EC-44* | 8.3 |
| 4 | **T-7.4** Second-chance offers | UC-32 | EC-21* | — |
| 5 | **T-7.5** Handover | UC-33, UC-63, UC-64 | EC-01, EC-02 | 8.6 |
| 6 | **T-7.6** Courier path | UC-34 | EC-48* | — |
| 7 | **T-7.7** Inspection and completion | UC-35 | — | — |
| 8 | **T-7.8** Payouts | UC-38 | EC-08, EC-45* | 8.5 |
| 9 | **T-7.9** Refunds and reconciliation | — | EC-45*, EC-47* | 8.7, 8.9 |
| 10 | **T-12.2** Seller back-out and penalties | UC-47 | — | 8.11 |
| 11 | **T-12.3** Mutual cancellation | UC-48 | — | — |
| 12 | **T-12.10** Multiple wins and limits | UC-56 | EC-55* | — |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-7.1 — Orders core

Read: 5.6, 5.8. Build: `orders` table, transitions, commission calculation from settings, `GET /orders`, `GET /orders/:id` with role-specific DTOs. Done: buyer and seller see only their own orders; commission rounding test.

**Review items:** F-01 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-7.2 — Winner payment

Read: UC-30, 8.4. Build: `/orders/:id/pay`, `payment_intent.succeeded` / `payment_failed` handlers, settlement amounts, ledger postings, handover nonce, `order:updated` event, runner-up deposit release. Done: order paid only via webhook; replay harmless.

**Use cases to satisfy:** UC-30 Pay for a won lot

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-7.3 — Default and forfeiture

Read: UC-31, 8.3. Build: `paymentDeadline` job, forfeiture ledger, default counters and automatic bidding suspension. Done: late payment webhook triggers a refund and a risk flag.

**Use cases to satisfy:** UC-31 Payment default

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-44 Winner defaults and the second-chance sale is lower | Proposed | Pending OQ-06. Proposed: like EC-01, 50% of the forfeited deposit goes to the seller as compensation, capped at the price difference. | Forfeit 50,000; second sale 20,000 lower → seller gets 20,000 |

**Review items:** F-11 (Proposed), OQ-06 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-7.4 — Second-chance offers

Read: UC-32. Build: `second_chance_offers`, offer creation, respond endpoint, expiry job, max offers. Done: one open offer per lot; chain ends in `UNSOLD`.

**Use cases to satisfy:** UC-32 Second-chance offer

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-21 Runner-up's card hold expires during a second-chance chain | Proposed | Before an offer is created, check the candidate's `auth_expires_at`. If it ends before `offer.expires_at + payment.deadlineHours`, the offer asks the candidate to re-authorise the deposit inside the offer window (EC-34 flow); accepting without a valid hold is impossible. A candidate who does not re-authorise is treated as a decline. | Fake clock: 8-day chain; offer shows "authorise again"; accept blocked until HELD |

**Review items:** F-13 (Proposed), F-31 (Proposed), OQ-17 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-7.5 — Handover

Read: UC-33, 8.6. Build: code derivation and display, `/orders/:id/fulfilment`, `/orders/:id/handover` with photos, attempt lock, `handoverDeadline` job and buyer cancel with full refund. Done: seller responses never contain the code.

**Use cases to satisfy:** UC-33 Hand over with the code (in person); UC-63 Buyer does not come to collect; UC-64 Buyer took the item but will not share the code

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-01 Buyer paid but never comes to collect | Approved | Seller proposes at least 2 handover slots in the order screen (`handover_slots`). If the buyer has not collected by `handover.buyerNoShowDays` and the seller offered slots, the seller can report "buyer did not come" → support review → order `CANCELLED` (kind `BUYER_NO_SHOW`): buyer refunded the order payment, deposit forfeited, 50% of it transferred to the seller as compensation. The seller handover deadline penalty (UC-47) applies only if the seller offered no slots. | Fake clock: seller with slots is not penalised; buyer refund excludes the deposit; seller compensation transfer created |
| EC-02 Buyer takes the item but will not share the code | Approved | The app warns the seller "Do not hand over until the code is verified". If it still happens, the seller files a "code withheld" claim with handover photos and GPS. The buyer has 24 h to share the code or respond; silence or admission lets support mark `HANDED_OVER` with `handover_confirmed_by = SUPPORT`, and the inspection window starts then. | Claim flow; support confirmation starts inspection; buyer response blocks auto-confirmation |

**Review items:** F-05 (Proposed), F-26 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-7.6 — Courier path

Read: UC-34. Build: `shipments`, ship and received endpoints. Done: inspection starts at delivery confirmation.

**Use cases to satisfy:** UC-34 Ship by courier (optional path)

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-48 Courier loses the parcel | Proposed | After `courier.maxTransitDays` (default 10) in `SHIPPED`, the buyer may open a `NOT_RECEIVED` dispute (F-07). The seller is not penalised when tracking proof exists; recovery from the courier is off-platform. | Day 11 dispute allowed; no seller_penalties row |

**Review items:** F-07 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.7 T-7.7 — Inspection and completion

Read: UC-35. Build: accept endpoint, `inspectionAutoComplete` job, completion ledger (commission and seller payable), lot and listing → `SOLD`. Done: auto-complete with a fake clock.

**Use cases to satisfy:** UC-35 Inspect and accept

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.8 T-7.8 — Payouts

Read: UC-38, 8.5. Build: `payouts` table, payout job with settlement-currency conversion, retries, `ON_HOLD` on chargebacks, admin retry endpoint. Done: never two transfers for one order.

**Use cases to satisfy:** UC-38 Pay out to the seller

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-08 Seller's Stripe account restricted after a sale | Approved | Payout job checks `payouts_enabled`; if false the payout goes `ON_HOLD`, the seller is asked to finish verification, and `account.updated` re-queues it. After 60 days on hold, support is alerted. | Restricted account gives ON\_HOLD, never FAILED retries |
| EC-45 Chargeback after the seller was paid and the seller's balance is too low to reverse | Proposed | Reverse what Stripe allows; book the rest as a `seller_penalties` row recovered from future payouts; report the loss on the dashboard. | Partial reversal + penalty row; ledger balances |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.9 T-7.9 — Refunds and reconciliation

Read: 8.7, 8.9. Build: `refunds`, refund job, `charge.refunded` handler, nightly `reconcile`. Done: full and partial refund ledger tests; mismatch creates a risk flag.

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-45 Chargeback after the seller was paid and the seller's balance is too low to reverse | Proposed | Reverse what Stripe allows; book the rest as a `seller_penalties` row recovered from future payouts; report the loss on the dashboard. | Partial reversal + penalty row; ledger balances |
| EC-47 Refund fails because the card is closed | Proposed | The `refunds` row is `FAILED` after retries; support records a manual out-of-band refund with a reason and super-admin TOTP, which writes the same ledger rows. | Failed refund → manual refund closes the order; ledger balances |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.10 T-12.2 — Seller back-out and penalties

Read: UC-47, 8.11. Build: `order_cancellations`, `seller_penalties`, preview and cancel endpoints, refunds, strike counters, listing ban, role removal on the second back-out, penalty recovery in the payout job; also apply it to the handover-deadline cancel from T-7.5. Done: refund before penalty; cap respected; recovery across two payouts tested.

**Use cases to satisfy:** UC-47 Seller backs out after the buyer has paid

**Review items:** F-04 (Proposed), OQ-11 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.11 T-12.3 — Mutual cancellation

Read: UC-48. Build: request and respond endpoints, `cancelRequestExpiry`, pair risk rule, socket event. Done: expired request leaves the order unchanged; accepted request refunds in full with no commission.

**Use cases to satisfy:** UC-48 Mutual cancellation

**Review items:** F-04 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.12 T-12.10 — Multiple wins and limits

Read: UC-56. Build: `maxUnpaidOrders` and `maxActivePerUser` checks, `/me/orders/to-pay`. Done: one test per limit with the exact error code.

**Use cases to satisfy:** UC-56 Winning several lots

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-55 Buyer wins five lots in the same minute | Proposed | The unpaid-orders limit (UC-56) is checked only when a bid is placed, so all five orders are created; new bids are blocked until the count drops below the limit. One combined push (EC-20). | Five wins → five orders; sixth bid → 403 UNPAID_ORDERS_LIMIT |

**Review items:** F-29 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

- UC-30 — Pay for a won lot
- UC-31 — Payment default
- UC-32 — Second-chance offer
- UC-33 — Hand over with the code (in person)
- UC-63 — Buyer does not come to collect
- UC-64 — Buyer took the item but will not share the code
- UC-34 — Ship by courier (optional path)
- UC-35 — Inspect and accept
- UC-38 — Pay out to the seller
- UC-47 — Seller backs out after the buyer has paid
- UC-48 — Mutual cancellation
- UC-56 — Winning several lots

## 8. Checkpoint CP-8

**Agent runs:** API scenario test; webhook replay with duplicates and out-of-order events; reconciliation job.

**Human demo:** A Stripe test-mode lot from deposit to payout; a seller back-out refund.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 9.

## 9. Risks

- Out-of-order webhooks — handlers must be idempotent and state-checked.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 8 — Orders, payment and fulfilment.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-08-orders-fulfilment.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 8, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 8` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-7.1 — Orders core
   2. T-7.2 — Winner payment
   3. T-7.3 — Default and forfeiture
   4. T-7.4 — Second-chance offers
   5. T-7.5 — Handover
   6. T-7.6 — Courier path
   7. T-7.7 — Inspection and completion
   8. T-7.8 — Payouts
   9. T-7.9 — Refunds and reconciliation
   10. T-12.2 — Seller back-out and penalties
   11. T-12.3 — Mutual cancellation
   12. T-12.10 — Multiple wins and limits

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
Continue Nilami Stage 8. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 8 checkpoint (CP-8). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 8` and confirm every task is done or deferred.
2. Run: API scenario test; webhook replay with duplicates and out-of-order events; reconciliation job.
3. Check that every Approved edge case of this stage (EC-01, EC-02, EC-08) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-08-orders-fulfilment.md`; list anything missing.
5. Write `docs/progress/stage-08-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: A Stripe test-mode lot from deposit to payout; a seller back-out refund.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 8: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
