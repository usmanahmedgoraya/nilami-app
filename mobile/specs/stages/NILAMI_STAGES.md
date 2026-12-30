---
name: Nilami stage specs (parent)
spec_version: v1.0
children: docs/stages/stage-*.md
colour_spec: docs/design/COLOR_SCHEME.md
registry: docs/stages/stages.json
---

# Nilami — parent stage spec

This is the **parent spec** for building Nilami from an empty repository to production. It does three things:

1. Lists every stage, its own spec file, its order and its status (the registry below).
2. Sets the rules that hold in **every** stage, so the stage files do not repeat them.
3. Explains how to prompt any AI tool so that Claude, Gemini, Copilot and Cursor produce the same result.

It sits between the product spec and the work:

```text
docs/NILAMI_SPEC.md              what the product is (binding rules, use cases, edge cases)
  └─ docs/stages/NILAMI_STAGES.md   THIS FILE: order, status and shared rules for all stages
       ├─ stage-00-…md … stage-13-…md   one spec per stage: goal, scope, tasks, checkpoint, prompts
       ├─ stages.json                 the same registry, machine-readable
       └─ ../design/COLOR_SCHEME.md   the only source of colours for Stages 10–11
            └─ task brief (node scripts/spec/task.mjs <ID>)   what one task must do, generated
```

**Precedence when two documents disagree:** `NILAMI_SPEC.md` (with Approved addendum items) → this file → the stage file → the task brief. The agent reports the conflict instead of choosing.

## 1. Stage registry

Status comes from `docs/progress/status.json` (`unlockedStage: 0`). Only one stage is open for work at a time.

| Stage | Spec file | Goal | Tasks | UCs | Checkpoint | Effort | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | [Spec freeze and agent setup](stage-00-spec-freeze.md) | Every rule an agent will need is decided, written down and versioned; every AI tool gets the same brief; no application code yet. | 7 | 0 | CP-0 | 2–4 days | Unlocked |
| 1 | [Foundation](stage-01-foundation.md) | A monorepo that installs, runs, tests and deploys an empty app. | 7 | 0 | CP-1 | 1 week | Locked |
| 2 | [Identity and access](stage-02-identity-access.md) | People can register, verify their phone, log in safely and manage their account. | 7 | 9 | CP-2 | 1 week | Locked |
| 3 | [Seller verification and payout onboarding](stage-03-seller-verification.md) | Sellers can prove their identity and connect Stripe; admins can review them. | 7 | 7 | CP-3 | 1 week | Locked |
| 4 | [Catalogue and listings](stage-04-catalogue-listings.md) | Verified sellers can create listings that admins approve. | 6 | 7 | CP-4 | 1 week | Locked |
| 5 | [Auction events and pre-auction](stage-05-auction-events.md) | Approved listings go into scheduled events that buyers can browse, watch, ask about and inspect. | 8 | 8 | CP-5 | 1 week | Locked |
| 6 | [Money base and deposits](stage-06-money-deposits.md) | A double-entry ledger, the Stripe provider and refundable deposits that gate bidding. | 5 | 4 | CP-6 | 1 week | Locked |
| 7 | [Bidding engine and live auctions](stage-07-bidding-engine.md) | Correct, concurrent, real-time bidding with proxy, reserve, soft close, pause and resume, voids and event cancellation. | 10 | 8 | CP-7 | 2 weeks | Locked |
| 8 | [Orders, payment and fulfilment](stage-08-orders-fulfilment.md) | Winners pay, items are handed over and inspected, sellers are paid, and every cancellation path refunds correctly. | 12 | 12 | CP-8 | 2 weeks | Locked |
| 9 | [Trust, notifications, receipts and account lifecycle](stage-09-trust-notifications.md) | Disputes, reviews, risk rules, suspensions, all notifications, PDF receipts, vehicle transfers and account closure. | 8 | 11 | CP-9 | 1.5 weeks | Locked |
| 10 | [Admin panel](stage-10-admin-panel.md) | Every admin page in 11.4 and every admin row in 11.5. | 10 | 14 | CP-10 | 2 weeks (parallel with 11) | Locked |
| 11 | [Mobile app](stage-11-mobile-app.md) | Every mobile screen in 11.2 and every mobile row in 11.5. | 11 | 35 | CP-11 | 2.5 weeks (parallel with 10) | Locked |
| 12 | [Hardening and release](stage-12-hardening-release.md) | A secure, load-tested, documented system running on staging and ready for the supervisor demo. | 7 | 0 | CP-12 | 1 week | Locked |
| 13 | [Production launch](stage-13-production-launch.md) | Real users and real money on a provider that works in Pakistan, with legal cover, monitoring and a rollback plan. | 6 | 0 | CP-13 | depends on OQ-01, OQ-02 | Locked |

