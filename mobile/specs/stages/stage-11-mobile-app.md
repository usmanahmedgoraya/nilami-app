---
stage: 11
name: "Mobile app"
checkpoint: CP-11
depends_on: [10]
unlocks: 12
tasks: [T-10.1, T-10.2, T-10.3, T-10.4, T-10.5, T-10.6, T-10.10, T-10.9, T-10.7, T-10.8, T-10.11]
use_cases: [UC-01, UC-02, UC-03, UC-04, UC-05, UC-18, UC-19, UC-22, UC-23, UC-24, UC-25, UC-26, UC-20, UC-21, UC-60, UC-07, UC-09, UC-10, UC-11, UC-12, UC-13, UC-28, UC-59, UC-30, UC-31, UC-32, UC-33, UC-34, UC-35, UC-63, UC-64, UC-36, UC-62, UC-06, UC-58]
edge_cases_approved: []
edge_cases_proposed: [EC-27, EC-28, EC-29, EC-60, EC-66, EC-59]
spec_sections: [4.6, 11.1, 10.3, 8.3, 7.2, 10.2, 11.2]
allowed_paths: [apps/mobile/**, packages/api-client/**, docs/design/**]
skills: [nilami-mobile-ui, nilami-testing]
effort: "2.5 weeks (parallel with 10)"
parent: NILAMI_STAGES.md
colour_spec: ../design/COLOR_SCHEME.md
---

# Stage 11 — Mobile app

> Part of [`NILAMI_STAGES.md`](NILAMI_STAGES.md) (the parent spec). Previous: [`stage-10-admin-panel.md`](stage-10-admin-panel.md) · Next: [`stage-12-hardening-release.md`](stage-12-hardening-release.md).
> This file says **what** the stage delivers and **how to prompt it**. The rules themselves live in `docs/NILAMI_SPEC.md`; task briefs come from `node scripts/spec/task.mjs <ID>`. If this file and the spec disagree, the spec wins and the difference is reported.

## 1. Goal

Every mobile screen in 11.2 and every mobile row in 11.5.

**Why this stage exists:** Buyers and sellers live in the mobile app. It must be fast on a mid-range Android phone, clear on a slow network and available in Urdu.

**Entry condition:** CP-10 passed (or CP-9 if run in parallel); mobile design exported to docs/design/.  
**Exit condition:** Every mobile screen of 11.2 and 11.5.  
**Effort:** 2.5 weeks (parallel with 10)

## 2. Scope

**In scope**

- Expo scaffold, theme from tokens, i18n (English + Urdu RTL)
- Auth: welcome, phone, OTP, create profile
- Browse, lot detail with gallery, watchlist, push
- Deposit and PaymentSheet
- Live room
- Sell flow with photo upload (angles, progress, retry, verification code)
- Chat and inspections, orders, disputes and offers
- Profile, edit profile, notification settings, notifications inbox
- Loading (splash, skeletons), offline and reconnecting states

**Out of scope** (do not start it here)

- New API endpoints

**Paths an agent may change** (`docs/roadmap/scope.json`, enforced by the gate):

`apps/mobile/**` `packages/api-client/**` `docs/design/**` plus always-allowed `docs/progress/**`, `docs/adr/**`, `docs/spec-addendum/**`, `docs/runbooks/**`, `docs/regressions.md`.

## 3. Business rules for this stage

Short reminders of the rules this stage must enforce. The full, binding text is in the spec sections listed in each task.

1. Skeletons match the real layout; spinners only inside buttons and tiles.
2. Offline: show a banner, freeze bid buttons, refuse actions locally; on reconnect resync lot state before enabling bids.
3. A bid button shows a spinner and disables the other quick bids until the server answers; the idempotency key is reused on retry (matches EC-27/EC-28 once Approved in Stage 0).
4. Photo upload: resize to 2048 px, strip EXIF location, max 10 MB, HEIC rejected, failed uploads retry per tile.
5. Touch targets ≥ 44 px, bid buttons 52 px; colour never the only signal.
6. Known prototype deviations the app must NOT copy: none open — the prototype was aligned to spec values (OTP resend 60 s, 10 MB limit).

## 4. Design references

- Nilami mobile app canvas — 47 artboards, the source of truth for layout
- `docs/design/prototype/Nilami-prototype.html` — behaviour of every flow, including upload, loading, offline, notifications, sign-up and edit profile
- Components page in the prototype for every state
- `docs/design/COLOR_SCHEME.md`
- Colours, states and contrast: [`../design/COLOR_SCHEME.md`](../design/COLOR_SCHEME.md)

## 5. Deliverables

- [ ] Every mobile screen of spec 11.2 and mobile row of 11.5
- [ ] Maestro critical flows
- [ ] Urdu strings complete
- [ ] Task report for every task in `docs/progress/tasks/`
- [ ] Stage report `docs/progress/stage-11-report.md` from `STAGE_REPORT_TEMPLATE.md`
- [ ] Git tag `checkpoint-11`

## 6. Tasks (in this order)

| # | Task | Use cases | Edge cases | Spec sections |
| --- | --- | --- | --- | --- |
| 1 | **T-10.1** Scaffold | — | — | 4.6, 11.1 |
| 2 | **T-10.2** Auth screens | UC-01, UC-02, UC-03, UC-04, UC-05 | — | — |
| 3 | **T-10.3** Browse | UC-18 | — | — |
| 4 | **T-10.4** Watchlist and push | UC-19 | — | 10.3 |
| 5 | **T-10.5** Deposit and PaymentSheet | UC-22 | — | 8.3 |
| 6 | **T-10.6** Live room | UC-23, UC-24, UC-25, UC-26 | EC-27*, EC-28*, EC-29*, EC-60*, EC-66* | 7.2, 10.2 |
| 7 | **T-10.10** Chat and inspections | UC-20, UC-21, UC-60 | — | — |
| 8 | **T-10.9** Sell flow | UC-07, UC-09, UC-10, UC-11, UC-12, UC-13, UC-28, UC-59 | — | — |
| 9 | **T-10.7** Orders | UC-30, UC-31, UC-32, UC-33, UC-34, UC-35, UC-63, UC-64 | — | — |
| 10 | **T-10.8** Disputes and offers | UC-32, UC-36, UC-62 | — | — |
| 11 | **T-10.11** Profile, settings, Urdu | UC-06, UC-58 | EC-59* | 11.2 |

`*` = Proposed: not a rule until a human approves it. Build nothing for it; list it under open questions.

### 6.1 T-10.1 — Scaffold

Read: 4.6, 11.1. Expo Router, providers, theme, api-client with refresh, secure token storage, device ID, Sentry, EAS profiles. Done: development build runs on Android.

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.2 T-10.2 — Auth screens

Read: UC-01–UC-05. Done: register → OTP → home on a device.

**Use cases to satisfy:** UC-01 Register account; UC-02 Verify phone with OTP; UC-03 Log in; UC-04 Refresh session and log out; UC-05 Reset password

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.3 T-10.3 — Browse

Read: UC-18. Home, search, event, lot detail, gallery, bid history. Done: list virtualisation and pull-to-refresh.

**Use cases to satisfy:** UC-18 Browse upcoming and live auctions

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.4 T-10.4 — Watchlist and push

Read: UC-19, 10.3. Watch toggle, list, push registration and deep links. Done: tapping a push opens the lot.

**Use cases to satisfy:** UC-19 Watchlist

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.5 T-10.5 — Deposit and PaymentSheet

Read: UC-22, 8.3. Done: test-card deposit reaches `HELD` in the UI.

**Use cases to satisfy:** UC-22 Pay security deposit

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.6 T-10.6 — Live room

Read: UC-23–UC-26, 7.2, 10.2. Socket hook updating the query cache, server-synced timer, quick bids, proxy sheet, outbid and extension states, reconnect handling. Done: state reducer tests; two devices see the same price.

**Use cases to satisfy:** UC-23 Join a live lot room; UC-24 Place a manual bid; UC-25 Set or raise a proxy maximum; UC-26 Soft close extension

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-27 User double-taps a quick-bid button | Proposed | The client creates one `Idempotency-Key` per bid intent and reuses it until a response arrives; buttons stay disabled while a bid is in flight. The server stores one bid. | Two identical requests with one key → one bid row; UI test: second tap ignored |
| EC-28 Network times out after the server committed a bid | Proposed | The client retries with the same key and shows the stored result; it never shows "bid failed" before the retry finishes. | Drop the first response; retry returns the stored 201 |
| EC-29 Buyer's own internet or power fails in the last minute | Proposed | No pause: the platform is healthy. The live room offers "Set a maximum" when a user joins in the last 10 minutes and after every reconnect, and the deposit screen states that connection problems on the buyer's side do not extend a lot. | No incident opened; proxy prompt shown after reconnect |
| EC-60 Phone clock is hours wrong | Proposed | Timers use the server offset (7.2). If the offset is more than 5 minutes, show "Your phone's time is wrong" without changing the timer. | Offset 2 h → banner, timer correct |
| EC-66 Bid arrives when the 30-minute extension cap is used up | Proposed | The bid is accepted if before `end_at` but does not extend; the live room shows "No more extensions". | Cap reached → bid accepted, end unchanged, banner shown |

**Review items:** BR-08 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.7 T-10.10 — Chat and inspections

Read: UC-20, UC-21. Inbox, conversation over sockets, blocked notice, inspection request. Done: blocked message shows the notice.

**Use cases to satisfy:** UC-20 Pre-auction chat; UC-21 Request an inspection appointment; UC-60 Report a user, listing, conversation or review

**Review items:** BR-06 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.8 T-10.9 — Sell flow

Read: UC-07, UC-09–UC-13, UC-28. Become a seller, KYC capture, payout onboarding, listing wizard, my listings, reserve decision. Done: listing submitted from a device reaches the admin queue.

**Use cases to satisfy:** UC-07 Submit seller KYC; UC-09 Connect payouts with Stripe; UC-10 Create listing draft; UC-11 Upload product images; UC-12 Upload ownership evidence; UC-13 Submit listing for review; UC-28 Reserve not met; UC-59 Submit buyer KYC

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.9 T-10.7 — Orders

Read: UC-30–UC-35. Order timeline, pay, handover code, seller handover with photos, courier, accept. Done: full happy path on staging.

**Use cases to satisfy:** UC-30 Pay for a won lot; UC-31 Payment default; UC-32 Second-chance offer; UC-33 Hand over with the code (in person); UC-34 Ship by courier (optional path); UC-35 Inspect and accept; UC-63 Buyer does not come to collect; UC-64 Buyer took the item but will not share the code

**Review items:** F-26 (Proposed)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.10 T-10.8 — Disputes and offers

Read: UC-32, UC-36. Done: dispute with evidence upload; accept a second-chance offer.

**Use cases to satisfy:** UC-32 Second-chance offer; UC-36 Open a dispute; UC-62 Post-completion claim

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

### 6.11 T-10.11 — Profile, settings, Urdu

Read: UC-06, 11.2. Notification preferences, language switch, devices, log out everywhere. Done: every string comes from the translation files.

**Use cases to satisfy:** UC-06 Manage profile and devices; UC-58 Verify email

| Edge case | Status | Expected behaviour | Test |
| --- | --- | --- | --- |
| EC-59 Urdu text missing for a notification or screen | Proposed | Fall back to English and log a warning; a unit test fails if any key exists in one language only. | Missing key test |

**Review items:** OQ-19 (Open)

**Done when:** every acceptance criterion of its use cases and every Approved edge case above has a passing test, `pnpm verify` is green, and the task report is written.

## 7. Use cases covered

- UC-01 — Register account
- UC-02 — Verify phone with OTP
- UC-03 — Log in
- UC-04 — Refresh session and log out
- UC-05 — Reset password
- UC-18 — Browse upcoming and live auctions
- UC-19 — Watchlist
- UC-22 — Pay security deposit
- UC-23 — Join a live lot room
- UC-24 — Place a manual bid
- UC-25 — Set or raise a proxy maximum
- UC-26 — Soft close extension
- UC-20 — Pre-auction chat
- UC-21 — Request an inspection appointment
- UC-60 — Report a user, listing, conversation or review
- UC-07 — Submit seller KYC
- UC-09 — Connect payouts with Stripe
- UC-10 — Create listing draft
- UC-11 — Upload product images
- UC-12 — Upload ownership evidence
- UC-13 — Submit listing for review
- UC-28 — Reserve not met
- UC-59 — Submit buyer KYC
- UC-30 — Pay for a won lot
- UC-31 — Payment default
- UC-32 — Second-chance offer
- UC-33 — Hand over with the code (in person)
- UC-34 — Ship by courier (optional path)
- UC-35 — Inspect and accept
- UC-63 — Buyer does not come to collect
- UC-64 — Buyer took the item but will not share the code
- UC-36 — Open a dispute
- UC-62 — Post-completion claim
- UC-06 — Manage profile and devices
- UC-58 — Verify email

## 8. Checkpoint CP-11

**Agent runs:** Maestro critical flows; manual test on a real Android phone.

**Human demo:** Full buyer and seller journey on two phones.

**Stage is done when all are true:**

- Every task in section 6 has a report with `Status: done` (or is listed as deferred in `status.json`).
- `pnpm verify:full` and the checkpoint suites above pass on a clean clone.
- The test count did not go down; no Approved edge case lacks a test named by its ID.
- The human demo passed and the human set `unlockedStage` to 12.

## 9. Risks

- Low-end Android performance in the live room — throttle renders, no heavy animations.

## 10. Prompts

Paste these into any agent (Claude Code, Gemini CLI, Copilot agent mode, Cursor). They are identical for every tool on purpose: the brief and the gate do the rest.

### 10.1 Stage kickoff (once, at the start of the stage)

```text
You are working on **Nilami**, Stage 11 — Mobile app.

Before you write anything:
1. Read `AGENTS.md`, then `docs/stages/NILAMI_STAGES.md`, then `docs/stages/stage-11-mobile-app.md` in full.
2. Run `node scripts/spec/task.mjs --status`. If `unlockedStage` is lower than 11, stop and tell me; do not work ahead.
3. Run `node scripts/spec/task.mjs --stage 11` and show me the task list with what is already done.
4. This stage builds UI: read `docs/design/COLOR_SCHEME.md` and `docs/design/design-system.md`, and open the design canvas and prototype listed in section 4 of the stage spec. Use tokens only; no raw hex colours.

Then do the tasks of this stage in order, one task at a time:
   1. T-10.1 — Scaffold
   2. T-10.2 — Auth screens
   3. T-10.3 — Browse
   4. T-10.4 — Watchlist and push
   5. T-10.5 — Deposit and PaymentSheet
   6. T-10.6 — Live room
   7. T-10.10 — Chat and inspections
   8. T-10.9 — Sell flow
   9. T-10.7 — Orders
   10. T-10.8 — Disputes and offers
   11. T-10.11 — Profile, settings, Urdu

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
Continue Nilami Stage 11. Run `node scripts/spec/task.mjs <TASK_ID>` for the task below, read the full brief, then build it test-first inside the stage's allowed paths. Finish with `pnpm verify`, the task report and `node scripts/spec/task.mjs --done`.

Task: <TASK_ID> <title>
Extra context from me (optional): <paste here>
```

### 10.3 Checkpoint (end of the stage)

```text
Nilami Stage 11 checkpoint (CP-11). Do not write new features.
1. Run `node scripts/spec/task.mjs --stage 11` and confirm every task is done or deferred.
2. Run: Maestro critical flows; manual test on a real Android phone.
3. Check that every Approved edge case of this stage (none) has a test named by its ID, and that the test count did not go down since the last checkpoint.
4. Compare what was built with section 5 (Deliverables) and section 8 of `docs/stages/stage-11-mobile-app.md`; list anything missing.
5. Write `docs/progress/stage-11-report.md` from `docs/progress/STAGE_REPORT_TEMPLATE.md`, including open questions and Proposed items still waiting.
6. Give me the manual demo steps: Full buyer and seller journey on two phones.
Do not change `status.json`; I unlock the next stage myself after the demo.
```

### 10.4 Bug or regression

```text
A regression or bug was found in Nilami Stage 11: <describe what happened, expected vs actual>.
1. Find the task it belongs to and start a follow-up: `node scripts/spec/task.mjs <TASK_ID>-fix1`.
2. Write a failing test that reproduces it first, then fix it inside the allowed paths.
3. Add a line to `docs/regressions.md`, run `pnpm verify`, write the task report, `--done`.
```
