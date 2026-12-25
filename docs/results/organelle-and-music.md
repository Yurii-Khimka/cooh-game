# Result — music and the organelle
_Date: 2026-12-25_

## Done
All four steps of the plan. Pictures: `docs/previews/organelle-and-music/` (picture 3 shows all ten looks at once; the game never does).

## Decisions Made
- **Music on pause goes on, softer.** The water is silent on pause as before.
- **The extra of each organelle** (+0.2 energy per second, +10% store, +4% chance, +20% from a big spark) comes from a simulation: each one makes the way to the cell about 5–10% shorter. The table is in `discovering/06_ENERGY_MATH.md`.
- **The folding cannot be missed or broken.** If the game is closed in the middle, the chain folds again after the return.
- **After three organelles the way stops** until the cell (1.16) is built.

## For the owner
- With the real rules the first cell takes about **23 hours**, not the planned 20. Bots spend more time looking for amino acids than the first simulation assumed. The prices were not changed.

## Performance
- Build: 276 KB gzip of 350.
- Music: 110 seconds are made in 9 seconds on a slow machine, away from the drawing. At most about 30 notes at once; finished notes go away.
- FPS with the music on a real computer: not measured.

## Checks
- `npm run check` (98 unit tests) and `npm run test:browser` pass
- The folding, the next chain, the save with organelles, broken data — pass
- Windows 1280, 900, 603 and 390 px wide — pass
- Music: no loud peaks or clicks (measured), quieter than the tones of the game
- Not checked: how the music sounds to a person — the owner listens; Safari, Firefox

## Owner's play test
- 2026-12-25: approved («Так, зливай»), with the numbers and the 23 hours named in the question.
