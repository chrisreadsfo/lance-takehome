# Style guide

Sources: lance.live production CSS (tokens read directly) + the app screenshots in `reference/` (local only). Where the two differ, **the app screenshots win** — we're extending the app, not the marketing site.

## Feel
Quiet, monochrome, confident. Black ink on white, hairline borders, generous whitespace. Color is reserved for **meaning** (status, warnings), never decoration. One primary action per screen.

## Type
- **Font:** Plus Jakarta Sans (Lance's UI font, `--lance-font-ui`), fallback `-apple-system, system-ui, sans-serif`. Load via `next/font/google`.
- **Scale (mobile):**
  | Use | Size / weight |
  |---|---|
  | Screen title ("Housekeeping") | 24px / 700 |
  | Big stat ("20") | 28px / 700, tight tracking |
  | Room number in list | 20px / 700 |
  | Row title (name) | 16px / 600 |
  | Body | 15–16px / 400 |
  | Meta ("0 checkouts · 7 refreshes · 1 floor") | 13px / 400, muted |
  | Section label ("FLOOR 2", "NOTE") | 12px / 600, uppercase, letter-spacing .04em, muted |
- Sentence case everywhere. Numbers tabular (`font-variant-numeric: tabular-nums`).

## Color tokens (light mode only for now)
| Token | Value | Use |
|---|---|---|
| `--ink` | `#000000` | Primary text, primary button fill, filled progress segments |
| `--ink-muted` | `#545454` | Secondary text |
| `--ink-subtle` | `#818181` | Meta, placeholders |
| `--canvas` | `#ffffff` | Page background |
| `--surface-2` | `#f4f4f5` | `#1e1e1e` | Search fields, segmented control track, stat chips |
| `--line` | `#e9e9e9` | Hairline borders, row dividers |
| `--track` | `#e4e4e4` | Empty progress segments |
| `--ok` | `#2bca95` (Lance teal) | "Completed", all-assigned state, ok dot |
| `--ok-wash` | `#e8f7f0` | In-progress / success banner background |
| `--warn` | `#b7791f` | Approaching capacity, "Not started" pill text |
| `--warn-wash` | `#fdf3e1` | Not-started pill bg |
| `--danger` | `#c62f3a` (Lance red) | Unassigned alert, over capacity, VD badge text |
| `--danger-wash` | `#fbeaeb` | VD badge / alert bg |
| `--auto` | `#3b82f6` | **Auto-assigned, not yet reviewed** — matches the blue segment in the "Who takes them" sheet |

Room-status tints (from Property grid): VR green wash, VC pale green, OC pale slate, OD amber wash, VD red wash. Always pair the code with a word on first use (e.g. "VD · Vacant dirty").

## Shape & spacing
- Radii: cards/rows **12px**, sheets **20px top**, inputs/search **12px**, buttons & chips & status pills **999px** (pill), room-number chip **6px**.
- Borders: 1px `--line`. Shadows: none on cards; soft shadow only on floating things (toast, bottom sheet).
- Spacing on a 4px grid; page gutter **16px**; list rows ~64px tall; touch targets **≥ 44px**.

## Components (as seen in the app)
- **Primary button:** full-width black pill, white 16px/600 label, pinned to bottom with safe-area padding. Label states the outcome: "Assign 1 room to Elaine".
- **Secondary button:** outlined pill ("More actions").
- **Icon button:** 40px circle — bell on `--surface-2`, "+" filled black.
- **Segmented control:** pill track `--surface-2`, active segment white with tiny shadow ("Assigned · 18 | Unassigned · 2").
- **Filter chips:** pills with count; active = black fill.
- **Avatar:** 40px circle, pastel fill, white initials 13px/600.
- **Housekeeper row (hero component):** avatar · name · "4 of 7" right-aligned · **segmented capacity bar** (one segment per room/work unit; green = done (matches "✓ Done"), grey = still to clean, blue = auto-assigned, awaiting review) · meta line · shift "5A–1P" right-aligned muted.
- **Room row:** large room number, clean type, room type in caps, status badge (`VD`) right-aligned.
- **Bottom sheet:** grabber, title, close (×) circle, search, list.
- **Toast:** black rounded card at the bottom, green ✓, bold title + one muted line ("1 room is with Elaine"). Ours adds **Undo**.
- **Status pill:** small pill, wash bg + colored text ("Not started", "● In progress", "✓ Completed").

## Voice
Short, plain, outcome-first. Lance site: "Hotels, made effortless." / "Run smarter, serve better." App: "Who takes them", "1 room is with Elaine". Tell people what happened and what to do next, never what the system is doing.
