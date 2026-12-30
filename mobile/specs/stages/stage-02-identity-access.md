---
stage: 2
name: "Identity and access"
checkpoint: CP-2
depends_on: [1]
unlocks: 3
tasks: [T-1.1, T-1.2, T-1.3, T-1.4, T-1.5, T-1.6, T-12.9]
use_cases: [UC-01, UC-02, UC-58, UC-03, UC-04, UC-05, UC-61, UC-06, UC-55]
edge_cases_approved: [EC-16, EC-17, EC-04]
edge_cases_proposed: [EC-26, EC-42, EC-23, EC-24, EC-25, EC-51, EC-52, EC-28]
spec_sections: [5.2, 9.1, 1.2, 9.2, 6.1]
allowed_paths: [apps/api/**, packages/shared/**, packages/api-client/**, infra/**]
skills: [nilami-api-module, nilami-security-review, nilami-testing]
effort: "1 week"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 2 — Identity and access

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-01-foundation.md`](stage-01-foundation.md) · Next: [`stage-03-seller-verification.md`](stage-03-seller-verification.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

People can register, verify their phone, log in safely and manage their account.

**Why this stage exists:** Everything else depends on knowing who the user is and what they may do.

**Entry condition:** CP-1 passed.  
**Exit condition:** UC-01–06, UC-55 done; abilities matrix tests per role.  
**Effort:** 1 week

## 2. Scope

**In scope**

- Users, sessions, devices tables
- Register, OTP verify, login, refresh rotation, logout, password reset and change
- CASL abilities per role (Buyer, Seller, Admin, Super admin)
- Profile read/update and device registration
- Rate limits and idempotency keys

**Out of scope** (do not start it here)

- KYC (Stage 3)
- Mobile screens (Stage 11) — but the API must support every field the prototype's sign-up and edit-profile screens use

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`apps/api/**` `packages/shared/**` `packages/api-client/**` `infra/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. OTP: 6 digits, stored as `sha256(otp + pepper)` in Redis, 5-minute TTL, constant-time compare (UC-02).
2. 5 wrong OTP attempts invalidate the code; resend after 60 s; max 5 sends per phone per hour; never log OTPs in production (UC-02, EC-16).
3. A phone number belongs to one account; registering a used number returns a 'log in instead' error without revealing account details.
4. Refresh-token reuse revokes the whole session family.
5. Name, city, email, language and notification preferences are editable; the name locks once KYC is SUBMITTED or APPROVED (prototype rule, confirm in S0-2).

## 4. Design references

- Prototype → New user (welcome, phone, OTP, create profile, done) and Profile → Edit profile — API fields must cover these
- Nilami mobile app canvas → Auth pages
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] `/auth/*` and `/me` endpoints with OpenAPI
- [ ] Abilities matrix tests per role
- [ ] Auth security test suite
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-02-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-2`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-1.1** Identity tables | — | — | 5.2 |
| 2 | **T-1.2** Register and OTP | UC-01, UC-02, UC-58 | EC-16, EC-17, EC-26*, EC-42* | 9.1 |
| 3 | **T-1.3** Login, refresh, logout, reset | UC-03, UC-04, UC-05 | EC-23*, EC-24*, EC-25* | 9.1 |
| 4 | **T-1.4** Authorisation | UC-61 | EC-04, EC-51*, EC-52* | 1.2, 9.2 |
| 5 | **T-1.5** Profile and devices | UC-06, UC-58 | — | — |
| 6 | **T-1.6** Rate limits and idempotency | — | EC-28* | 6.1 |
| 7 | **T-12.9** Change password | UC-55 | — | — |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-1.1 — Identity tables

Read: 5.2. Build: migrations and models for `users`, `user_roles`, `user_sessions`, `devices`, with mappers that hide private fields. Done: model tests.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-1.2 — Register and OTP

Read: UC-01, UC-02, 9.1. Build: SMS provider interface + console provider, OTP service on Redis with hashing, attempt and send limits, `/auth/register`, `/auth/otp/send`, `/auth/otp/verify`. Done: every UC-01/UC-02 acceptance criterion.

**Use cases to satisfy:** UC-01 Register account; UC-02 Verify phone with OTP; UC-58 Verify email

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-16 OTP SMS never arrives | Approved | Resend after 60 s (max 5 per hour); after 2 failed sends offer an email OTP if the email is verified; provider delivery status is logged; support can verify manually after a CNIC check. | Email fallback offered after 2 sends |
| EC-17 Two family members share one phone | Approved | One phone number = one account. Registration with a used number returns the generic conflict message; the help text asks each person to use their own number. | Duplicate phone rejected |
| EC-26 Telecom recycles a phone number to a new person | Proposed | The new person's registration gets the generic conflict. Support can release the old number from an account with no login for 12 months after a CNIC check of the new owner; the old account must then verify a new phone at next login. | Release flow audit-logged; old account forced to OTP on a new number |
| EC-42 User under 18 | Proposed | Registration asks for date of birth and blocks under 18; KYC with a date of birth under 18 is rejected automatically. | DOB under 18 → 422 BUSINESS_RULE |

**Review items:** F-21 (Proposed), OQ-13 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-1.3 — Login, refresh, logout, reset

Read: UC-03–UC-05, 9.1. Build: RS256 JWT, refresh rotation with family reuse detection, lockout, reset flow. Done: rotation, reuse and lockout tests.

**Use cases to satisfy:** UC-03 Log in; UC-04 Refresh session and log out; UC-05 Reset password

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-23 App sends two refresh calls at once | Proposed | A rotated refresh token reused within 10 s from the same `device_id` returns the same successor pair instead of triggering reuse detection. Any other reuse still revokes the family. | Two parallel refreshes → both 200, one family; reuse after 11 s → family revoked |
| EC-24 Attacker locks a victim out by entering wrong passwords | Proposed | Lockout counts per (account, device or IP). After 5 failures from an unknown device, that device must pass an OTP step-up; the owner's known devices can still log in. | 5 bad attempts from device A; device B logs in normally |
| EC-25 Probing which phones are registered through login timing | Proposed | Login always runs one bcrypt comparison, against a fixed dummy hash when the user does not exist, and returns the same error for "no such user" and "wrong password". | Response time difference < 20 ms in a test with a stubbed clock; same error code |

**Review items:** F-16 (Proposed), OQ-09 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-1.4 — Authorisation

Read: 1.2, 9.2. Build: CASL `defineAbilityFor` in shared, `authenticate` and `authorize` middlewares, `accessibleBy` helper for list queries. Done: ability matrix unit tests per role.

**Use cases to satisfy:** UC-61 Manage admin users and two-factor sign-in

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-04 Admin is also a buyer or seller | Approved | An admin can never review their own KYC or listings, resolve a dispute, void a bid or decide an ownership transfer on an order or lot where they are seller, buyer or bidder. CASL `cannot` rules plus a service check; the queue hides such items from that admin. | Admin approving own listing gets 403; item invisible in their queue |
| EC-51 Last super admin removes their own role or loses their TOTP device | Proposed | The API refuses to remove, suspend or demote the last active super admin. A break-glass runbook (database script run by the owner, audit-logged) resets TOTP. | Removing the last super admin → 409 |
| EC-52 Admin role revoked while the admin is logged in | Proposed | All their sessions are revoked at once and their KYC and listing claims are released. | Revoked admin's next request → 401; claim released |

**Review items:** F-15 (Proposed), F-24 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-1.5 — Profile and devices

Read: UC-06. Build: `/me`, `/me/devices`, public profile. Done: phone change requires OTP; duplicate push token moves to the new user.

**Use cases to satisfy:** UC-06 Manage profile and devices; UC-58 Verify email

**Review items:** F-21 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-1.6 — Rate limits and idempotency

Read: 6.1. Build: Redis rate limiter classes, `Idempotency-Key` middleware with `idempotency_keys` table and purge job. Done: replay returns the stored response; mismatched body returns 422.

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-28 Network times out after the server committed a bid | Proposed | The client retries with the same key and shows the stored result; it never shows "bid failed" before the retry finishes. | Drop the first response; retry returns the stored 201 |

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.7 T-12.9 — Change password

Read: UC-55. Build: `/me/password`, revoke other sessions, notification, attempt limit. Done: other sessions return 401 afterwards.

**Use cases to satisfy:** UC-55 Change password while logged in

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

- UC-01 — Register account
- UC-02 — Verify phone with OTP
- UC-58 — Verify email
- UC-03 — Log in
- UC-04 — Refresh session and log out
- UC-05 — Reset password
- UC-61 — Manage admin users and two-factor sign-in
- UC-06 — Manage profile and devices
- UC-55 — Change password while logged in

## 8. Checkpoint CP-2

**Agent runs:** Auth security tests: lockout, refresh-token reuse, rate limits, password change.

**Human demo:** Register, OTP, log in, change password.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 3.

## 9. Risks

- SMS cost and delivery in Pakistan — keep the provider behind the adapter (OQ-13).

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 2 — Identity and access.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-02-identity-access.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 2, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 2` and show me the task list with what is already done.

Then do the tasks of this stage in order, one task at a time:
   1. T-1.1 — Identity tables
   2. T-1.2 — Register and OTP
   3. T-1.3 — Login, refresh, logout, reset
   4. T-1.4 — Authorisation
   5. T-1.5 — Profile and devices
   6. T-1.6 — Rate limits and idempotency
   7. T-12.9 — Change password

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
Continue Nilami Stage 2. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 2 checkpoint (CP-2). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 2` and confirm every task is done or deferred.
2. Run: Auth security tests: lockout, refresh-token reuse, rate limits, password change.
3. Check that every Approved edge case of this stage (EC-16, EC-17, EC-04) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-02-identity-access.md`; list anything missing.
5. Write `docs/progress/stage-02-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Register, OTP, log in, change password.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 2: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
