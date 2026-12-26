# Result — anabiosis
_Date: 2026-12-26_

## Done
- Any creature can fall asleep and wake up: a molecule, a chain, organelles, cells, an organism.
- The card "Your creatures" is also the collection.
- A creature moves safely between the two places in the browser: if the browser stops in the middle, it is there twice, never lost.

## Decisions Made
- The key is Z: C is a test key.
- The old name of the storage (`cooh-collection`) stays, so organisms finished before are not lost.
- Two creatures can have the same look, so the picture of a cell is also drawn again when its organelles are other ones.

## Checks
- Unit tests for the numbers: 1% a day, never less than a half, nothing for a molecule
- In the browser: a chain, three cells and an organism fell asleep and woke up with everything they had, also after a reload; ten days cost the cells 10%
- Not checked: Safari, Firefox

## Owner's play test
- 2026-12-26: asked to keep every new game in the list, also one atom. Done.
- 2026-12-26: approved («Так, зливай»).
