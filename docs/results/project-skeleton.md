# Result — project skeleton
_Date: 2026-12-25_

## Done
All six steps of the plan.

## Decisions Made
- TypeScript 6.0, not 7: the lint tool does not support 7 yet.
- `pixi.js/unsafe-eval` is on: the game also works on pages that forbid eval.
- The gradient is drawn once at half size and stretched, not every frame.

## Warnings
- Publishing works only after the repository is public and Pages is switched on (Settings → Pages → Source: GitHub Actions).
- The workflows have not run on GitHub yet.

## Performance
- Build: 156 KB gzip of 350.
- About 30 FPS in the cloud, which has no graphics card. **This says nothing about a real laptop.** Check with `?meter` on a real computer.
- A long memory test was not done: the scene is still empty.

## Checks
- `npm run check`: lint, types, 4 tests, build, size — pass
- `npm run test:browser`: two screen sizes, change of window size, no console errors, meter hidden from players — pass
- Screenshots: `docs/previews/project-skeleton/`

## QA
Not started: there is nothing to play yet.

## Design review
Not needed
