# Result — the diary
_Date: 2026-12-25_

## Done
All four steps of the plan.

## Decisions Made
- **No "9 of 57".** One creature goes only a part of the way, and a new start clears the diary, so nobody could collect them all.
- **The goal card moved under the buttons** in windows up to 1500 px wide: five buttons and the goal do not fit in one row beside the stages.
- **Discoveries from old saves are there at once.** Old news is not: it was never kept.
- **The news is saved apart from the creature** (`cooh-diary`), so a broken diary cannot break the save.
- One helper now makes both cards (help and diary), and one makes all small drawings.

## Open question for the owner
- Should the pages stay after "Start again", like the collection of organisms? Today they go, as the warning in the game says.

## Performance
- Build: 271 KB gzip of 350.

## Checks
- `npm run check` and `npm run test:browser` pass
- Windows 1600, 1280, 900, 603 and 390 px wide: nothing lies over anything else, the stages are in the middle — pass
- 45 pages and 30 news: the list scrolls, the button stays on the screen — pass
- The world waits, Escape and a click beside close it, broken data is ignored — pass
- Not checked: Safari, Firefox

## Owner's play test
- 2026-12-25: approved («Так, зливай»). The question about "Start again" is still open.
