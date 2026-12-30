---
stage: 9
name: "Trust, notifications, receipts and account lifecycle"
checkpoint: CP-9
depends_on: [8]
unlocks: 10
tasks: [T-8.1, T-8.2, T-8.3, T-8.4, T-8.5, T-12.6, T-12.7, T-12.11]
use_cases: [UC-36, UC-37, UC-62, UC-39, UC-60, UC-41, UC-42, UC-40, UC-52, UC-53, UC-51]
edge_cases_approved: [EC-04, EC-10, EC-11, EC-15, EC-18, EC-19]
edge_cases_proposed: [EC-46, EC-48, EC-49, EC-67, EC-35, EC-52, EC-57, EC-58, EC-59, EC-43, EC-63, EC-64]
spec_sections: [9.7, 10.3, 8.11, 9.4]
allowed_paths: [apps/api/**, packages/shared/**, packages/api-client/**, infra/**]
skills: [nilami-api-module, nilami-jobs-realtime, nilami-money-ledger, nilami-security-review]
effort: "1.5 weeks"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 9 — Trust, notifications, receipts and account lifecycle

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-08-orders-fulfilment.md`](stage-08-orders-fulfilment.md) · Next: [`stage-10-admin-panel.md`](stage-10-admin-panel.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

Disputes, reviews, risk rules, suspensions, all notifications, PDF receipts, vehicle transfers and account closure.

**Why this stage exists:** Trust needs a way to fix problems (disputes), a record of behaviour (reviews, risk) and timely, reliable messages to every user.

**Entry condition:** CP-8 passed.  
**Exit condition:** Backend complete: all approved UCs and ECs built.  
**Effort:** 1.5 weeks

## 2. Scope

**In scope**

- Disputes and post-completion claims
- Reviews and risk rules, suspensions
- Notification catalogue: push, SMS, email, in-app inbox
- Notification preferences per category
- Chat with contact-detail filter
- PDF receipts, vehicle ownership transfer, account closure and data export

**Out of scope** (do not start it here)

- Admin and mobile screens (Stages 10–11)

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`apps/api/**` `packages/shared/**` `packages/api-client/**` `infra/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. Every notification has a category (bids, orders, messages, account), a deep link and a read state; the in-app inbox keeps all of them.
2. Users can turn categories off for push; payment-deadline SMS can never be turned off.
3. Chat blocks phone numbers, emails, links, messaging apps and outside payments, including spelled-out digits; 3 violations mute chat for 24 h.
4. A dispute freezes the seller payout until resolved.
5. Account closure: blockers checked, OTP confirm, 30-day grace.

## 4. Design references

- Prototype → bell → Notifications (filters, unread, detail with deep link); Profile → Notification settings
- Prototype → Messages (blocked phone number)
- Nilami mobile app canvas → Notifications pages
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] Notification service + catalogue test
- [ ] Dispute paths with ledger checks
- [ ] Receipt numbering under concurrency
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-09-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-9`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-8.1** Disputes | UC-36, UC-37, UC-62 | EC-04, EC-10, EC-11, EC-15, EC-46*, EC-48*, EC-49* | — |
| 2 | **T-8.2** Reviews | UC-39, UC-60 | EC-18 | — |
| 3 | **T-8.3** Risk rules | UC-41, UC-60 | EC-67* | 9.7 |
| 4 | **T-8.4** User suspension | UC-42 | EC-15, EC-35*, EC-52* | — |
| 5 | **T-8.5** Notifications | UC-40 | EC-19, EC-57*, EC-58*, EC-59* | 10.3 |
| 6 | **T-12.6** Receipts | UC-52 | — | 8.11 |
| 7 | **T-12.7** Vehicle ownership transfer | UC-53 | EC-11, EC-43* | 8.11 |
| 8 | **T-12.11** Account closure and data export | UC-51 | EC-63*, EC-64* | 9.4 |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-8.1 — Disputes

Read: UC-36, UC-37. Build: `disputes`, open, seller respond, seller timeout job, admin resolve (release, return + refund with return code, partial), false-claim strikes. Done: every decision path tested end to end with ledger checks.

**Use cases to satisfy:** UC-36 Open a dispute; UC-37 Resolve a dispute (admin); UC-62 Post-completion claim

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-04 Admin is also a buyer or seller | Approved | An admin can never review their own KYC or listings, resolve a dispute, void a bid or decide an ownership transfer on an order or lot where they are seller, buyer or bidder. CASL `cannot` rules plus a service check; the queue hides such items from that admin. | Admin approving own listing gets 403; item invisible in their queue |
| EC-10 Buyer accepted, then finds a hidden defect | Approved | After `COMPLETED` the in-app dispute is closed, but the buyer can file a post-completion claim within 7 days. Support mediates; if misrepresentation is proven, outstanding payouts or the holdback are frozen, the seller gets a strike or ban, and any recovery is booked as a seller penalty. No automatic refund once the seller has been paid. | Claim within 7 days accepted, after 7 days rejected; proven claim freezes unpaid holdback |
| EC-11 Vehicle found to be stolen after the sale | Approved | Ownership or stolen-goods claims are accepted for 90 days. Support freezes all unpaid money for the seller, bans the seller, keeps every record for the police, and refunds the buyer from what is still held. | Stolen claim freezes holdback and pending payouts; seller banned |
| EC-15 Party suspended or banned during a dispute | Approved | Suspension does not stop an open order or dispute; the suspended user can still respond. A banned party who does not respond by the deadline loses the decision by default. Account closure stays blocked while a dispute is open. | Suspended seller can respond; banned unresponsive seller loses by default |
| EC-46 Partial refund larger than what was paid | Proposed | Validate `0 < amount ≤ final_price − refunded_amount`; refund the order payment first, then the deposit (8.11). | Amount above remaining → 422 |
| EC-48 Courier loses the parcel | Proposed | After `courier.maxTransitDays` (default 10) in `SHIPPED`, the buyer may open a `NOT_RECEIVED` dispute (F-07). The seller is not penalised when tracking proof exists; recovery from the courier is off-platform. | Day 11 dispute allowed; no seller_penalties row |
| EC-49 Returned item is lost or damaged on the way back | Proposed | The buyer must upload dispatch photos and tracking for the return. Without proof, the buyer carries the risk; with proof, support decides. Who pays return shipping is OQ-07. | Return without proof → RESOLVED_RELEASE possible |

**Review items:** F-03 (Proposed), F-06 (Proposed), F-07 (Proposed), F-08 (Proposed), F-25 (Proposed), F-28 (Proposed), OQ-07 (Open), OQ-08 (Open), OQ-18 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-8.2 — Reviews

Read: UC-39. Build: `reviews`, create, list on profile, rating cache, admin hide. Done: one review per side per order.

**Use cases to satisfy:** UC-39 Rate and review; UC-60 Report a user, listing, conversation or review

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-18 Revenge or abusive reviews | Approved | Reviews stay hidden until both sides have reviewed or the 14-day window ends (`visible_at`), so neither side can retaliate after reading the other; profanity filter; users can report a review. | Review invisible until both submit or window ends |

**Review items:** F-23 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-8.3 — Risk rules

Read: UC-41, 9.7. Build: `risk_flags`, rule runner on bid and order events, seller-device bid rejection, new-account deposit limit. Done: each rule has a positive and negative test.

**Use cases to satisfy:** UC-41 Suspicious bidding monitor; UC-60 Report a user, listing, conversation or review

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-67 One person runs a seller account and a buyer account | Proposed | Store a keyed hash of the CNIC (`cnic_hmac`) at KYC. One CNIC can have one seller account. A buyer KYC whose CNIC matches a seller is flagged and can never bid on that seller's lots (same as the seller-device rule). | Buyer KYC with seller's CNIC → bid on seller's lot 403 BID_NOT_ALLOWED |

**Review items:** F-23 (Proposed), BR-07 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-8.4 — User suspension

Read: UC-42. Build: suspend, ban, unsuspend with side effects (sessions revoked, proxies cancelled, seller lots withdrawn, deposits released). Done: suspended user can finish orders but cannot bid, list or chat.

**Use cases to satisfy:** UC-42 Suspend or ban a user (admin)

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-15 Party suspended or banned during a dispute | Approved | Suspension does not stop an open order or dispute; the suspended user can still respond. A banned party who does not respond by the deadline loses the decision by default. Account closure stays blocked while a dispute is open. | Suspended seller can respond; banned unresponsive seller loses by default |
| EC-35 Seller suspended or banned while one of their lots is live | Proposed | Pending OQ-05. Proposed: the lot continues (buyers are protected by escrow) unless the ban reason is fraud, in which case a super admin uses the lot tools (pause, bid void, withdraw) with a reason. Paid orders continue under normal rules; payouts go `ON_HOLD` until support reviews. | Ban for fraud → payout ON_HOLD; ban for other reason → lot continues |
| EC-52 Admin role revoked while the admin is logged in | Proposed | All their sessions are revoked at once and their KYC and listing claims are released. | Revoked admin's next request → 401; claim released |

**Review items:** F-17 (Proposed), OQ-05 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-8.5 — Notifications

Read: UC-40, 10.3. Build: `notifications` table, templates (English and Urdu), dispatcher job, FCM via `firebase-admin`, email provider, preferences, dead-token cleanup, `/notifications` endpoints. Done: every row in table 10.3 is emitted by its domain event (test per event).

**Use cases to satisfy:** UC-40 Notifications

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-19 User has push notifications switched off | Approved | In-app notifications always exist. When push permission is off or the last push failed, critical events (won, payment due, handover, dispute, payout) also go by email, and "payment due in 1 h" also by SMS. | No push token → email sent for "you won" |
| EC-57 User watches many lots of an event that is cancelled | Proposed | One notification per user per event, listing the affected lots. | 5 watched lots → 1 push |
| EC-58 User is outbid 30 times in two minutes | Proposed | Socket updates are always real time; push "Outbid" is throttled to one per lot per 30 s per user. | 10 outbids in 30 s → 1 push |
| EC-59 Urdu text missing for a notification or screen | Proposed | Fall back to English and log a warning; a unit test fails if any key exists in one language only. | Missing key test |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-12.6 — Receipts

Read: UC-52, 8.11. Build: `receipts`, `receipt_sequences`, `receiptGenerate` with pdfkit templates, list and download endpoints. Done: concurrent generation never duplicates a number; totals match the ledger.

**Use cases to satisfy:** UC-52 Receipts and statements

**Review items:** F-20 (Proposed), OQ-03 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.7 T-12.7 — Vehicle ownership transfer

Read: UC-53, 8.11. Build: category rule, transfer documents required at handover, `ownership_transfers`, holdback in the completion ledger, second payout kind `HOLDBACK`, buyer proof upload, support decisions, reminders and deadline jobs, `OWNERSHIP` dispute hand-off. Done: each of the four outcomes tested with ledger checks; non-vehicle categories unaffected.

**Use cases to satisfy:** UC-53 Vehicle ownership transfer

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-11 Vehicle found to be stolen after the sale | Approved | Ownership or stolen-goods claims are accepted for 90 days. Support freezes all unpaid money for the seller, bans the seller, keeps every record for the police, and refunds the buyer from what is still held. | Stolen claim freezes holdback and pending payouts; seller banned |
| EC-43 Buyer never transfers the vehicle and the seller keeps receiving e-challans | Proposed | Reminders at 15 and 25 days (UC-53). After `due_at` the seller can open a "transfer not done" case; support may release the holdback (`RELEASED_NO_RESPONSE`) and the platform issues a sale confirmation PDF with date and time of handover. Legal liability is OQ-15. | Case opened after due date; PDF generated once |

**Review items:** OQ-15 (Open), BR-10 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.8 T-12.11 — Account closure and data export

Read: UC-51, 9.4. Build: blockers service, deletion requests with OTP, `accountPurge` anonymisation, login during grace cancels, `dataExport` ZIP job. Done: anonymised user cannot log in; financial records remain; export contains only the requester's data.

**Use cases to satisfy:** UC-51 Close account and export personal data

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-63 Data export includes conversations with another person | Proposed | The export includes the requester's own messages in full and the other party's messages with their name replaced by "Other party" (OQ-14). | Export JSON never contains the other user's name or phone |
| EC-64 Reviews by a user who later closes the account | Proposed | Reviews stay; the author shows as "Deleted user"; the rating average is unchanged. | Anonymised reviewer name in profile reviews |

**Review items:** OQ-14 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

- UC-36 — Open a dispute
- UC-37 — Resolve a dispute (admin)
- UC-62 — Post-completion claim
- UC-39 — Rate and review
- UC-60 — Report a user, listing, conversation or review
- UC-41 — Suspicious bidding monitor
- UC-42 — Suspend or ban a user (admin)
- UC-40 — Notifications
- UC-52 — Receipts and statements
- UC-53 — Vehicle ownership transfer
- UC-51 — Close account and export personal data

## 8. Checkpoint CP-9

**Agent runs:** Dispute and post-completion claim paths with ledger checks; notification catalogue test; receipt numbering under concurrency.

**Human demo:** Open and resolve a dispute; vehicle transfer holdback released; push and email received.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 10.

## 9. Risks

- Notification spam — one event, one notification per user per channel.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 9 — Trust, notifications, receipts and account lifecycle.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-09-trust-notifications.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 9, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 9` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-8.1 — Disputes
   2. T-8.2 — Reviews
   3. T-8.3 — Risk rules
   4. T-8.4 — User suspension
   5. T-8.5 — Notifications
   6. T-12.6 — Receipts
   7. T-12.7 — Vehicle ownership transfer
   8. T-12.11 — Account closure and data export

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
Continue Nilami Stage 9. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 9 checkpoint (CP-9). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 9` and confirm every task is done or deferred.
2. Run: Dispute and post-completion claim paths with ledger checks; notification catalogue test; receipt numbering under concurrency.
3. Check that every Approved edge case of this stage (EC-04, EC-10, EC-11, EC-15, EC-18, EC-19) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-09-trust-notifications.md`; list anything missing.
5. Write `docs/progress/stage-09-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Open and resolve a dispute; vehicle transfer holdback released; push and email received.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 9: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
