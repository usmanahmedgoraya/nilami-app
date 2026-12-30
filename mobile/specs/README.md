# Nilami Mobile — Complete Specifications & All Stages (`mobile/specs/`)

This directory is the **Single Source of Truth** for the Nilami React Native / Expo mobile application (`mobile/`), imported and structured from the official Nilami Spec Kit.

---

## 1. Specification Hierarchy

```text
mobile/specs/
├── README.md                                  # Master index & stage roadmap (this file)
├── mobile-architecture.spec.md                # Routing, theme tokens, server clock, sockets, payments, uploads, i18n
├── stages/                                    # All 14 Master Nilami Stages (Stage 0 → Stage 13, CP-0 → CP-13)
│   ├── NILAMI_STAGES.md                       # Parent stage spec & universal stage rules
│   ├── stages.json                            # Machine-readable registry of Stages 0–13
│   └── stage-00-*.md … stage-13-*.md          # Individual stage specs, tasks, checkpoints & agent prompts
├── mobile-stages/                             # 11 Mobile Implementation Stages (M-01 → M-11 / Tasks T-10.1 → T-10.11)
│   └── M-01-*.spec.md … M-11-*.spec.md        # Detailed screen, UX, API, socket, UC & EC specs per mobile stage
├── design/                                    # Official Nilami Design System & Tokens
│   ├── COLOR_SCHEME.md                        # Mandatory light/dark semantic tokens & status chip map
│   ├── design-system.md                       # Typography, spacing, layout, PKR formatting, RTL accessibility
│   ├── tokens.json                            # Machine-readable design tokens
│   ├── README.md                              # All 47 mobile artboards + Urdu RTL screen inventory
│   └── prototype/Nilami-prototype.html        # Interactive behavioural reference prototype
├── use-cases/                                 # UC-01.md … UC-64.md (all product use cases)
├── edge-cases/                                # EC-01.md … EC-67.md (approved & proposed edge cases)
└── templates/
    └── mobile-feature.spec.template.md        # Blueprint for new mobile feature specs
```

---

## 2. All 14 Master Nilami Stages (`stages/`) & Mobile Relevance

| Stage | Master Spec | Checkpoint | Effort | Mobile Relevance & Integration |
| :---: | :--- | :---: | :---: | :--- |
| **0** | [stage-00-spec-freeze.md](./stages/stage-00-spec-freeze.md) | `CP-0` | 2–4 days | Freezes specs, edge-case decisions, design handoff (`S0-6`), and agent rules. |
| **1** | [stage-01-foundation.md](./stages/stage-01-foundation.md) | `CP-1` | 1 week | Expo shell, theme tokens (`COLOR_SCHEME.md`), API health check, money/time conventions. |
| **2** | [stage-02-identity-access.md](./stages/stage-02-identity-access.md) | `CP-2` | 1 week | Unlocks **M-02 Auth** & **M-11 Profile/Devices/Password** APIs (`UC-01..06`, `UC-55`, `UC-58`). |
| **3** | [stage-03-seller-verification.md](./stages/stage-03-seller-verification.md) | `CP-3` | 1 week | Unlocks **M-08 KYC Capture, Signed Uploads & Stripe Payout Onboarding** (`UC-07`, `UC-09`, `UC-57`, `UC-59`). |
| **4** | [stage-04-catalogue-listings.md](./stages/stage-04-catalogue-listings.md) | `CP-4` | 1 week | Unlocks **M-08 6-Step New Listing Wizard & My Listings** (`UC-10..15`, `UC-43`). |
| **5** | [stage-05-auction-events.md](./stages/stage-05-auction-events.md) | `CP-5` | 1 week | Unlocks **M-03 Browse/Search/Lot Detail**, **M-04 Watchlist**, and **M-07 Pre-Auction Chat & Inspections** (`UC-18..21`, `UC-54`, `UC-60`). |
| **6** | [stage-06-money-deposits.md](./stages/stage-06-money-deposits.md) | `CP-6` | 1 week | Unlocks **M-05 Security Deposit & Stripe PaymentSheet** (`UC-22`, `UC-29`, `EC-12`). |
| **7** | [stage-07-bidding-engine.md](./stages/stage-07-bidding-engine.md) | `CP-7` | 2 weeks | Unlocks **M-06 Live Bidding Room**, proxy max, soft-close extensions, pause/resume (`UC-23..28`, `UC-46`, `UC-49`). |
| **8** | [stage-08-orders-fulfilment.md](./stages/stage-08-orders-fulfilment.md) | `CP-8` | 2 weeks | Unlocks **M-09 Orders, Winner Payment, Handover Code, Courier, Cancellations** & **M-10 Second-Chance Offers** (`UC-30..35`, `UC-47`, `UC-48`, `UC-56`, `UC-63`, `UC-64`). |
| **9** | [stage-09-trust-notifications.md](./stages/stage-09-trust-notifications.md) | `CP-9` | 1.5 weeks | Unlocks **M-10 Disputes**, **M-04 Push/In-App Notifications**, **M-09 Vehicle Transfers & PDF Receipts**, **M-11 Account Closure** (`UC-36`, `UC-39..42`, `UC-51..53`, `UC-62`). |
| **10** | [stage-10-admin-panel.md](./stages/stage-10-admin-panel.md) | `CP-10` | 2 weeks | Runs in parallel with Stage 11; admin moderation & live incident controls reflected in mobile states. |
| **11** | [stage-11-mobile-app.md](./stages/stage-11-mobile-app.md) | `CP-11` | 2.5 weeks | **Core Mobile Build Stage**: Tasks `T-10.1` → `T-10.11` delivering all 47 mobile screens (`11.2` + `11.5`) + Urdu RTL (`M-01` → `M-11` below). |
| **12** | [stage-12-hardening-release.md](./stages/stage-12-hardening-release.md) | `CP-12` | 1 week | Light/Dark & English/Urdu visual QA pass across all mobile screens, Maestro E2E flows, preview APK (`T-11.6`). |
| **13** | [stage-13-production-launch.md](./stages/stage-13-production-launch.md) | `CP-13` | Go-Live | Pakistan live payment provider integration, closed beta on physical phones, Play Store & App Store release (`T-13.5`). |

