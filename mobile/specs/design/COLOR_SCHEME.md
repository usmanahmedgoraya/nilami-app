---
name: Nilami colour scheme
version: 1.0
source_tokens: docs/design/tokens.json
parent: docs/stages/NILAMI_STAGES.md
used_by_stages: [1, 10, 11, 12]
---

# Nilami — colour scheme spec

The **only** source of colour for the admin panel and the mobile app. Every colour in code is a token from this file (CSS variable, Tailwind class or theme key). A raw hex value anywhere under `apps/` is a defect, caught by the lint rule in section 9.

The look: a warm paper ground, one deep green that means "safe, live, yours", ink-black actions, and three signal colours (amber, red, blue) used only with words. Light and dark themes have the same tokens with different values.

## 1. Roles in one sentence each

| Role | Tokens | Means | Never use it for |
| --- | --- | --- | --- |
| Ground | `surface-100` | The page | Cards |
| Raised | `surface-200` | Cards, sheets, action bars, table rows | Page background |
| Sunken | `surface-300` | Tracks, picture slots, chips at rest, skeletons | Buttons |
| Edges | `line`, `line-strong` | Card borders / input borders | Text |
| Text | `ink`, `ink-muted`, `on-ink` | Primary text and the primary button / secondary text / text on ink | Status meaning |
| Brand green | `brand`, `brand-strong`, `brand-tint`, `on-brand` | Live, safe, verified, held, paid, "you're winning", links | Decoration, large backgrounds |
| Warning amber | `warning`, `warning-tint` | Act soon: outbid, closing soon, payment due, paused | Errors |
| Danger red | `danger`, `danger-tint` | Stopped or lost: errors, defaults, disputes, destructive actions | Prices, countdowns |
| Info blue | `info`, `info-tint` | Neutral news: inspection, receipts, system notices | Success |
| Focus | `focus` | 2 px keyboard focus ring | Anything else |
| Scrim | `scrim` | Behind sheets and dialogs | Overlays on photos |

## 2. Tokens

| Token | Light | Dark | Usage |
| --- | --- | --- | --- |
| `surface-100` | `#F5F3EE` | `#111412` | Page background (the warm paper ground). |
| `surface-200` | `#FFFFFF` | `#1A1E1B` | Cards, sheets, bottom action bars, table rows. |
| `surface-300` | `#EEEBE4` | `#242925` | Sunken areas: progress tracks, chips at rest, picture slots. |
| `line` | `#E4E1D9` | `#2E3430` | Card borders and dividers (hairline, 1px). |
| `line-strong` | `#D7D3C9` | `#414843` | Input and secondary-button borders. |
| `ink` | `#15171C` | `#EEF0EC` | Primary text and the primary (ink) button fill. |
| `ink-muted` | `#5B616E` | `#A2A9A4` | Secondary text, labels, timestamps. 4.5:1 on surface-100 and surface-200. |
| `on-ink` | `#FFFFFF` | `#111412` | Text on an ink-filled button. |
| `brand` | `#0A6B4B` | `#43BC88` | Nilami green: live dot, links, success, 'you're winning', verified marks. |
| `brand-strong` | `#08513A` | `#7BD8AE` | Text on brand-tint; pressed/hover of brand. |
| `brand-tint` | `#E3F1EA` | `#14352A` | Positive status panels and chips (winning, held, paid, approved). |
| `on-brand` | `#FFFFFF` | `#08140E` | Text and icons on a brand fill. |
| `warning` | `#8A5200` | `#F2B550` | Attention text: outbid, closing soon, payment due, paused. |
| `warning-tint` | `#FBEFD9` | `#3A2A0E` | Warning panels and chips. |
| `danger` | `#B3261E` | `#F38B83` | Errors, destructive actions, default/forfeit, disputes. |
| `danger-tint` | `#FBE4E1` | `#3E1714` | Error panels and chips. |
| `info` | `#1F5FA8` | `#8CBBF2` | Neutral information: inspection, shipping, receipts. |
| `info-tint` | `#E3EDF8` | `#13294A` | Info panels and chips. |
| `focus` | `#1F5FA8` | `#8CBBF2` | 2px focus ring on every interactive element. |
| `scrim` | `rgba(21,23,28,0.48)` | `rgba(0,0,0,0.6)` | Behind bottom sheets and dialogs. |

## 3. Contrast (computed from the values above, WCAG 2.2)

Text needs 4.5 : 1; icons, borders of controls and the focus ring need 3 : 1. `line-strong` is a decorative edge: inputs also have a label and a filled `surface-200` field, so it is not the only boundary.

