# Result — water and atom
_Date: 2026-12-25_

## Done
All six steps of the plan.

## Decisions Made
- The prototype's feel values work per frame at 60 FPS. The game always runs 60 equal steps a second and draws smoothly between them, so the values stay exactly the same (D-19).
- `scripts/record-prototype.mjs` records the prototype's journey; a unit test compares the game with it.
- New dependency: `@fontsource/unbounded`. The font comes with the game, not from Google.
- Decoration has its own luck, so it never changes what happens in the game.
- `scripts/one-page.mjs` packs the game into one file, to show it to the owner before the merge.

## Warnings
- Not checked: a real graphics card, Safari, Firefox, a touchpad, a screen faster than 60 Hz.
- The font of the hint is a system one. Inter comes with the interface (1.5).

## Performance
- Build: 209 KB gzip of 350.
- 13–27 FPS in the cloud without a graphics card, three tests at the same time. This says nothing about a real laptop.
- Memory: 4.5 → 4.9 MB after 20 changes of the window size and 24 seconds; the number of listeners and elements does not grow. The 30-minute test is not done yet (1.14).

## Checks
- 30 seconds of movement (leading, drift, corner) equal to the prototype to 4 decimal places — pass
- 600 steps in 10 seconds at 30, 60, 75, 120, 144 and 240 FPS — pass
- 20,000 random steps: the player never leaves the screen — pass
- Real mouse in Chromium: leads, stops at the edge, drifts after a release outside the window — pass
- 1280×800, 1440×900, 1920×1080 and a change of size, no console errors — pass
- Look compared next to the prototype: `docs/previews/water-and-atom/`

## Owner's play test
- 2026-12-25: in a narrow window the warm light was cut by a straight line (the prototype has it too). Fixed: the light moves to the left and fades out softly.
- 2026-12-25: the owner approved the movement and asked to merge («Так, зливай»).