---

## 3. Mobile Implementation Stages (`mobile-stages/`, Execution Order)

These 11 stages expand **Stage 11 (`T-10.1` → `T-10.11`)** into self-contained mobile build specifications aligned with `mobile/src/`:

| Order | Mobile Stage Spec | Kit Task | Backend Prerequisite | Use Cases | Proposed Edge Cases |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **1** | [M-01-scaffold-foundation.spec.md](./mobile-stages/M-01-scaffold-foundation.spec.md) | `T-10.1` | Stage 1 | — | — |
| **2** | [M-02-auth-identity.spec.md](./mobile-stages/M-02-auth-identity.spec.md) | `T-10.2` | Stage 2 | `UC-01..05` | — |
| **3** | [M-03-browse-catalogue.spec.md](./mobile-stages/M-03-browse-catalogue.spec.md) | `T-10.3` | Stages 4–5 | `UC-18` | — |
| **4** | [M-04-watchlist-push.spec.md](./mobile-stages/M-04-watchlist-push.spec.md) | `T-10.4` | Stages 5, 9 | `UC-19` | — |
| **5** | [M-05-deposit-payments.spec.md](./mobile-stages/M-05-deposit-payments.spec.md) | `T-10.5` | Stage 6 | `UC-22` | `EC-12` (Approved) |
| **6** | [M-06-live-bidding-room.spec.md](./mobile-stages/M-06-live-bidding-room.spec.md) | `T-10.6` | Stage 7 | `UC-23..26` | `EC-27*`, `EC-28*`, `EC-29*`, `EC-60*`, `EC-66*` |
| **7** | [M-07-chat-inspections.spec.md](./mobile-stages/M-07-chat-inspections.spec.md) | `T-10.10` | Stage 5 | `UC-20`, `UC-21`, `UC-54`, `UC-60` | `EC-09`, `EC-13` (Approved) |
| **8** | [M-08-sell-flow-kyc.spec.md](./mobile-stages/M-08-sell-flow-kyc.spec.md) | `T-10.9` | Stages 3–4 | `UC-07`, `UC-09..13`, `UC-28`, `UC-57`, `UC-59` | `EC-03`, `EC-14` (Approved) |
| **9** | [M-09-orders-fulfilment.spec.md](./mobile-stages/M-09-orders-fulfilment.spec.md) | `T-10.7` | Stages 8–9 | `UC-30..35`, `UC-47`, `UC-48`, `UC-52`, `UC-53`, `UC-56`, `UC-63`, `UC-64` | `EC-01`, `EC-02` (Approved) |
| **10** | [M-10-disputes-offers.spec.md](./mobile-stages/M-10-disputes-offers.spec.md) | `T-10.8` | Stages 8–9 | `UC-32`, `UC-36`, `UC-62` | `EC-10`, `EC-11`, `EC-15` (Approved) |
| **11** | [M-11-profile-settings-urdu.spec.md](./mobile-stages/M-11-profile-settings-urdu.spec.md) | `T-10.11` | Stages 2, 9 | `UC-06`, `UC-51`, `UC-55`, `UC-58` | `EC-59*` |

> **Rule on `*` (Proposed) Edge Cases**: Per `NILAMI_STAGES.md` Rule #6, Proposed items are documented under Open Questions and MUST NOT be implemented until marked `Approved`.
