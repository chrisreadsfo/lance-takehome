# Future features

Out of scope for the MVP. Candidates for "what I'd build next".

## Direction: a proactive, agentic assistant
The app notices problems and acts first, then asks the manager to confirm. It's built from plain deterministic rules, not a model. Optimistic auto-assign is the first example. Each feature below follows the same pattern: **detect → act or suggest → explain → let the human override.**

## Assignment
- **Integer programming for the daily board.** Today: LPT (biggest rooms first, each to whoever has used the least of their shift, with a floor bonus), then a repair pass for overshift. Plain LPT is proven within 4/3 of the best balance, and it's close in practice — but not optimal, and the floor preference is a tuned trade-off rather than a guarantee. The underlying problem is a *generalized assignment / bin-packing* problem (NP-hard in general, but tiny here). For a handful of open rooms, an exact search is instant; for a full board, an integer-programming or constraint solver (e.g. OR-Tools CP-SAT on the server) can optimize minutes, floors and priorities together — keeping a plain "why" for every pick.
- **Auto-swap.** Let auto-assign also rearrange *existing* work (with the manager's blessing) when that's the only way to clear overshift or keep sections tidy — shown as a proposed swap to approve, not a silent change.
- **Why this pick.** Show a one-line reason on each auto-assigned room ("Already on floor 3", "Most time free"), recorded at the moment of the pick. Built once and pulled back — it needs care to explain the deciding rule, not just a true fact.
- **Suggested next actions.** Propose, or auto-complete, the supervisor's next move: "Give 410 to Elaine", "Call in help, everyone is at capacity", "Move 2 of Gawain's rooms to Lynette, she's ahead". This generalizes the one-tap suggestion on unassigned rooms.
- **Familiarity.** "Gawain has cleaned this room before." Prefer people who know the room, and show it as a reason in "Who takes it?".
- **Learned effective capacity.** Replace fixed shift minutes with each housekeeper's real pace from completed cleans (some people are faster, and suites take some people longer). A simple average is enough to start; no AI needed.
- **Priority-aware assignment.** Weigh arrivals, VIPs, early check-ins and late checkouts so the right rooms get cleaned first.
- **Capacity alerts with a fix.** When the whole crew is at capacity, offer to call in an on-call housekeeper or extend a shift.
- **Rebalance mid-shift.** Spot someone falling behind and suggest moving rooms, not just assigning new ones.

- **Swap to clear overshift by hand.** When someone is over shift, offer a one-tap swap ("Swap 410 from Elaine to Gawain, 307 the other way").
- **Smarter crew status.** Distinguish "Elaine is over shift, but there's a better option" (fixable — suggest the move) from "over shift and no better option" (call in help or extend a shift).

## Trust & reliability
- **Activity trail.** "11:20 Auto-assigned 6 · 11:22 You moved 410 to Lynette". Managers trust what they can audit; doubles as undo across sessions.
- **Real sync.** Auto-assign runs on the server the moment a room changes (not only when a phone has the app open), with one shared board for every supervisor and an offline queue. The sync status line then reports the server round-trip.
- **Tell the housekeeper.** A push when a room is added to their list ("310 added · Suite refresh"). Assigned isn't the same as informed.

## Rooms view
- **Room details everywhere.** Tapping any room — including rooms in a housekeeper's list inside the "Who cleans…" sheet — should open its details.
- **A Rooms tab with search.** Sometimes the manager just wants room 101's details. A by-floor rooms list plus search ("101") would make that one tap. This page stays focused on assignment.

## Housekeeper side
- **One-tap room list.** Each row shows the room, its key facts, and one button for the next action (Start → Done). Comes from the UX critique.

## Polish needed for a real product
- **Data model and storage.** Today: two JSON files (hotel, scenarios) and one board in the browser. A real model: `housekeepers` and `rooms` with properties, plus `shifts` and `assignments` as their own records (so history and audit come free).
- **Long names.** Hotel, housekeeper and room-note names need graceful truncation or wrapping. The demo uses short names ("Round Table Inn") to avoid the "…" problem.
- **Real sign-in and roles.** The demo button stands in for the manager's profile.
