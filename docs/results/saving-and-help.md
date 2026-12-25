# Result — saving, "Start again" and help
_Date: 2026-12-25_

## Done
All four steps of the plan.

## Decisions Made
- **The water is not saved.** The player finds the same molecule, energy and discoveries, and new atoms around.
- **A try without an answer is paid back** when the page closes. The first try, which always holds, is not lost.
- **A hidden tab is also "away".** The browser stops the game there, so the player gets the same energy as with a closed page.
- **The help card does not open by itself.** The first minute of a new player is task 1.13.
- **Two tabs:** the tab the player comes back to takes the newer progress.

## Warnings
- The save lives in one browser on one computer. Cleaning the browser data deletes it. Accounts are 1.18.
- A player can change the save or the clock of the computer. It does not matter until there is a server.
- Not checked: Safari, Firefox, a real graphics card.

## Performance
- Build: 259 KB gzip of 350.

## Checks
- A save brings back the same creature; bad data is refused and the game starts from one atom — pass
- One hour away gives half of the income; 8 hours at most; never over the store — pass
- Browser: the second visit, the hidden tab, another tab, a page without storage — pass
- "Start again" in the middle of a try, with an atom latched on: nothing old stays, also after a reload — pass
- Help stops the world. Esc closes it, and the space bar then means "pause" (a bug found and fixed) — pass
- Screenshots: `docs/previews/saving-and-help/`

## Owner's play test
- 2026-12-25: approved («Так, зливай»).
