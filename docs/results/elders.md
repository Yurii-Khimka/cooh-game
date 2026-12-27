# Result — older and stronger things push the player
_Date: 2026-12-27_

## Done
- `src/rules/elders.ts` says who is older and pushes the player. The other one keeps its course.
- Before, proteins, organelles and strong molecules gave way to the player, and the player could swim through another cell after a touch.
- Hooks, captures, joining and knocked-out atoms work as before.

- Something older that almost stands swims on after a touch, so no way stays closed.

## Checks
- `npm run check` and `npm run test:browser`: no problems.
- Unit tests: `tests/unit/elders.test.ts` (who is older, the straight way is closed, a way around, never stuck at the edge).
- Bots: the way to the amino acid did not change (`06_ENERGY_MATH.md` → *Older and stronger things*).

## Fix after the merge
Travellers from far away (organisms, groups of cells) still gave way. Found by the owner. Now they push the player too, with a test.

## Owner's answer
«Так, зливай» (2026-12-27)

The fix: «Так, зливай» (2026-12-27)