```mermaid
flowchart LR
  S0[0 Spec freeze] --> S1[1 Foundation] --> S2[2 Identity] --> S3[3 Seller verification] --> S4[4 Listings] --> S5[5 Events] --> S6[6 Money] --> S7[7 Bidding] --> S8[8 Orders] --> S9[9 Trust and notifications]
  S9 --> S10[10 Admin panel]
  S9 --> S11[11 Mobile app]
  S10 --> S12[12 Hardening]
  S11 --> S12
  S12 --> S13[13 Production]
```

Stages 10 and 11 may run in parallel once the API they use is finished (spec 13.3); the gate keeps each to its own folders.

## 2. Stage lifecycle

| State | Meaning | Who moves it |
| --- | --- | --- |
| Locked | Not started. The gate refuses its tasks. | — |
| Unlocked | `unlockedStage` equals this stage. Agents may work on its tasks in order. | Human, after the previous checkpoint demo |
| Checkpoint | All tasks done; agent runs the checkpoint prompt and writes the stage report. | Agent |
| Done | Human demo passed, `checkpoint-<N>` tag pushed, next stage unlocked. | Human |

## 3. Rules for every stage

1. **No brief, no code.** Every task starts with `node scripts/spec/task.mjs <ID>`; the brief is identical in every tool (same brief hash).
2. **One stage, in order.** Only the unlocked stage; tasks in the order of its spec file. Approved edge cases are built inside the task they are tagged to.
3. **Tests first.** Every acceptance criterion and Approved edge case becomes a test named by its ID; the test count never goes down.
4. **The server decides** prices, winners, timers, eligibility and money. Clients show what the server sends.
5. **Money is integer paisa**, time comes from `now()`, every state change goes through the transition maps inside one transaction.
6. **Proposed is not a rule.** Unclear? Add a Proposed row to `docs/spec-addendum/` and ask. Never guess.
7. **Stay in the allowed paths** of the stage (`docs/roadmap/scope.json`). No new dependencies without an ADR.
8. **Colours only from `COLOR_SCHEME.md`** (tokens, never raw hex), text only from i18n files (English + Urdu).
9. **Finish properly:** `pnpm verify` green, task report, commit with the task ID, `task.mjs --done`.
10. **Protected files** (this folder, the spec, roadmap, scripts, `status.json`, `AGENTS.md`) change only by a human; after a change the human runs `node scripts/spec/split.mjs` so every tool sees the new spec hash.

## 4. How to prompt any tool

Every stage file has the same four prompts in section 10:

| Prompt | When | Result |
| --- | --- | --- |
| 10.1 Stage kickoff | Once when the stage is unlocked | Agent reads the specs, checks status, works through all tasks in order |
| 10.2 Single task | You want one task, or to resume | Agent runs that task's brief and finishes it |
| 10.3 Checkpoint | All tasks done | Checks, stage report, demo steps; no new features |
| 10.4 Bug or regression | Something broke | Failing test first, then fix, logged in `docs/regressions.md` |

Tool notes (all of them load `AGENTS.md` automatically through their pointer files):

- **Claude Code:** paste the prompt; the PreToolUse hook blocks edits outside the active task. Skills from `.claude/skills/` load by name.
- **Gemini CLI:** `GEMINI.md` imports `AGENTS.md`; paste the prompt; Git hooks enforce the gate at commit.
- **GitHub Copilot (agent mode / coding agent):** `.github/copilot-instructions.md` and path instructions apply; put the prompt in the chat or the issue body; CI `spec-guard` checks the PR.
- **Cursor / Windsurf:** rules files point to `AGENTS.md`; paste the prompt in agent mode.

Quick start for the current stage:

```bash
node scripts/spec/task.mjs --status      # which stage is unlocked
open docs/stages/stage-00-spec-freeze.md   # copy prompt 10.1 into your agent
```

## 5. Shared design inputs

| Input | File or link | Used by |
| --- | --- | --- |
| Colour scheme (tokens, states, contrast, code) | `docs/design/COLOR_SCHEME.md` | Stages 1 (theme setup), 10, 11, 12 (visual QA) |
| Design system (type, spacing, components) | `docs/design/design-system.md`, `tokens.json` | Stages 10, 11 |
| Mobile and admin canvases, design system artifact | links in `docs/design/README.md` | Stages 10, 11 |
| Working prototype (every flow and state, incl. upload, loading, offline, notifications, sign-up, edit profile) | `docs/design/prototype/Nilami-prototype.html` | Stages 2–11 (behaviour reference) |

The prototype shows behaviour, not code to copy: its backend is simulated in the browser.

## 6. Changing a stage spec

1. A human edits the stage file (or this file) and, if a rule changes, `docs/NILAMI_SPEC.md` too.
2. Run `node scripts/spec/split.mjs`; the spec hash changes, so stale briefs are refused in every tool.
3. Note the change in the next stage report. Agents never edit these files; they propose changes in `docs/spec-addendum/`.
