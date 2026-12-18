# Round Table Inn · Housekeeping

A mobile-first MVP for hotel supervisors, built for the Lance take-home. One job: **make sure every dirty room has a housekeeper** — and make that obvious at a glance.

## What it is
- **Mission control** answers the page's question in one look: *Every room has a housekeeper · 36 of 36 rooms assigned*, or a red warning listing the rooms that don't — with a one-tap suggestion for each.
- **Optimistic auto-assign.** The moment a room needs someone (a checkout, a housekeeper going home sick, a forgotten room), the app assigns it — balanced by cleaning **minutes** from Lance's labor standards, not room count, and keeping people on their floors. The supervisor reviews afterwards and changes anything in a tap. Coverage never waits on a busy person.
- **Respect for the supervisor's judgment.** Unassign a room by hand and it's never auto-assigned again — you get a suggestion instead. Every change can be undone.
- **Workload at a glance.** Each housekeeper's bar shows done / to do / newly assigned against their shift, with time free or over.
- **Deterministic, no AI.** Plain rules you can explain and test (`app/_assignment/assign.ts`).

## What it isn't
- Not the housekeeper's app, a rooms list, a property grid, maintenance, or messaging.
- Not connected to a server: three demo scenarios, saved on the device. Tap **SL** (top right) to switch or reset them.
- No sign-in or roles — it assumes the supervisor is signed in.

## Success metric
**Time from a room needing a housekeeper to it having one.** Today that's however long until someone notices; here it's zero taps (auto-assign) and one tap to confirm. Health check: rooms ever showing "needs a housekeeper" for more than a minute.

## Where it breaks down (for now)
- **Auto-assign runs on the phone**, only while the app is open. A real build runs it on the server the moment a room changes, with one shared board for every supervisor.
- **Housekeepers aren't told** when a room is added to their list. Assigned isn't the same as informed.
- **Near-optimal, not optimal, balancing.** LPT (biggest rooms first, each to whoever has used the least of their shift, preferring their floor) plus a repair pass for overshift. Plain LPT is proven within 4/3 of the best balance; our floor preference trades a little of that for tidy sections. On the demo's start-of-day board everyone lands within 3 points of each other, on two floors each. It won't rearrange existing work, and it doesn't weigh priorities (VIPs, early check-ins) yet.
- **Fixed capacity.** Every housekeeper is assumed to clean at the labor-standard pace.

## Next
Auto-swap, integer programming for the daily board, priority-aware assignment, notifying housekeepers, an activity trail, real sync. Full list: [`docs/future-features.md`](docs/future-features.md).

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
npm run dev:phone    # also reachable from a phone on the same Wi-Fi: http://<your-laptop-ip>:3000
npm test             # assignment logic tests (Vitest)
npm run seed         # regenerate the demo data in data/
```

The page lives in `app/page.tsx`; the assignment rules in `app/_assignment/assign.ts`. Layout and conventions are in [`CLAUDE.md`](CLAUDE.md); visual language in [`style-guide.md`](style-guide.md).

## Deploy on Vercel

The easiest way to deploy a Next.js app is the [Vercel Platform](https://vercel.com/new) from the creators of Next.js. See the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for details.
