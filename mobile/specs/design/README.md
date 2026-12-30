# Design source

Made with Claude Design on 2026-12-11 (task S0-6). These artifacts are the visual source of truth for Stage 10 (admin) and Stage 11 (mobile).

| Artifact | Link | Contents |
| --- | --- | --- |
| Nilami Design System | https://claude.ai/artifact/F8ACHcidEs74Pnok59SyKN | Tokens (light + dark), type, spacing, radii, status-chip map, brand book |
| Nilami mobile app | https://claude.ai/artifact/DTVHirGzrX6wtD3TmD8o48 | 47 screens at 390×844: spec 11.2 + 11.5, plus 3 Urdu (RTL) screens |
| Nilami admin panel | https://claude.ai/artifact/TbG26dEAFmmBFXVr7xyXW7 | 30 pages at 1440 wide: spec 11.4 + 11.5, plus admin sign-in |

The links are private to the owner until shared.

## Files here

- `tokens.json` — copy of the design system tokens. Map them to Tailwind (admin) and the Expo theme (mobile) in T-9.2 and T-10.1; do not invent other colours.
- `design-system.md` — copy of the design system's brand book (principles, content rules, status-chip map, layout, accessibility).

## Rules for agents

UI tasks implement these designs with the shared tokens. Behaviour, data, validation and copy that states a rule (deadlines, amounts, penalties) come only from the spec. If a design shows something the spec does not define (a field, a button, a rule), stop and propose it in `docs/spec-addendum/` — the design never adds business rules. Sample names, amounts and dates in the designs are examples only.

## Mobile screens

| Screen | Artboard | Canvas page |
| --- | --- | --- |
| Welcome | `Welcome.dc.html` | auth |
| Create account | `Register.dc.html` | auth |
| Verify phone | `VerifyOtp.dc.html` | auth |
| Log in | `Login.dc.html` | auth |
| Reset password | `ResetPassword.dc.html` | auth |
| Home | `Main.dc.html` | browse |
| Search and filters | `Search.dc.html` | browse |
| Auction event | `Event.dc.html` | browse |
| Lot detail | `LotDetail.dc.html` | browse |
| Bid history | `BidHistory.dc.html` | browse |
| Pay deposit | `Deposit.dc.html` | bidding |
| Live room — winning | `LiveRoom.dc.html` | bidding |
| Live room — outbid | `LiveRoomOutbid.dc.html` | bidding |
| Set a maximum | `ProxySheet.dc.html` | bidding |
| You won | `ResultWon.dc.html` | bidding |
| My bids | `MyBids.dc.html` | activity |
| Orders | `Orders.dc.html` | activity |
| Order detail | `OrderDetail.dc.html` | activity |
| Report a problem | `Dispute.dc.html` | activity |
| Second-chance offer | `SecondChance.dc.html` | activity |
| Watchlist | `Watchlist.dc.html` | chat |
| Messages | `Inbox.dc.html` | chat |
| Conversation | `Conversation.dc.html` | chat |
| Request inspection | `InspectionRequest.dc.html` | chat |
| Become a seller | `BecomeSeller.dc.html` | sell |
| Verify identity | `Kyc.dc.html` | sell |
| Payout setup | `PayoutSetup.dc.html` | sell |
| My listings | `MyListings.dc.html` | sell |
| New listing — photos | `NewListing.dc.html` | sell |
| Reserve not met | `ReserveDecision.dc.html` | sell |
| Profile | `Profile.dc.html` | profile |
| Settings | `Settings.dc.html` | profile |
| Notifications | `Notifications.dc.html` | profile |
| Live room — paused | `LiveRoomPaused.dc.html` | exceptions |
| Seller cancel options | `SellerCancel.dc.html` | exceptions |
| Cancellation request | `CancelRequest.dc.html` | exceptions |
| Transfer documents (seller) | `VehicleTransferSeller.dc.html` | exceptions |
| Complete transfer (buyer) | `VehicleTransferBuyer.dc.html` | exceptions |
| Receipts | `Receipts.dc.html` | exceptions |
| To pay | `ToPay.dc.html` | exceptions |
| Did the inspection happen? | `InspectionAttendance.dc.html` | exceptions |
| Change password | `ChangePassword.dc.html` | exceptions |
| Account and data | `AccountData.dc.html` | exceptions |
| Update identity details | `KycUpdate.dc.html` | exceptions |
| Home (Urdu) | `HomeUrdu.dc.html` | urdu |
| Live room (Urdu) | `LiveRoomUrdu.dc.html` | urdu |
| Order detail (Urdu) | `OrderDetailUrdu.dc.html` | urdu |

## Admin pages

| Page | Artboard |
| --- | --- |
| Admin login | `Login.dc.html` |
| Dashboard | `Main.dc.html` |
| KYC queue | `KycQueue.dc.html` |
| KYC review | `KycReview.dc.html` |
| Listing queue | `ListingQueue.dc.html` |
| Listing review | `ListingReview.dc.html` |
| Events | `Events.dc.html` |
| Event builder | `EventBuilder.dc.html` |
| Live monitor | `LiveMonitor.dc.html` |
| Orders | `Orders.dc.html` |
| Deposits | `Deposits.dc.html` |
| Payouts | `Payouts.dc.html` |
| Refunds | `Refunds.dc.html` |
| Ledger | `Ledger.dc.html` |
| Dispute detail | `Disputes.dc.html` |
| Risk flags | `RiskFlags.dc.html` |
| Users | `Users.dc.html` |
| Reports | `Reports.dc.html` |
| Categories | `Categories.dc.html` |
| Settings | `Settings.dc.html` |
| Admin users | `AdminUsers.dc.html` |
| Audit log | `AuditLog.dc.html` |
| System health | `SystemHealth.dc.html` |
| Incidents | `Incidents.dc.html` |
| Cancel event dialog | `EventCancelDialog.dc.html` |
| Void bid dialog | `BidVoidDialog.dc.html` |
| Cancellations | `Cancellations.dc.html` |
| Seller penalties | `SellerPenalties.dc.html` |
| Ownership transfers | `OwnershipTransfers.dc.html` |
| No-show disputes | `NoShowDisputes.dc.html` |

## Colour scheme and stage specs

- `COLOR_SCHEME.md` — the only colour source for code: tokens (light and dark), computed contrast, status and screen-state colours, button states, CSS / Tailwind / React Native snippets and the lint rule.
- `prototype/Nilami-prototype.html` — the working prototype as one file (open it in a browser). It shows behaviour for every flow, including photo upload, loading and offline states, notifications, sign-up and edit profile. Its backend is simulated; do not copy its code.
- Stage specs that reference these files: `docs/stages/NILAMI_STAGES.md`.
