# Result — nobody swims through others
_Date: 2026-12-27_

## Done
- `src/rules/crowd.ts`: other cells and organisms take in small things with the chances of the player's cell, or push them away. Big ones bounce off each other.
- A creature of some cells and another cell both bounce; before, they swam through each other.
- The energy code keeps the store full for 5 minutes and shows the time.

## Checks
- `npm run check`, `npm run test:browser`: no problems. New tests: `tests/unit/crowd.test.ts`, `tests/unit/help.test.ts`.
- The space grows as fast as before: the first amino acid in it after 62 minutes on average, before 66 (78 games each; the difference is chance).

## Owner's answer
«Так, зливай» (2026-12-27)
