# Result — energy and the interface
_Date: 2026-12-25_

## Done
All four steps of the plan. Every energy number is in `src/rules/balance.ts`.

## Decisions Made
- **Two buttons for now, not five.** Sound, diary and help have nothing behind them yet. They come with their tasks.
- **The shell of the player turns gold** when there is enough energy for the cheapest atom. The prototype's energy number under the entity is not repeated: the drop shows it.
- In a narrow window the stages and the goal move under the energy.

## Warnings
- Energy has no use until joining exists (1.6).
- The full screen button hides itself where the page may not use full screen.
- In a very low window (about 260 px) the hint covers the goal.
- Not checked: a real graphics card, Safari, Firefox, a touchpad.

## Performance
- Build: 245 KB gzip of 350. The new part is mostly the Inter font (47 KB).
- Memory was not measured again in this task. The 30-minute test is still to do (1.14).

## Checks
- Income, prices, store and the 40 of a spark equal the document — pass
- Energy never goes over the store — pass
- 10 minutes of simulated play: 19–42 sparks caught, fewer than 30 on the screen — pass
- Browser: a spark caught with the mouse gives 40, the shell turns gold — pass
- Browser: pause by space and by button stops the atom and the energy — pass
- Browser: full screen on and off — pass
- No parts over each other at 1280, 861, 603 and 390 px wide — pass
- Screenshots: `docs/previews/energy-and-interface/`

## Owner's play test
- 2026-12-25: approved («Так, зливай»).
