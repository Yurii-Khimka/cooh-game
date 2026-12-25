# 06 — Energy Math

Every energy number lives here. **Any balance change goes through the Game Designer and this file.** The Developer never changes a balance number alone.

## Balance target
**The first cell after about 20 hours of play** (about a week, 2–4 hours a day).

## The world: how a sector shares energy
A sector gets a fixed inflow **once a minute**. It is divided by weight:

```
share_i = inflow × w_i / (sum of all w)
```

| Entity | Weight w |
|---|---|
| Atom | 1 |
| Molecule | 5 |
| Amino acid | 15 (estimate — this stage was added later) |
| Organelle | 25 |
| Cell | 125 |
| Organism | 625 |

Each level weighs 5 times more than the one before. The amino acid is the exception.

**New energy comes only from the sun.** Fights only move the energy that already exists.

Example without amino acids: 9,000 atoms, 900 molecules, 90 organelles, 9 cells and 1 organism give a total weight of 17,500. If the sector gives 17,500 energy a minute, an atom gets 1 a minute (~0.006%) and the organism gets 625 (~3.6%).

## The player: prototype values
Read from the code of `prototype/v0-concept/index.html`. Starting values for the new game.

### Income
| Source | Value |
|---|---|
| Energy at the start | 120 |
| Passive | 0.25 per second + 0.15 per second for each oxygen |
| Big spark | +40; one every 14–26 s; the player must touch it |
| Small gold particles | picture only, they give nothing |
| Hooked to a molecule | +3 per second |
| Molecule absorbed | +30% of its energy |
| Offline | 50% of the passive income, for at most 8 hours |

### Atoms
| Atom | Base price | Gives |
|---|---|---|
| H | 180 | +1% chance (all bonuses together: at most +15%) |
| O | 240 | +0.15 energy per second |
| N | 420 | mutability (no effect in the prototype) |
| C | 500 | +200 energy store |

```
atom price        = base price × (1 + 0.22 × (atoms − 1))
energy store      = 1.4 × 500 × (1 + 0.22 × (atoms − 1)) + 200 × (number of C)
```

### Amino acids
```
join price        = 1200 × (1 + 0.5 × (chain length − 1))
energy store      = 1.4 × join price
```

### Chance to join
`r` = the player's energy / the price.

| Energy | Chance |
|---|---|
| r < 0.6 | almost zero: 2% × r / 0.6 |
| 0.6 ≤ r < 1 | grows from 10% to 40% |
| r ≥ 1 | 40% + 30% × (r − 1), at most 55% |

From r = 0.6 the hydrogen bonus is added. The final chance is always between 0.5% and 70%.

- A try costs the full price, or all the energy the player has if that is less.
- **A failed try returns 50% of the energy spent.**
- A temporary bond stays only if r ≥ 0.6, with 35% of the normal chance.

### Molecules in the water
Energy of a molecule: 150–500 at random, + 0.4 for every second of play. For a meeting, the player's power is `energy + 40 × defence`.

## Fights
The winner takes part of the loser's energy. Guide value: 10–20% (estimate).

## Balance for v0.1
_Calculated 2026-12-25 with a simulation (1,500 runs for each case). Approved by the owner (`docs/decisions.md` → D-18). The final check is a real playthrough (`docs/roadmap.md` → 1.19)._

The atom stage does not change: it is in the approved prototype. The changes start at the amino acid stage.

| What | Prototype | v0.1 |
|---|---|---|
| Amino acids in one organelle | 10 | 10 |
| Organelles in the first cell | — | **3** |
| Base price to join an amino acid | 1200 | **1800** (it still grows by 50% of the base with each link) |
| Income from each amino acid in the current chain | 0 | **+0.2 per second** |
| Income from each finished organelle | 0 | **+0.5 per second** |

After an organelle is ready, the player builds the next chain from zero, so the second and third chains need 10 joins each. The first of these costs the base price.

### Hours of play until the first cell
| Player | Glycine | 1st organelle | 2nd | 3rd = cell |
|---|---|---|---|---|
| Catches half of the sparks (**typical**) | 1.3 | 7.9 | 14.0 | **19.2** |
| Catches every spark | 0.8 | 6.0 | 10.6 | 14.7 |
| Catches no sparks | 3.1 | 14.2 | 22.8 | 29.7 |

With luck, 8 of 10 typical players finish between 17.5 and 21.3 hours. At 2–4 hours a day the typical result stays between 18.6 and 19.7 hours. At 3 hours a day it is about a week.

With real molecules (`10_MOLECULES.md`) the first stage takes about 0.3 hours longer, so the typical result is about 19.5 hours.

### From cell to organism — PROPOSED
Three cells make an organism. Each new cell starts from one atom and costs the same, so an organism takes about **58 hours, or 20 days at 3 hours a day**: about four organisms in three months.

### Why not keep the prototype's numbers
With 3 organelles they also give a typical player about 24 hours. But a player who catches no sparks needs 57 hours, almost four times more than one who catches them all (15.7). Income that grows with the creature makes the gap smaller (two times) and suits a calm game: you get stronger, not only quicker.

### Assumptions
- 3 hours of play a day; offline income as in the table above.
- The player waits for a full store before each try. Trying at 100% of the price changes the result by less than an hour.
- Finding an amino acid takes 45 seconds. With 2 minutes the result is about 1 hour longer.
- Not counted: energy from molecules, atoms knocked out, the special effects of organelles.
- The price of a cell is only its organelles; there is no extra price for the change itself.

## Not calculated yet
- the exact share the winner takes
- the inflow of different sectors
