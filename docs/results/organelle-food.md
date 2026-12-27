# Result — an organelle eats what it loves
_Date: 2026-12-27_

## Done
- An organelle takes in loved atoms, sometimes takes molecules and amino acids apart, very rarely takes in a whole protein (`src/rules/grazing.ts`). It gives energy.
- A cell lets in the atoms that its organelles love more often.
- An organelle has the colour of its kind, so the colour always says what it loves. Its ten forms stay.
- The cards, the dotted line, the card of the creature and the help tell about it.

## Warnings
- The numbers come from few bot games: the play test decides.
- The build is 349 KB of 350 KB: the next feature needs room first.
- An organelle does not eat while the game is closed.

## Checks
- `npm run check`: 259 tests, 9 of them new. `npm run test:browser`: no problems. Bots: `06_ENERGY_MATH.md` → *An organelle eats*.

## Preview
`docs/previews/organelle-and-music/organelle-eats.jpg`

## After the first merge
A loved atom goes in with a chance of 80% (D-90). If not, it flies away and may come again. All food circles around the organelle first, 1.4–3.2 s (D-92).

## Owner's answer
«Так, зливай» (2026-12-27)
