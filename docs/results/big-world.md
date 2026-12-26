# Result: the big world

_2026-12-26. Decision: D-70. Rules: `discovering/03_MECHANICS.md` → *The big world*; numbers: `discovering/06_ENERGY_MATH.md` → *The big world*._

## Done
- `src/rules/far.ts`: travellers, and who comes in the place of one that left. `src/view/farView.ts` draws them behind the player; a card says that they only pass by.
- `src/rules/space.ts`: what is missing at the player's level comes from far away.
- `src/rules/save.ts`: after a reload things come in seconds and minutes, not after 7–25 minutes.
- Cells come more often, so one touch does less: the way to an organism still takes about a month.
- Test build: the key Y calls a traveller, each time another kind.

## Checked
- `npm run check`: 217 tests, 326 KB of 350.
- What is on the screen at each level, and the pace: bots with the real rules, before and after. The tables are in `06_ENERGY_MATH.md`.
- The browser test.

## Not checked
- Real frame rate with a travelling organism on a real graphics card.
- How fast the *organism* collects energy now: more food swims around it. To be measured with the numbers of evolution (2.2).

## For the owner
- There are only four kinds of amino acids in the game, so amino acids still look alike. Real life has twenty.

## Owner's answer
2026-12-26: «Намагаюся робити, який написав, і додай більше амінокислот.» Read as: do as you wrote (merge and begin evolution), and add more amino acids.
