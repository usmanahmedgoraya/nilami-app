---
stage: 4
name: "Catalogue and listings"
checkpoint: CP-4
depends_on: [3]
unlocks: 5
tasks: [T-3.1, T-3.2, T-3.3, T-3.4, T-3.5, T-3.6]
use_cases: [UC-43, UC-10, UC-15, UC-11, UC-12, UC-13, UC-14]
edge_cases_approved: [EC-03, EC-14, EC-04, EC-13]
edge_cases_proposed: [EC-39, EC-40, EC-50, EC-41, EC-61, EC-62, EC-38]
spec_sections: [1.4, 5.4, 5.8, 6.5]
allowed_paths: [apps/api/**, packages/shared/**, packages/api-client/**, infra/**]
skills: [nilami-api-module, nilami-state-machine, nilami-db-migration]
effort: "1 week"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 4 — Catalogue and listings

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-03-seller-verification.md`](stage-03-seller-verification.md) · Next: [`stage-05-auction-events.md`](stage-05-auction-events.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

Verified sellers can create listings that admins approve.

**Why this stage exists:** Buyers only trust what they can inspect. Listings need fixed categories, required photo angles, ownership documents and a review step.

**Entry condition:** CP-3 passed.  
**Exit condition:** Approved listings ready for events.  
**Effort:** 1 week

## 2. Scope

**In scope**

- Categories with per-category rules (JSON, Zod-validated)
- Listing draft → submit → review (approve, request changes, reject)
- Photo angles per category, verification code photo, ownership documents
- Seller listing management and resubmission

**Out of scope** (do not start it here)

- Auction scheduling (Stage 5)

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`apps/api/**` `packages/shared/**` `packages/api-client/**` `infra/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. 6 to 10 photos per listing (`listing.images.min/max`), first photo is the cover.
2. A verification photo shows the item with the seller's code (e.g. NLM-4821) and the date.
3. Ownership documents are private files (same rules as KYC).
4. Reserve ≥ starting price; reserve is never returned to anyone but the seller (spec 1.6).

## 4. Design references

- Prototype → Seller · Usman → Sell → New listing (4-step wizard with photo upload states)
- Prototype → Admin → Listing queue (photo strip)
- Nilami mobile app canvas → Sell pages; Nilami admin panel canvas → Listing review
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] Listing + media endpoints
- [ ] Review workflow with state machine and golden tests
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-04-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-4`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-3.1** Categories | UC-43 | EC-39*, EC-40*, EC-50* | 1.4, 5.4 |
| 2 | **T-3.2** Listing drafts | UC-10, UC-15 | EC-03, EC-41* | — |
| 3 | **T-3.3** Listing images | UC-11 | EC-14, EC-61* | — |
| 4 | **T-3.4** Ownership documents | UC-12 | EC-62* | — |
| 5 | **T-3.5** Submit and admin review | UC-13, UC-14 | EC-03, EC-04, EC-13, EC-14, EC-38* | 5.8 |
| 6 | **T-3.6** Seller listing views | — | — | 6.5 |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-3.1 — Categories

Read: 1.4, 5.4, UC-43. Build: table, Zod schema for `attribute_schema`, `required_documents` and `rules`, seeders for Automobiles and Electronics with full attribute lists, `GET /categories`, admin CRUD. Done: invalid rules JSON rejected.

**Use cases to satisfy:** UC-43 Manage categories and settings

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-39 Car has a bank lien, unpaid token tax or pending e-challans | Proposed | Automobile attributes add required fields `hasBankLien`, `tokenTaxPaidUpTo`, `pendingChallans`. A false declaration is grounds for an `OWNERSHIP` or `NOT_AS_DESCRIBED` dispute. | Listing without these fields fails validation |
| EC-40 Mobile phone is not PTA-approved | Proposed | Phones in Electronics require `ptaStatus` (`APPROVED`, `NOT_APPROVED`, `PATCHED`) shown on the lot page. A wrong declaration is `NOT_AS_DESCRIBED`. | Phone listing without ptaStatus fails validation |
| EC-50 Admin saves settings that contradict each other | Proposed | Cross-field validation: `softClose.windowSec ≤ lot.minDurationMin × 60`; increment table ascending, contiguous and starting at 0; `deposit.minAmount ≤` category deposit; all durations > 0. | Each bad combination returns VALIDATION_FAILED with the field |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-3.2 — Listing drafts

Read: UC-10, UC-15. Build: `listings` table, dynamic attribute validation from the category schema, CRUD with ownership checks and editability by status. Done: reserve below starting price rejected; non-owner gets 404.

**Use cases to satisfy:** UC-10 Create listing draft; UC-15 Edit or withdraw listing

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-03 Same vehicle or phone listed twice | Approved | On submit, normalise and hash chassis, engine and registration numbers (vehicles) or IMEI/serial (electronics) into `listing_identifiers`. An active duplicate blocks submission with `409 DUPLICATE_ITEM` and raises a risk flag showing both sellers to admins. Identifiers become inactive when a listing is withdrawn, rejected or sold. | Second listing with the same chassis is blocked; after the first is withdrawn it is allowed |
| EC-41 Malformed or reused IMEI | Proposed | IMEIs are checked for 15 digits and a valid Luhn digit before hashing into `listing_identifiers` (EC-03). Stolen-device checks against an external register are OQ-12. | Bad Luhn rejected with VALIDATION_FAILED |

**Review items:** OQ-12 (Open), OQ-16 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-3.3 — Listing images

Read: UC-11. Build: `listing_images`, save, reorder, cover, delete (also on Cloudinary). Done: 6–10 image rule enforced at submit.

**Use cases to satisfy:** UC-11 Upload product images

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-14 Photos copied from another listing or website | Approved | Each listing needs one `VERIFICATION` photo showing the item next to a paper with the listing code shown in the app and the date. Admin checks it in review. | Submit blocked without a verification photo |
| EC-61 Uploads started but never finished | Proposed | A purge job deletes Cloudinary images never saved to a listing and `private_files` rows still `PENDING_UPLOAD` after 24 h. | Orphan older than 24 h removed; newer kept |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-3.4 — Ownership documents

Read: UC-12. Build: `listing_documents`, attach private files, required-type check. Done: submit blocked without every required type.

**Use cases to satisfy:** UC-12 Upload ownership evidence

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-62 Same ownership document photo used by two sellers | Proposed | `private_files.sha256` is filled on upload; the same hash on another seller's listing raises a risk flag for the reviewer. | Second seller with same file hash → risk flag |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-3.5 — Submit and admin review

Read: UC-13, UC-14, 5.8. Build: submit transition, admin queue, approve / reject / request changes with notes, notifications stub, audit log. Done: every listing transition covered by tests.

**Use cases to satisfy:** UC-13 Submit listing for review; UC-14 Review listing (admin)

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-03 Same vehicle or phone listed twice | Approved | On submit, normalise and hash chassis, engine and registration numbers (vehicles) or IMEI/serial (electronics) into `listing_identifiers`. An active duplicate blocks submission with `409 DUPLICATE_ITEM` and raises a risk flag showing both sellers to admins. Identifiers become inactive when a listing is withdrawn, rejected or sold. | Second listing with the same chassis is blocked; after the first is withdrawn it is allowed |
| EC-04 Admin is also a buyer or seller | Approved | An admin can never review their own KYC or listings, resolve a dispute, void a bid or decide an ownership transfer on an order or lot where they are seller, buyer or bidder. CASL `cannot` rules plus a service check; the queue hides such items from that admin. | Admin approving own listing gets 403; item invisible in their queue |
| EC-13 Contact details hidden in images | Approved | Chat is text-only in v1. Listing images are checked during admin review; "contact details in images" is a rejection reason. An optional OCR step (Cloudinary add-on) can pre-flag images. | Rejection reason available; chat API rejects attachments |
| EC-14 Photos copied from another listing or website | Approved | Each listing needs one `VERIFICATION` photo showing the item next to a paper with the listing code shown in the app and the date. Admin checks it in review. | Submit blocked without a verification photo |
| EC-38 Vehicle registered to a previous owner ("open letter") or sold by a dealer | Proposed | The ownership document name must match the KYC legal name; a mismatch is rejected with reason `OWNERSHIP_NAME_MISMATCH`. A dealer path is a business decision (OQ-04). | Mismatch rejected with that reason code |

**Review items:** OQ-04 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-3.6 — Seller listing views

Read: 6.5. Build: `/listings/mine` with status filters and counts. Done: pagination test.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

- UC-43 — Manage categories and settings
- UC-10 — Create listing draft
- UC-15 — Edit or withdraw listing
- UC-11 — Upload product images
- UC-12 — Upload ownership evidence
- UC-13 — Submit listing for review
- UC-14 — Review listing (admin)

## 8. Checkpoint CP-4

**Agent runs:** Listing state-machine table test; duplicate-item tests.

**Human demo:** Create a listing with photos and documents, approve it.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 5.

## 9. Risks

- Image moderation load — keep review notes structured so admins can request specific angles.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 4 — Catalogue and listings.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-04-catalogue-listings.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 4, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 4` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-3.1 — Categories
   2. T-3.2 — Listing drafts
   3. T-3.3 — Listing images
   4. T-3.4 — Ownership documents
   5. T-3.5 — Submit and admin review
   6. T-3.6 — Seller listing views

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
Continue Nilami Stage 4. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 4 checkpoint (CP-4). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 4` and confirm every task is done or deferred.
2. Run: Listing state-machine table test; duplicate-item tests.
3. Check that every Approved edge case of this stage (EC-03, EC-14, EC-04, EC-13) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-04-catalogue-listings.md`; list anything missing.
5. Write `docs/progress/stage-04-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Create a listing with photos and documents, approve it.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 4: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