| Kind | Pair | Light | | Dark | |
| --- | --- | --- | --- | --- | --- |
| Text | `ink` on `surface-100` | 16.17 : 1 | pass | 16.17 : 1 | pass |
| Text | `ink` on `surface-200` | 17.93 : 1 | pass | 14.70 : 1 | pass |
| Text | `ink` on `surface-300` | 15.06 : 1 | pass | 12.90 : 1 | pass |
| Text | `ink-muted` on `surface-100` | 5.60 : 1 | pass | 7.72 : 1 | pass |
| Text | `ink-muted` on `surface-200` | 6.21 : 1 | pass | 7.02 : 1 | pass |
| Text | `ink-muted` on `surface-300` | 5.22 : 1 | pass | 6.16 : 1 | pass |
| Text | `on-ink` on `ink` | 17.93 : 1 | pass | 16.17 : 1 | pass |
| Text | `brand` on `surface-100` | 5.89 : 1 | pass | 7.76 : 1 | pass |
| Text | `brand` on `surface-200` | 6.53 : 1 | pass | 7.06 : 1 | pass |
| Text | `brand-strong` on `brand-tint` | 8.02 : 1 | pass | 7.81 : 1 | pass |
| Text | `on-brand` on `brand` | 6.53 : 1 | pass | 7.87 : 1 | pass |
| Text | `warning` on `surface-200` | 6.39 : 1 | pass | 9.23 : 1 | pass |
| Text | `warning` on `warning-tint` | 5.61 : 1 | pass | 7.58 : 1 | pass |
| Text | `danger` on `surface-200` | 6.54 : 1 | pass | 7.09 : 1 | pass |
| Text | `danger` on `danger-tint` | 5.38 : 1 | pass | 6.60 : 1 | pass |
| Text | `info` on `surface-200` | 6.44 : 1 | pass | 8.43 : 1 | pass |
| Text | `info` on `info-tint` | 5.44 : 1 | pass | 7.28 : 1 | pass |
| Non-text | `focus` on `surface-100` | 5.81 : 1 | pass | 9.28 : 1 | pass |
| Non-text | `focus` on `surface-200` | 6.44 : 1 | pass | 8.43 : 1 | pass |
| Non-text | `brand` on `surface-300` | 5.48 : 1 | pass | 6.19 : 1 | pass |
| Non-text | `line-strong` on `surface-200` | 1.49 : 1 | decorative only | 1.79 : 1 | decorative only |

All text and control pairs pass in both themes.

## 4. Status colours

One chip style per meaning, everywhere (admin, app, notifications, emails). Chips always carry a word; colour is never the only signal.

| Meaning | Chip (background + text) | Statuses |
| --- | --- | --- |
| Positive / done | `brand-tint` + `brand-strong` | LIVE, LEADING, HELD, PAID_HELD, APPROVED, COMPLETED, PAID, CONFIRMED |
| Waiting on someone | `warning-tint` + `warning` | OUTBID, AWAITING_PAYMENT, CHANGES_REQUESTED, PAUSED, UNDER_REVIEW, ON_HOLD, PENDING_BUYER |
| Stopped / negative | `danger-tint` + `danger` | REJECTED, DEFAULTED, FORFEITED, DISPUTED, CANCELLED, FAILED, BANNED, SUSPENDED |
| Neutral / informational | `info-tint` + `info` | SCHEDULED, SHIPPED, HANDED_OVER, RETURN_REQUESTED, SUBMITTED |
| Inactive | `surface-300` + `ink-muted` | DRAFT, WITHDRAWN, UNSOLD, ENDED_NO_BIDS, RELEASED, EXPIRED, CLOSED |

A new status must be added to this table (human edit) before it is used in code.

## 5. Colour by screen state

