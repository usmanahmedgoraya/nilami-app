# Mobile Stage M-07 — Pre-Auction Chat, Reports & Inspection Appointments

- **Kit Task ID**: `T-10.10`
- **Master Stages**: `Stage 11 (Mobile App)` · **Backend Prerequisite**: `Stage 5 — Auction events and pre-auction` (`CP-5`)
- **Spec Sections**: `10.2`, `11.2`, `11.5`
- **Use Cases**: [UC-20](../use-cases/UC-20.md) (Pre-auction chat), [UC-21](../use-cases/UC-21.md) (Request inspection appointment), [UC-54](../use-cases/UC-54.md) (Inspection no-shows), [UC-60](../use-cases/UC-60.md) (Report user/listing/conversation)
- **Approved Edge Cases**: [EC-09](../edge-cases/EC-09.md) (Item damaged during inspection — buyer must accept inspection terms; either party can report an incident), [EC-13](../edge-cases/EC-13.md) (Contact details hidden in images — chat is text-only in v1, attachments rejected)
- **Target Paths**: `mobile/src/app/chat/`, `mobile/src/features/chat/`, `mobile/src/features/inspections/`

---

## 1. Screens & Artboards

| Screen | Route (`mobile/src/app/...`) | Artboard | Main Contents & Actions |
| :--- | :--- | :--- | :--- |
| Messages Inbox | `chat/index.tsx` | `Inbox.dc.html` | Conversations grouped by lot with last message preview, timestamp, and unread count badge |
| Conversation | `chat/[conversationId].tsx` | `Conversation.dc.html` | Real-time message thread (`conv:join`, `chat:message`), blocked-message notice (`danger-tint` bubble + `danger` reason), Report button |
| Request Inspection | `chat/inspection/[lotId].tsx` | `InspectionRequest.dc.html` | Buyer picks up to **3 preferred time slots**; Seller can *Accept*, *Propose alternative*, or *Decline* |
| Inspection Attendance (`11.5`) | `chat/inspection/[lotId].tsx` | `InspectionAttendance.dc.html` | Post-slot prompt: *"Did the inspection happen?"* (*Yes* / *The other person did not come*) + contest form for accused party (`UC-54`) |

---

## 2. Business & UX Rules

1. **Anti-Circumvention Contact Filter (`UC-20`, `EC-13`)**:
   - Messages are sent via REST/API and delivered over Socket.IO (`chat:message` emits ONLY delivered messages).
   - When the server blocks a message (contact-filter rules from `UC-20`), render the inline blocked notice in a `danger-tint` bubble with `danger` reason text.
   - **Chat is text-only in v1 (`EC-13`)**: no image/file attachment picker in the conversation composer.
2. **Inspection Rules (`UC-21`, `EC-09`)**:
   - Up to 3 proposed slots in `Asia/Karachi` 12-hour display (`9:00 PM`), converted to UTC ISO timestamps on the wire.
   - Buyer MUST accept the inspection terms (visitor is responsible for damage they cause) before the request can be sent (`EC-09`).
   - Either party can *Report an incident* from the appointment; it creates a support item (Nilami does not insure items).
3. **Abuse Reporting (`UC-60`)**:
   - Contextual Report sheet supporting reason selection and optional notes for conversations, listings, users, or reviews.

---

## 3. Acceptance Checklist

- [ ] Real-time conversation inbox & thread sync via `conv:join` / `chat:message`
- [ ] Blocked message displays `danger-tint` notice; composer has no attachment option (`it('EC-13 ...')`)
- [ ] Inspection request blocked until terms accepted; incident report action present (`it('EC-09 ...')`)
- [ ] Inspection 3-slot booking, seller response, and `UC-54` attendance/no-show prompt verified
- [ ] `pnpm --dir mobile run verify` green
