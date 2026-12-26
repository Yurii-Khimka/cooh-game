# Result — the calm way
_Date: 2026-12-25_

## Done
All four steps of the plan.

## What was wrong
- A resting player pushed atoms away more strongly than a hunting one (prototype values), so an untouched game almost stood still.
- About one untouched game in seven never reached the amino acid: atoms that came by themselves could not take the place of another atom. Amino acids never joined a resting player at all.

## Decisions Made
- **A quarter of the normal chance, the same price, the same half back.** This alone gives the slower pace.
- **20 seconds without steering** before it begins, so a player who saves energy for a try does not lose it.
- **1–2 minutes of rest** after each answer.
- An atom that comes while there is too little energy only visits, as before.

## Numbers
First amino acid: 1.9 hours for a player, 4.3 hours for an untouched game. Three organelles: about 22 against 48–70 hours. Few runs, so rough numbers.

## Checks
- `npm run check` (103 unit tests) and `npm run test:browser` pass
- An untouched game in the browser: the first atom came to a single carbon after 6.5 minutes of game time, an amino acid came to the chain — pass
- Not built: growth while the game is closed (Q-13)

## Owner's play test
- 2026-12-26: approved («Так, зливай і роби»).