| Where | State | Colours |
| --- | --- | --- |
| Live room | Live dot | 7 px `brand` dot + the word "Live" |
| Live room | You're the highest bidder | panel `brand-tint`, text `brand-strong`, icon `brand` |
| Live room | You've been outbid | panel `warning-tint`, text `warning` |
| Live room | Paused | panel `info-tint`, text `info` |
| Live room | Countdown under 2 minutes | timer text `warning`; never `danger`, never flashing |
| Live room | Countdown at zero | "Closing…" in `ink-muted` until the server announces the result |
| Prices | Any amount | `ink`; money is never coloured, except a refund line in `brand-strong` |
| Network | Offline | banner `danger-tint` + `danger`, spinner in `danger` |
| Network | Back online, syncing | banner `info-tint` + `info` |
| Network | Slow connection | banner `warning-tint` + `warning` |
| Loading | Skeleton | `surface-300` block, shimmer highlight `line` |
| Loading | Splash | `brand` fill, `on-brand` text, logo tile `surface-200` with `brand` letter |
| Loading | Progress bar | track `surface-300`, fill `ink` (determinate) or `brand` (indeterminate) |
| Upload tile | Empty | dashed `line-strong` border on `surface-200`, `ink-muted` label |
| Upload tile | Preparing / uploading | photo under `scrim`-strength overlay, white text and progress |
| Upload tile | Failed | overlay + "Retry" button (`ink` / `on-ink`) |
| Upload tile | Rejected | 2 px inset `danger` border, reason in `danger` on `danger-tint` |
| Upload tile | Done | 2 px inset `brand` border, check badge `brand` / `on-brand`, cover badge `ink` / `on-ink` |
| Notifications | Unread row | background `brand-tint` at 55 %, title bold `ink`, 9 px `brand` dot |
| Notifications | Read row | `surface-200`, title regular |
| Notifications | Icon chip | uses the status chip of its kind (positive, waiting, negative, info, inactive) |
| Forms | Input rest / focus / error | border `line-strong` / ring 2 px `focus` / border `danger` + message `danger` |
| Forms | Switch | on `brand` with white knob; off `ink-muted` track (3 : 1 needed for a control state, `line-strong` is too faint) |
| Forms | Disabled field | `surface-300` fill, `ink-muted` text |
| Chat | Blocked message | `danger-tint` bubble with `danger` reason |
| Admin | Sidebar active item | `brand-tint` background, `brand-strong` text |
| Admin | Table row hover | `surface-300` |
| Admin | Destructive confirm | `danger` fill, white text, reason + TOTP required |

## 6. Buttons

| Variant | Rest | Hover / pressed | Disabled | Busy |
| --- | --- | --- | --- | --- |
| Primary | `ink` fill, `on-ink` text | `ink` at 88 % opacity / 80 % | `surface-300` fill, `ink-muted` text | spinner `on-ink`, width kept |
| Secondary | `surface-200` fill, 1 px `line-strong`, `ink` text | `surface-300` fill | `ink-muted` text, `line` border | spinner `ink` |
| Brand (positive confirm: "Accept", "Pay") | `brand` fill, `on-brand` text | `brand-strong` fill | as primary | spinner `on-brand` |
| Destructive | `surface-200`, 1 px `danger`, `danger` text; confirm step uses `danger` fill + white | `danger-tint` fill | as secondary | spinner `danger` |
| Quiet / link | no fill, `brand` text | underline | `ink-muted` | — |
| Quick bid | `surface-200`, `line-strong`, `ink` amount; first (suggested) one `ink` fill | as primary/secondary | 45 % opacity while a bid is in flight or offline | spinner in the tapped button only |

## 7. Dark theme rules

- Same token names; the values in section 2 are already tuned. Never invert colours with a filter.
- Photos and the splash keep their colours; only surfaces and text change.
- Shadows get darker (see `tokens.json` shadows); borders carry more of the structure.
- Test every screen in both themes in Stage 12 visual QA.

## 8. Charts (admin dashboard)

Order of series colours: `brand`, `info`, `warning`, `danger`, `ink-muted`. Gridlines `line`, axis text `ink-muted`. Money series are always `brand`. Never more than five series; group the rest as "Other" in `ink-muted`.

## 9. Implementation

### 9.1 CSS variables (admin, web)

```css
:root, [data-theme="light"] {
  --surface-100: #F5F3EE;
  --surface-200: #FFFFFF;
  --surface-300: #EEEBE4;
  --line: #E4E1D9;
  --line-strong: #D7D3C9;
  --ink: #15171C;
  --ink-muted: #5B616E;
  --on-ink: #FFFFFF;
  --brand: #0A6B4B;
  --brand-strong: #08513A;
  --brand-tint: #E3F1EA;
  --on-brand: #FFFFFF;
  --warning: #8A5200;
  --warning-tint: #FBEFD9;
  --danger: #B3261E;
  --danger-tint: #FBE4E1;
  --info: #1F5FA8;
  --info-tint: #E3EDF8;
  --focus: #1F5FA8;
  --scrim: rgba(21,23,28,0.48);
}
[data-theme="dark"] {
  --surface-100: #111412;
  --surface-200: #1A1E1B;
  --surface-300: #242925;
  --line: #2E3430;
  --line-strong: #414843;
  --ink: #EEF0EC;
  --ink-muted: #A2A9A4;
  --on-ink: #111412;
  --brand: #43BC88;
  --brand-strong: #7BD8AE;
  --brand-tint: #14352A;
  --on-brand: #08140E;
  --warning: #F2B550;
  --warning-tint: #3A2A0E;
  --danger: #F38B83;
  --danger-tint: #3E1714;
  --info: #8CBBF2;
  --info-tint: #13294A;
  --focus: #8CBBF2;
  --scrim: rgba(0,0,0,0.6);
}
@media (prefers-color-scheme: dark) { :root:not([data-theme]) { /* same values as [data-theme="dark"] */ } }
```

