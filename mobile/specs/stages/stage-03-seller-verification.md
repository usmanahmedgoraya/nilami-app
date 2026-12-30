---
stage: 3
name: "Seller verification and payout onboarding"
checkpoint: CP-3
depends_on: [2]
unlocks: 4
tasks: [T-2.1, T-2.2, T-2.3, T-2.4, T-2.5, T-2.6, T-12.12]
use_cases: [UC-11, UC-07, UC-59, UC-08, UC-45, UC-09, UC-57]
edge_cases_approved: [EC-04]
edge_cases_proposed: [EC-61, EC-37, EC-42, EC-67]
spec_sections: [5.3, 9.4, 9.5, 8.8, 8.1, 8.2]
allowed_paths: [apps/api/**, packages/shared/**, packages/api-client/**, infra/**]
skills: [nilami-api-module, nilami-security-review, nilami-money-ledger]
effort: "1 week"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 3 — Seller verification and payout onboarding

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-02-identity-access.md`](stage-02-identity-access.md) · Next: [`stage-04-catalogue-listings.md`](stage-04-catalogue-listings.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

Sellers can prove their identity and connect Stripe; admins can review them.

**Why this stage exists:** Nilami's promise is 'verified sellers'. Sellers must prove identity and be payable before anything they list can be sold.

**Entry condition:** CP-2 passed.  
**Exit condition:** Sellers verified and payout-ready; audit log append-only.  
**Effort:** 1 week

## 2. Scope

**In scope**

- Private file storage with 5-minute signed URLs
- Cloudinary upload signatures for public photos
- KYC submission (CNIC front, back, selfie) and admin review with audit log
- Stripe webhook intake (verified, idempotent)
- Seller payout onboarding (Stripe Connect Express)
- Seller KYC change flow

**Out of scope** (do not start it here)

- Admin UI (Stage 10) — endpoints only

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`apps/api/**` `packages/shared/**` `packages/api-client/**` `infra/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. CNIC images are private: never public URLs, every view audit-logged (UC-08, spec 12).
2. CNIC number stored encrypted; clients only ever see the last digit.
3. A listing can enter an event only if seller KYC is APPROVED and `payouts_enabled` is true (spec 1.6).
4. Uploads: JPG, PNG, WebP; max 10 MB (`upload.maxImageMB`); HEIC rejected with a clear message.

## 4. Design references

- Prototype → Buyer · Sara → Profile → Verify identity (KYC upload screen)
- Prototype → Admin → KYC queue (blurred thumbnails)
- Nilami mobile app canvas → Verification pages
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] KYC endpoints + admin review endpoints
- [ ] Webhook intake with replay protection
- [ ] Audit log table and writer
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-03-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-3`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-2.1** Private file storage | — | EC-61* | 5.3, 9.4 |
| 2 | **T-2.2** Cloudinary signatures | UC-11 | — | 9.4 |
| 3 | **T-2.3** KYC submission | UC-07, UC-59 | EC-37*, EC-42*, EC-67* | 9.5 |
| 4 | **T-2.4** Audit log and admin KYC review | UC-08, UC-45, UC-59 | EC-04 | — |
| 5 | **T-2.5** Stripe webhook intake | — | — | 8.8 |
| 6 | **T-2.6** Seller payout onboarding | UC-09 | — | 8.1, 8.2 |
| 7 | **T-12.12** Seller KYC change | UC-57 | EC-37* | — |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-2.1 — Private file storage

Read: 5.3, 9.4. Build: S3 client, `/media/private-upload` + complete, `private_files` table, signed GET helper with audit logging for admins. Done: wrong size or MIME rejected; no public URL exists.

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-61 Uploads started but never finished | Proposed | A purge job deletes Cloudinary images never saved to a listing and `private_files` rows still `PENDING_UPLOAD` after 24 h. | Orphan older than 24 h removed; newer kept |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-2.2 — Cloudinary signatures

Read: UC-11, 9.4. Build: `/media/image-signature` with folder, formats and size limits. Done: signature verified in test with the Cloudinary SDK.

**Use cases to satisfy:** UC-11 Upload product images

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-2.3 — KYC submission

Read: UC-07, 9.5. Build: `kyc_submissions` table, AES-256-GCM field encryption with key IDs, `/kyc`, `/kyc/me`. Done: CNIC encrypted at rest; resubmission keeps history.

**Use cases to satisfy:** UC-07 Submit seller KYC; UC-59 Submit buyer KYC

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-37 Seller's CNIC expires | Proposed | Store `cnic_expiry` at KYC. Remind 30 days before. An expired CNIC blocks new listings and lot assignment (not existing orders) until a UC-57 update is approved. | Expired CNIC → submit listing returns 403 KYC_REQUIRED |
| EC-42 User under 18 | Proposed | Registration asks for date of birth and blocks under 18; KYC with a date of birth under 18 is rejected automatically. | DOB under 18 → 422 BUSINESS_RULE |
| EC-67 One person runs a seller account and a buyer account | Proposed | Store a keyed hash of the CNIC (`cnic_hmac`) at KYC. One CNIC can have one seller account. A buyer KYC whose CNIC matches a seller is flagged and can never bid on that seller's lots (same as the seller-device rule). | Buyer KYC with seller's CNIC → bid on seller's lot 403 BID_NOT_ALLOWED |

**Review items:** F-22 (Proposed), OQ-12 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-2.4 — Audit log and admin KYC review

Read: UC-08, UC-45. Build: `audit_logs` module (append-only helper), admin KYC list, claim lock, detail with signed URLs, approve/reject, notifications stub. Done: decisions and document views are audit-logged; claim conflict returns 409.

**Use cases to satisfy:** UC-08 Review KYC (admin); UC-45 Audit log; UC-59 Submit buyer KYC

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-04 Admin is also a buyer or seller | Approved | An admin can never review their own KYC or listings, resolve a dispute, void a bid or decide an ownership transfer on an order or lot where they are seller, buyer or bidder. CASL `cannot` rules plus a service check; the queue hides such items from that admin. | Admin approving own listing gets 403; item invisible in their queue |

**Review items:** F-22 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-2.5 — Stripe webhook intake

Read: 8.8. Build: raw-body route, signature check, `webhook_events` table, `stripeWebhook` job dispatcher with a handler registry. Done: duplicate event processed once; bad signature 400.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-2.6 — Seller payout onboarding

Read: UC-09, 8.1, 8.2. Build: `seller_profiles`, `PaymentProvider.onboardSeller` (Express account + Account Link), `account.updated` handler, `/sellers/stripe/*`. Done: payouts flag updated from a fixture webhook.

**Use cases to satisfy:** UC-09 Connect payouts with Stripe

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.7 T-12.12 — Seller KYC change

Read: UC-57. Build: `/kyc/change`, `supersedes_id` and `is_current`, identity-change auto-reject with risk flag, re-review of listings under review on a name change. Done: exactly one current KYC per seller at all times.

**Use cases to satisfy:** UC-57 Update seller KYC details

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-37 Seller's CNIC expires | Proposed | Store `cnic_expiry` at KYC. Remind 30 days before. An expired CNIC blocks new listings and lot assignment (not existing orders) until a UC-57 update is approved. | Expired CNIC → submit listing returns 403 KYC_REQUIRED |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

- UC-11 — Upload product images
- UC-07 — Submit seller KYC
- UC-59 — Submit buyer KYC
- UC-08 — Review KYC (admin)
- UC-45 — Audit log
- UC-09 — Connect payouts with Stripe
- UC-57 — Update seller KYC details

## 8. Checkpoint CP-3

**Agent runs:** File access tests (no public URL, signed URLs expire); webhook duplicate tests.

**Human demo:** Submit KYC, approve it, finish Stripe test onboarding.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 4.

## 9. Risks

- Stripe availability for Pakistani sellers (OQ-01) — keep the payout adapter abstract.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 3 — Seller verification and payout onboarding.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-03-seller-verification.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 3, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 3` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-2.1 — Private file storage
   2. T-2.2 — Cloudinary signatures
   3. T-2.3 — KYC submission
   4. T-2.4 — Audit log and admin KYC review
   5. T-2.5 — Stripe webhook intake
   6. T-2.6 — Seller payout onboarding
   7. T-12.12 — Seller KYC change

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
Continue Nilami Stage 3. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 3 checkpoint (CP-3). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 3` and confirm every task is done or deferred.
2. Run: File access tests (no public URL, signed URLs expire); webhook duplicate tests.
3. Check that every Approved edge case of this stage (EC-04) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-03-seller-verification.md`; list anything missing.
5. Write `docs/progress/stage-03-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Submit KYC, approve it, finish Stripe test onboarding.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 3: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
