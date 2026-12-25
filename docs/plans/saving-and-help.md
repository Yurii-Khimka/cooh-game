# COOH — Plan: saving, "Start again" and help
_Updated: 2026-12-25 · Role: Developer_

## Task
The game remembers the player in this browser, and the player can read the rules, look at an atom and start again (roadmap 1.7 and 1.8).

## Context
- `discovering/08_TECH.md` → *Saving and starting again*; `discovering/06_ENERGY_MATH.md` → *Income* (offline); `discovering/07_UI_UX.md` → *Appears when needed*.
- 1.7 and 1.8 are done together: "Start again" lives in the help card.
- The owner heard "saving is next" on 2026-12-25 and agreed together with the merge of 1.6 and 1.9.

## Steps
1. Save every 5 seconds, when the tab is hidden and when the page closes.
2. Energy for the time away: 50%, at most 8 hours.
3. The help card with the rules; "Start again" with a question.
4. The card of the atom under the cursor.

## Do NOT
- Accounts and a server (1.18). The first minute of a new player (1.13).

## Verification
- Unit tests; the browser check opens the game twice, breaks the save and starts again; the owner looks at it

## Branch
The session's branch, pull request into `main`

## Output
`docs/results/saving-and-help.md`
