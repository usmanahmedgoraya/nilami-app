# Mobile Stage M-11 — Profile, Settings, Account Lifecycle & Complete Urdu (RTL)

- **Kit Task ID**: `T-10.11`
- **Master Stages**: `Stage 11 (Mobile App)` · **Backend Prerequisite**: `Stage 2 (Identity & devices)` & `Stage 9 (Notifications & account closure)` (`CP-9`)
- **Spec Sections**: `10.3`, `11.2`, `11.5`
- **Use Cases**: [UC-06](../use-cases/UC-06.md) (Manage profile & devices), [UC-51](../use-cases/UC-51.md) (Account closure & data export), [UC-55](../use-cases/UC-55.md) (Change password), [UC-58](../use-cases/UC-58.md) (Verify email)
- **Proposed Edge Cases** *(do NOT implement until Approved)*: `EC-59*` (Review item: `OQ-19`)
- **Target Paths**: `mobile/src/app/(tabs)/profile.tsx`, `mobile/src/app/settings/`, `mobile/src/app/notifications.tsx`, `mobile/src/features/profile/`, `mobile/src/features/i18n/`

---

## 1. Screens & Artboards

| Screen | Route (`mobile/src/app/...`) | Artboard | Main Contents & Actions |
| :--- | :--- | :--- | :--- |
| Profile | `(tabs)/profile.tsx` | `Profile.dc.html` | Avatar, verified badges, buyer/seller rating summary, role chips, email verification banner (`UC-58`), quick links to *My Listings / Sell*, *Receipts*, and *Settings* |
| Settings | `settings/index.tsx` | `Settings.dc.html` | Notification preferences per channel, Language toggle (**English** / **اردو**), Active devices list with *Log out everywhere* (`UC-06`), links to *Change password* and *Account & data* |
| Change Password (`11.5`) | `settings/change-password.tsx` | `ChangePassword.dc.html` | Current password, new password + strength rules, session rotation confirmation (`UC-55`) |
| Account & Data (`11.5`) | `settings/account-data.tsx` | `AccountData.dc.html` | *Download my data* export request; *Close account* displaying active blockers (live bids, unpaid orders, open disputes), OTP confirmation, and grace-period notice (`UC-51`) |
| Notifications Inbox | `notifications.tsx` | `Notifications.dc.html` | Unread rows (`brand-tint` at 55% + bold `ink` title + `9px brand` dot), read rows (`surface-200`), status icon chips, *Mark all read*, tap to navigate via `deepLink` |
| Urdu RTL Reference Screens | `(tabs)/index.tsx`, `lot/[id]/live.tsx`, `order/[id]/index.tsx` | `HomeUrdu.dc.html`, `LiveRoomUrdu.dc.html`, `OrderDetailUrdu.dc.html` | Full RTL mirrored layout across the entire application |

---

## 2. Bilingual (English + Urdu RTL) & Accessibility Rules

1. **100% Translation Coverage**:
   - Zero hardcoded UI strings in JSX components — every label, button, validation error, empty state, and status word comes from `en` and `ur` translation catalogues.
2. **Urdu Typography & Numbering (`design-system.md`)**:
   - Urdu body copy uses **`Noto Nastaliq Urdu`** (`urdu-body`: `16px` size, **`32px` double line-height** so Nastaliq ascenders/descenders never clip).
   - Layouts mirror cleanly in RTL (`flexDirection`, directional icons, paddings), while **PKR prices, bid increments, OTP digits, and countdown timers stay in Latin digits (`0-9`)** with tabular `Space Grotesk`.
3. **Switch Control Contrast (`COLOR_SCHEME.md` §5)**:
   - Notification & preference switches use `brand` fill with white knob when ON, and `ink-muted` track when OFF (`>= 3:1` WCAG non-text contrast).

---

## 3. Open Questions / Proposed Edge Cases

- `EC-59*` Missing Urdu translation key fallback to English + unit test enforcing 1:1 key parity between `en` and `ur` dictionaries (`OQ-19`).

---

## 4. Acceptance Checklist

- [ ] Profile, Edit Profile, Email Verification (`UC-58`), Active Devices & Log Out Everywhere (`UC-06`), Change Password (`UC-55`), Data Export & Account Closure (`UC-51`), and Notifications Inbox implemented
- [ ] Switching language between English and Urdu mirrors layout (RTL) cleanly and renders `Noto Nastaliq Urdu` without clipping across all screens
- [ ] `pnpm --dir mobile run verify` green
