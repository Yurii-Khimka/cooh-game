# Result — the cell
_Date: 2026-12-26_

## Done
All four steps of the plan.

## Decisions Made
- **The cursor chooses the food.** In the first version the cell took in everything it touched. Bots then lived only on atoms, because these ate all the saved energy.
- **What the player chooses always holds.** The risk is in the way to it and in the price, not in luck.
- **An organelle inside a narrow look moves closer to the middle**, so it never crosses the membrane.

## Known limits
- After the material for a copy is full there is nothing new to do until division (1.27).
- In a small window the cell covers a big part of the screen, and its top can hide under the card of the copy.

## Checks
- `npm run check` (125 unit tests) and `npm run test:browser` pass
- Bots: about 14 hours of active play for one copy, 28–32 untouched
- All ten looks, the birth, feeding, another cell; 1280, 900, 603 and 390 px wide
- Not checked: Safari, Firefox, FPS on a real computer

## Owner's play test
Waits.
