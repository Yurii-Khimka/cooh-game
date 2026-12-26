# Result — division
_Date: 2026-12-26_

## Done
All four steps of the plan.

## Decisions Made
- **Cells get smaller when there are more of them** (radius 140, 96, 86, 80), so four cells still fit a narrow screen.
- **A division is one soft shape** that gets thin in the middle. At the end the ten looks come back.
- **Other cells come from far away** when the player has a cell. In the version of 1.16 they almost never had time to form: 0–1 visits in 15 hours of active play. Now it is about one visit in an hour.
- An open division is not saved: it begins again after the player comes back.

## Known limits
- With four cells there is nothing new to do until the organism (1.24).
- The card of an organelle opens only for the first cell.
- The way to four cells takes 45–55 hours, a little less than the planned 60, because other cells help.

## Checks
- `npm run check` (137 unit tests) and `npm run test:browser` pass
- Bots with the real rules: `discovering/06_ENERGY_MATH.md`. No untouched game was played to four cells; its pace is counted from its first 25 hours
- Pictures: three looks, joining, a lost cell; 1100 and 390 px wide
- Not checked: Safari, Firefox, FPS on a real computer

## Owner's play test
- 2026-12-26: approved («Так, зливай»).
