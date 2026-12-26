# Result — the cell
_Date: 2026-12-26_

## Done
All four steps of the plan.

## Decisions Made
- **The membrane lets in only a part** (D-45, after the owner's first look). The chances are the ones the owner approved. The prices are about 1.3–2 times higher than in the first sketch: with the sketch a copy took only 7–8 hours.
- **The outline of a cell is part of the rules** (`cellShape.ts`), so things hold on to the membrane itself, also in a long or wavy cell.
- **An organelle inside a narrow look moves closer to the middle**, so it never crosses the membrane.

## Known limits
- After the material for a copy is full there is nothing new to do until division (1.27).
- In a small window the cell covers a big part of the screen, and its top can hide under the card of the copy.

## Checks
- `npm run check` (126 unit tests) and `npm run test:browser` pass
- Bots: 12–16 hours of active play for one copy, more than 30 untouched
- All ten looks, the birth, holding on to the membrane, diving, swimming away, another cell; 1280, 900, 603 and 390 px wide
- Not checked: Safari, Firefox, FPS on a real computer

## Owner's play test
- 2026-12-26: approved («Так, зливай»), after the membrane began to choose its food (D-45).
