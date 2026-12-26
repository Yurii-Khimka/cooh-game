# Result — organism
_Date: 2026-12-26_

## Done
All four steps of the plan.

## Decisions Made
- **The picture is drawn again 30 times a second** on one canvas, because the cells inside move against each other. The same for divided cells. Only one of the two is drawn at a time, except in the birth.
- **No parameters.** The owner chose "energy decides" while the task was in work (D-48).
- **Another cell cannot take in an organism**, it slides off. This goes with D-48: creatures push each other away.
- **The second colour is a deeper one of the same kind.** Colours of two kinds together looked grey, and nobody could tell the type.
- **Touch follows the new outline:** things hold on to the common membrane of all cells.
- An organism from an older test build gets a new form: its four cells are born again.
- "Start again" with a finished organism also puts it into the collection first: a finished organism is never deleted.

## Known limits
- The organism only swims and collects energy. Nothing else to do until v0.2.
- The collection is kept in the browser, but there is no page to see it until 1.25.
- Old cells change their colour once, because now it comes from the organelles.

## Checks
- `npm run check` and `npm run test:browser` pass
- Pictures: all sixteen forms, all three ways to stand, a joined cell, every step of the division and the birth
- Not checked: Safari, Firefox, FPS on a real computer

## Owner's play test
- 2026-12-26: not approved yet. The owner does not like the look of the organisms ("several silhouettes inside one another") and of the divided cells (round, with space between them). The owner wants cells that press together like bricks under a microscope, and organisms that are soft, kind and made of cells. New variants: `docs/research/concepts-v2`.
- 2026-12-26: the owner likes all the new variants and wants them all in the game, joined by a logic (D-49). Built; waits for the owner's yes.
- 2026-12-26: approved («Так, зливай»).
