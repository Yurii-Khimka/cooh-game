# Result — new colours, chances with cells, hits, fights of others
_Date: 2026-12-28_

## Done
- **Colours** (D-104): white vacuole – hydrogen, blue mitochondrion – oxygen, orange fat droplet – carbon, violet ribosome – nitrogen. The amino acids have the same colours. Green comes only by luck (2% of organelles).
- **Old creatures** are changed when they are read: orange ones are white now, green ones stay green, single green organelles in others became fat droplets.
- **Cells as food** (D-105): 60, 35, 20 or 10% for one to four cells; the card and the aim show the chance. *Got away* is said when it fails.
- **Hits** (D-106): `src/rules/collisions.ts`. Things that the player holds do not give way.
- **Fights of others** (D-107): `src/rules/duels.ts`. Other organisms take in cells, too.
- The card of an amino acid without one strong pull said *Feeds* and nothing more. Now it shows the strongest pulls.
- The secret door has a green organelle, cell and organism at the end of each list.

## Numbers
The table is in `06_ENERGY_MATH.md` → *The organism eats*.

## Warnings
- A cell gets about 11% less material than before: things bounce off each other on their way to it. A part of this can be luck of the bots. Not changed.
- The plan gave a green organism a half of the energy of a cell. With it green was 24% better than blue, so now it is a quarter: measured, green and blue get about the same (5,280 and 5,150 seconds of income an hour).
- The pale molecules far in the background are only a picture, as in the prototype: they still swim behind everything.

## Checks
- `npm run check`, `npm run test:browser`: no problems. New tests: `colours`, `collisions`, `duels`.

## Owner's answer
«Так, зливай» (2026-12-28)