### 9.2 Tailwind (admin)

```ts
// tailwind.config.ts — extend only; the default palette is removed
export default {
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
        'surface-100': 'var(--surface-100)',
        'surface-200': 'var(--surface-200)',
        'surface-300': 'var(--surface-300)',
        'line': 'var(--line)',
        'line-strong': 'var(--line-strong)',
        'ink': 'var(--ink)',
        'ink-muted': 'var(--ink-muted)',
        'on-ink': 'var(--on-ink)',
        'brand': 'var(--brand)',
        'brand-strong': 'var(--brand-strong)',
        'brand-tint': 'var(--brand-tint)',
        'on-brand': 'var(--on-brand)',
        'warning': 'var(--warning)',
        'warning-tint': 'var(--warning-tint)',
        'danger': 'var(--danger)',
        'danger-tint': 'var(--danger-tint)',
        'info': 'var(--info)',
        'info-tint': 'var(--info-tint)',
        'focus': 'var(--focus)',
        'scrim': 'var(--scrim)',
    },
  },
};
```

### 9.3 React Native / Expo (mobile)

```ts
// apps/mobile/src/theme/colors.ts
export const colors = {
  light: {
    surface100: '#F5F3EE',
    surface200: '#FFFFFF',
    surface300: '#EEEBE4',
    line: '#E4E1D9',
    lineStrong: '#D7D3C9',
    ink: '#15171C',
    inkMuted: '#5B616E',
    onInk: '#FFFFFF',
    brand: '#0A6B4B',
    brandStrong: '#08513A',
    brandTint: '#E3F1EA',
    onBrand: '#FFFFFF',
    warning: '#8A5200',
    warningTint: '#FBEFD9',
    danger: '#B3261E',
    dangerTint: '#FBE4E1',
    info: '#1F5FA8',
    infoTint: '#E3EDF8',
    focus: '#1F5FA8',
    scrim: 'rgba(21,23,28,0.48)',
  },
  dark: {
    surface100: '#111412',
    surface200: '#1A1E1B',
    surface300: '#242925',
    line: '#2E3430',
    lineStrong: '#414843',
    ink: '#EEF0EC',
    inkMuted: '#A2A9A4',
    onInk: '#111412',
    brand: '#43BC88',
    brandStrong: '#7BD8AE',
    brandTint: '#14352A',
    onBrand: '#08140E',
    warning: '#F2B550',
    warningTint: '#3A2A0E',
    danger: '#F38B83',
    dangerTint: '#3E1714',
    info: '#8CBBF2',
    infoTint: '#13294A',
    focus: '#8CBBF2',
    scrim: 'rgba(0,0,0,0.6)',
  },
} as const;
export type ColorToken = keyof typeof colors.light;
```

Use through `useTheme().colors.brand`; components never import hex values.

### 9.4 Lint rule

- Web: Stylelint `color-no-hex` + `declaration-property-value-disallowed-list` for `color`, `background`, `border-color` outside `theme/`.
- Mobile: an ESLint `no-restricted-syntax` rule for string literals matching `/^#([0-9a-f]{3}|[0-9a-f]{6})$/i` outside `src/theme/`.
- `packages/shared` exports the token names so tests can check that every status in section 4 has a chip mapping.

## 10. Do and don't

| Do | Don't |
| --- | --- |
| Pair every status colour with a word | Use colour alone for win / lose |
| Keep prices and timers `ink` | Make prices green or red |
| Use `warning` for urgency | Flash, pulse or use red for countdowns |
| Use `brand` sparingly so it keeps meaning "safe" | Fill large areas with green |
| Add a new token here first (human edit), then use it | Introduce a one-off hex in a component |

## 11. Changing this file

Only a human edits this file and `tokens.json`, in the same commit, then runs `node scripts/spec/split.mjs`. The contrast table in section 3 is regenerated from the token values; a failing pair blocks the change.
