# Result — very rare organisms
_Date: 2026-12-26_

## Done
- Sixteen new forms of organisms, painted by the game in the colour of the creature: `src/view/rareMicro.ts`, `rareLight.ts`, `rareGlass.ts`.
- The game remembers how a creature lived and grew: `src/rules/path.ts`. This decides about its rare form.
- *Your creatures* shows sixteen dark shapes with clues. The found ones are lit.
- The notice at the birth and the journal say that the organism is very rare.
- The secret door shows them too.

## Decisions Made
- All first drawings and the way "luck and path": the owner (D-64).
- Clues, ways and their numbers: the Planner's proposal. Some ways became harder than on the first page, because they came by accident too often: spiral thread, knot, wanderer, shell, veil.
- The veil is painted with fewer pieces than in the first drawing: 8 ms became 3–4 ms. The look is almost the same.

## Checks
- Every form has a test of its way; luck and the way have the right chances; saves with and without a path
- Bots: 22 games to an organism. See `discovering/11_ORGANISMS.md` → *Very rare organisms*
- One frame of a form takes 0.5–3.4 ms without a graphics card; the usual ones 0.5–2
- Build: 323 KB of 350
- Not checked: Safari, Firefox; whether a real player understands the clues

## Owner's answer
- 2026-12-26: approved («Так, зливай»).
