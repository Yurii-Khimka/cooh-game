# Result — joining atoms and real molecules
_Date: 2026-12-25_

## Done
All five steps of the plan. The whole way from one atom to an amino acid can be played.

## Decisions Made
- **The size of the player follows the real shape of the molecule.** In the prototype atoms stand in a ring, and the shell grows with their number. Real molecules (D-25) do not fit that ring; the look follows the approved concept v1. The shapes are calculated from the bond formulas, not drawn by hand.
- **The first try always holds**, as `07_UI_UX.md` → *Onboarding* says.
- **The chance is never red.** The prototype shows a low chance in pink-red; `07_UI_UX.md` says "no red, no alarm". A low chance is grey now.
- **A test key for the owner.** In the private test page the F key plays ten times faster. It is not in the public build.

## Warnings
- **A reload starts from zero:** there is no saving yet (1.8).
- After the amino acid the way stops: the chain is 1.11.
- The chemistry of the table still needs its check before release.
- Not checked: a real graphics card, Safari, Firefox, a touchpad.

## Balance: the way to the first amino acid
A bot played with the real rules (28–88 runs for each case, the middle value). Slow runs were cut at the end of the test, so the real values may be a little higher.

| Player | `06_ENERGY_MATH.md` | Bot |
|---|---|---|
| Catches half of the sparks | 2.4 h | about 1.9 h |
| Catches every spark | 1.5 h | about 1.4 h |
| Does not look for sparks | 7.0 h | about 3.1 h |

The calculation did not count temporary bonds that stay, or sparks that touch the player by chance. No number was changed. To look at in 1.19.

## Performance
- Build: 257 KB gzip of 350.
- Memory: 6.3 → 7.1 MB in 45 seconds with 25 joins, up and down, without steady growth. The 30-minute test is still to do (1.14).

## Checks
- The table in the game equals `10_MOLECULES.md` (105 entries); every step adds up; from every entry there is a way to an amino acid — pass
- In all shapes the bonds are equal and no atoms lie on each other — pass
- 400 tries: the share of successes equals the shown chance; the price is taken; a failed try returns half — pass
- Temporary bonds: about 45% latch on, they never take a place, they stay or leave within 6 seconds — pass
- 12 simulated games reach an amino acid — pass
- Browser: a bot with a real mouse reached alanine and glycine in two windows, no errors — pass
- Screenshots: `docs/previews/joining-atoms/`

## Owner's play test
- 2026-12-25: approved («Так, зливай»).
