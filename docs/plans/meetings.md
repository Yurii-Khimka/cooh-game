# Plan — meetings with other organisms
_2026-12-26. A proposal of the Game Designer; the rules and the numbers wait for the owner (Q-15). Decided before: D-48 (energy decides, always with luck, no fights), D-67 (no map, no real players yet), D-68 (what can go badly)._

Only for a player who already has an organism. The guest is led by the game.

## Rules
1. **A guest comes** about three times in an hour of play. Nothing warns of it: it swims in like a traveller. It brings some food with it.
2. **It eats from the same water.** While it is here, it takes some of the food on the screen.
3. **The glow shows its energy.** A bright guest is strong, a pale one is weak. No numbers and no bars.
4. **The player decides about the meeting.** A guest turns to the player slowly and swims slower than a player who steers. Swim away, and after a minute it goes on its way. Swim to it, or stay, and the two may touch.
5. **After a touch they hold each other** for 4–6 seconds and turn around together. Then one pushes the other away.
6. **Energy decides, with luck.** More energy means a better chance, but always between 20% and 80%.
7. **After a meeting** no other guest comes for at least ten minutes.

| How it ends | What happens |
|---|---|
| The player holds the place | The guest leaves some of its energy and swims away |
| The guest is stronger | By luck one of two: it takes some energy, or it takes half of what swims on the screen. Then it leaves |
| The same colour | They do not push. They swim side by side for a while, and both get a little energy |

**What never happens:** the organism does not die, does not lose its changes, its drawings or the energy collected for the next change. While the game is closed, nobody comes.

## Numbers
| What | Value |
|---|---|
| Energy of a guest | 40–120% of the store of an organism with as many changes as the player's |
| Chance of the player | own² / (own² + guest²), from 20% to 80% |
| The player gets | 6 min of income |
| The guest takes | 4 min of income, never more than 10% of the energy |
| Same colour: both get | 3 min of income |

Calculated, not checked with the real rules yet (three meetings an hour, no meeting with the same colour):

| Energy of the player | Chance | Difference in an hour |
|---|---|---|
| 20% of the store | 20% | −2% of the income |
| A half | 32% | +3% |
| Full | 62% | +15% |
| Full, *Hold more* +50% | 75% | +20% |

## How it works with evolution
- *Hold more* gives a better chance. Until now a big store had almost no use.
- *Lose less* makes smaller what a guest takes.
- *Collect faster* fills the store again sooner.

## Look and sound
- The two forms press softly against each other, and small golden sparks go from one to the other. No red, no shaking.
- One short message at the end, and an entry in the journal.
- A quiet sound that fits the music.

## Tasks after the owner's yes
1. Rules, save, unit tests; bots check the numbers and the pace of evolution.
2. Look, sound, texts, a test key.
3. Docs: `03_MECHANICS.md`, `06_ENERGY_MATH.md`; remove what is out of date in `04_COMBAT.md`.

## Questions for the owner
1. Same colour: side by side (proposed), or a meeting like any other?
2. How often: three times an hour (proposed), or more rarely?
3. Can a very rare organism be a guest? Proposed: no, its look stays a secret.
