# 06 — Energy Math

Every energy number lives here. **Any balance change goes through the Game Designer and this file.** The Developer never changes a balance number alone.

## Balance target
**The first organism after about a month, for a player who plays an hour a day** (D-56). The first amino acid comes on the second day, so the beginning is quick.

### The way to the first organism
_Measured 2026-12-26 with the real rules: bots that play, close the game and come back every day. They catch half of the sparks. Median, and in brackets the quickest and the slowest game. Six to twelve games for each player._

| Days until | 3 hours a day | **1 hour a day** | 15 minutes a day |
|---|---|---|---|
| Amino acid | 1 | **2** | 2–3 |
| First organelle | 3 | **7** | 9 |
| Second organelle | 4 | **12** | 15 |
| Cell | 6 | **13** | 20 |
| Two cells | 8 | **19** | 29 |
| **Organism** | 11 (10–16) | **30 (22–33)** | 47 (42–50) |

A player who only looks in for two minutes a day and touches nothing: a cell after about a month, an organism after about four (3 games). The game open for 3 hours a day, but untouched: a cell after about 27 days (2 games).

Before this change the same players needed 8, 19 and 37 days. Tables below that were measured with older prices say so.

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
| Big spark | 15–55; one in 50 gives 190–380. On average 40. All look the same; one every 14–26 s; the player must touch it |
| Small gold particles | picture only, they give nothing |
| Hooked to a molecule | +3 per second |
| Molecule absorbed | +30% of its energy |
| Offline | 50% of the passive income, for at most 8 hours; then *While the game is closed* |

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
- **A failed try returns 30–70% of the energy spent**, by luck.
- A temporary bond stays only if r ≥ 0.6, with 35% of the normal chance.

### Molecules in the water
Energy of a molecule of 7 atoms: 150–500 at random (fewer atoms, less energy), + 0.4 for every second of its life. For a meeting, the player's power is `energy + 40 × defence`.

The first meeting comes after 3 minutes of play, then there are 5–11 minutes between two meetings, however many molecules swim around. A molecule can give atoms for free, so more of them would make the way to the amino acid too short. Measured with the real game rules, a bot that catches half of the sparks, 31–38 games each:

| Molecules | Hours to the first amino acid |
|---|---|
| none | 2.1 |
| **one every 8 minutes** | **1.7** (1.8 if the player hunts them) |
| as in the prototype | 0.3 |

## Fights
The winner takes part of the loser's energy. Guide value: 10–20% (estimate).

## Balance for v0.1
**Prices of today (D-56): 3,600 to join an amino acid; the table *The cell*.** The hours in this chapter were measured with the old price of 1,800, so now everything after the first amino acid takes longer; see *The way to the first organism*.

_Calculated 2026-12-25 with a simulation (1,500 runs for each case). Approved by the owner (`docs/decisions.md` → D-18). The final check is a real playthrough (`docs/roadmap.md` → 1.19)._

The atom stage does not change: it is in the approved prototype. The changes start at the amino acid stage.

| What | Prototype | v0.1 |
|---|---|---|
| Amino acids in one organelle | 10 | 10 |
| Organelles in the first cell | — | **3** |
| Base price to join an amino acid | 1200 | **3600** (1800 until D-56; it still grows by 50% of the base with each link) |
| Income from each amino acid in the current chain | 0 | **+0.2 per second** |
| Income from each finished organelle | 0 | **+0.5 per second** |

After an organelle is ready, the player builds the next chain from zero, so the second and third chains need 10 joins each. The first of these costs the base price.

### Hours of play until the first cell
| Player | First amino acid | 1st organelle | 2nd | 3rd = cell |
|---|---|---|---|---|
| Catches half of the sparks (**typical**) | 2.4 | 9.0 | 15.1 | **20.3** |
| Catches every spark | 1.5 | 6.7 | 11.3 | 15.4 |
| Catches no sparks | 7.0 | 18.1 | 26.7 | 33.6 |

At 3 hours a day it is about a week. Luck moves the result by about 2 hours each way.

The first amino acid was calculated again with three goals and a random start (3,000 runs for each case). The later stages are the approved simulation, moved by the longer first stage. The start does not matter much: from O 2.5 hours, from C 2.3, from H 2.4. A player who catches no sparks waits long for the first amino acid (7 hours); watch this in the real playthrough.

### Organelles
Every organelle gives +0.5 energy per second (the table above). Each kind adds its own help; two of one kind give it twice.

| Organelle | Extra | How much shorter the way to the cell becomes |
|---|---|---|
| Mitochondrion | +0.2 energy per second | 5–10% |
| Vacuole | +10% to the energy store | 6–8% |
| Ribosome | +4% to the chance (never over 70%) | about 6% |
| Fat droplet, chloroplast | +20% from a big spark (48 on average, not 40) | 7–11%; nothing for a player who catches no sparks |

_Calculated 2026-12-25: 9,000 runs for each number, for a player who has two organelles of one kind. The names and the rule: `02_STAGES.md` → *Organelles*._

**Check with the real rules of the game** (bots that swim, 3 hours of play a day, 5 to 10 games for each kind of player): from the first amino acid to three organelles a typical player needs about 21 hours, so the first cell comes after about **23 hours**, not 20. Looking for an amino acid in the water takes longer than the simulation assumed. A player who catches every spark needs about 19 hours; one who catches none, about 27.

### An organelle eats
| What | Value |
|---|---|
| Energy of one loved atom, in seconds of income | H 2, O 3, C 4.5, N 11 |
| A usual atom of a molecule or an amino acid that is taken apart | 0.5 |
| Chance to take in | an atom 80%, a molecule 15%, an amino acid 10%, a protein 5%; a try is free |

**Check with the real rules** (bots, 2026-12-27, one organelle, few games; made when an atom always went in): a bot that hunts all the time gets 11% (mitochondrion) and 17% (ribosome) more energy an hour; without steering about 9–11% more. With the 20 seconds of an organism the way to the second organelle was about three times shorter, so the numbers are small.

The loved atom of a cell (30% in place of 20%): about 0.8 amino acids of material an hour more for a bot that hunts only small things (2.5 in place of 1.7).

### Luck
All prices and gains in this document are averages (D-93).

| What | Value |
|---|---|
| Luck of a thing: its price and its energy | × 0.6–1.4 |
| A molecule | × its atoms / 7 (its energy in a meeting too) |
| A protein as food | × its amino acids / 5.5 |
| Comes back after a failed try | 30–70% |
| A guest gives or takes, another cell takes, a mutation spends | × 0.6–1.4 |

7 atoms and 5.5 amino acids are the measured averages in the water. **Check** (bots that hunt, hours to the first amino acid): 1.76 ± 0.12 before (38 games), 1.71 ± 0.10 now (41 games).

### Older and stronger things
The player flies off at 170 px/s (*prototype*), about 70 px while steering. **Check** (bots, 13–18 games each, hours to the first amino acid, before → now): hunting 1.66 → 1.61, without steering 2.07 → 2.13. The way did not change.

### The calm way
A player who does not touch the game at all also reaches the cell. The rules: `03_MECHANICS.md` → *The calm way*. The chance is 25% of the normal one.

| Hours with the game open | Plays | Does nothing |
|---|---|---|
| First amino acid | 1.9 | 4.3 |
| First organelle | 8.6 | 24–44 |
| Three organelles | 22 | 48–70 |

_Measured 2026-12-25 with bots and the real rules, without offline energy: 30 and 28 runs for the first row, 4 and 2–3 for the others, so these are rough numbers._

### While the game is closed
The rules: `03_MECHANICS.md` → *While the game is closed*. The model: half of the sparks (1 energy per second), 30 seconds of play to find an atom, 90 to find an amino acid.

| Creature | A day away | 3 days | A week |
|---|---|---|---|
| Single carbon | 6–7 atoms | amino acid, +3 in the chain | full chain (80%) |
| CH₃OH | 4 atoms | amino acid, +4 in the chain | full chain (87%) |
| Glycine | +2 in the chain | +5 | full chain (98%) |
| One organelle, no chain | +3 in the chain | +7 | full chain (99%) |

_Calculated 2026-12-26 with the rules of the game, 1,500 runs for each number. A player who plays every day gets to the first cell sooner than the table above says; check it in 1.19._

### The space grows up
| What | Value |
|---|---|
| A pair of atoms stays together | 50% |
| A molecule takes one more atom | every 6–14 minutes |
| A chain takes one more amino acid | every 15–40 minutes |
| A touch holds | 50%; after a failure 40 seconds of rest |
| The space is behind the player | everything is 2 times faster |
| Protein joins the player | price of one amino acid; normal chance × 1.2 / its length, at most × 0.6 |
| Organelle joins the player | 3,600 energy; normal chance × 0.1 |

**Check with the real rules** (bots, 2026-12-26; hours of play without a break):

| | First amino acid | First organelle | Three organelles |
|---|---|---|---|
| Active play, 11 games | about 2 | 7–12 | **about 19** (15–30) |
| Not touched, 4 games | 1.5–3.5 | 20–31 | 34–50 |

In these games the space had its first amino acid after 1–1.5 hours, its first protein after about 3.5 and its first organelle after about 7. On the screen there were on average 5 atoms, 2–3 molecules, 1–2 amino acids and sometimes a protein or an organelle.

### Evolution
| What | Value |
|---|---|
| A mutation spends | 15,000 energy, a third of the usual store; with less there is no chance |
| With a full store it comes on average after | 0.7 hours the first time, and 0.9 hours more after each one (before D-108: 1.5 and 2.5) |
| With just enough energy | 15% of that chance; it grows with the square of what is above the price |
| One mutation | 3–7%; Recovery 9–21%, because it gives no energy |
| Recovery | the chance of a mutation × (1 + all its percent) |
| One meal, in points | an atom 1, a molecule 2, an amino acid 2, a protein or an organelle 3 |
| A point is divided between the atoms of the meal | each atom counts as 1 / how common it is: H 44, O 29, C 19, N 8 |
| Another creature, in points to the way of its colour | a cell of the own colour 5, of another colour 15, a won meeting 25 |
| The chance of that way after one, two, three of them, from 25% | own cell 28, 31, 33%; other cell 33, 40, 46%; win 38, 47, 53% |
| Memory | about the last 600 points; each way begins with 40 (before D-100: 60 and 3) |
| One loved atom after another, from 25% | 4: 27%, 20: 35%, 80: 53%, 300: 66%. A bot that hunts them eats about 80 in an hour |
| Chance of a way | 10% + 60% × its points² / the sum of all points² |
| Between two mutations after a break | 12 s |
| An organism that swims by has changed | 0–11 times |

The time while the game is closed counts as a half, for at most 8 hours in a row, like all energy.

**Check with the real rules of energy and luck** (2026-12-26, 40 lives each; food is a constant from the measured hours; on average, and from the least to the most):

These are the numbers before D-108:

| Mutations after | A day | A week | A month | 3 months | A year |
|---|---|---|---|---|---|
| A quarter of an hour a day | 1.0 (0–2) | 4.3 (2–8) | 10 (5–17) | 21 | 50 |
| An hour a day | 1.3 (0–3) | 4.8 (3–8) | 11 (6–17) | 22 | 55 |
| Open for 8 hours a day, nobody steers | 2.5 (1–5) | 8.4 (4–13) | 20 (13–26) | 39 | 103 |

With D-108, by the same calculation with a simple model of energy: an hour a day gives about 6 in a week, 14 in a month, 33 in three months and 109 in a year (the same model gives 6, 13, 24 and 60 for the old numbers).

Without Recovery it would be 10 in a month and 38 in a year with an hour a day.

**Where the next mutation goes** (the real rules, bots, 2026-12-26; 6 games each, after an hour of play without a mutation):

| Way of playing | Speed (H) | Recovery (O) | Store (C) | Protection (N) |
|---|---|---|---|---|
| Nobody steers | 30% | 25% | 24% | 20% |
| Hunts hydrogen half of the time | **55%** | 14% | 18% | 13% |
| Hunts oxygen half of the time | 19% | **48%** | 19% | 14% |
| Hunts carbon half of the time | 24% | 19% | **42%** | 15% |
| Hunts nitrogen half of the time | 22% | 18% | 21% | **39%** |

After ten minutes of hunting the chance is already 33–42%.

### Meetings
| What | Value |
|---|---|
| A guest comes | 15 min on average, by pure luck, and 90 s of rest after the last one: about 3 in an hour |
| Its energy | 40–120% of the store of a usual organism with as many changes as the player's |
| Chance of the player | own² / (own² + guest²), from 20% to 80% |
| Defence: the player gets | 6 min of income |
| Defence: the guest takes | 4 min of income, never more than 10% of the energy; *Protection* makes it smaller |
| A fight by the player's own will needs | 10,000 energy |
| A fight: a win gives, a loss takes | 10,000–14,000 each; *Protection* makes the loss smaller |
| It stays | 2–4 min and takes half of the income; *Protection* makes it smaller |
| A new try | after 30 s |
| To push away one of the own colour | 600 energy |
| Light holds the two together | 4–6 s, they almost touch |
| Speed of a guest | 36 px/s at most (a player who steers: about 104) |

**Check with the real rules** (bots, 2026-12-26, 8 hours each, all energy in an hour):

| Player | Without guests | With guests |
|---|---|---|
| Active, full store (3 games) | 36,100 | 36,800 |
| Without steering, full store (3 games) | 26,800 | 27,700 |
| Active, the store at 40% (2 games) | 36,000 | 33,500 |

The first two differences are smaller than the difference between two games. This was before a try had a price (D-76): it takes 3–7 minutes of income in an hour from a player who goes to every guest.

### The big world
| What | Value |
|---|---|
| A traveller comes | every 100–260 s; for a new player the first one after 5 minutes; after a break in 15–60 s |
| How often it is one / two / three and more levels ahead | 6 : 3 : 1 |
| Cells and organisms for a player of the same level or higher | 4 |
| Size | 0.8–1.2 of the usual |
| What is missing at the player's level comes from far away, on average | molecule 1 min, amino acid 1.5 min, protein 10 min, organelle 15 min |
| An organelle is outside the screen | 5–12 min (before: 10–25) |
| A new cell for an organism | about once in 5 minutes (before: 10) |

**Check with the real rules** (bots, 2026-12-26, breaks after every 40 minutes). How much of the time each thing is on the screen of an organism:

| | Protein | Organelle | Single cell to eat | Travelling cells | Travelling organism |
|---|---|---|---|---|---|
| Before | 0% | 0% | 3% | – | – |
| Now | 26% | 13% | 23% | 14% | 15% |

Molecules stay on the screen 97% of the time, so they are still the main thing. An amino acid now also sees proteins (31%), organelles (12%), cells (5%) and organisms (3%); before it saw only proteins (17%).

**The way to an organism is as long as before.** Bots that play an hour a day, days to the first organism: 30.3 before (6 games, 27–34), 28.7 now (8 games, 25–39). A quarter of an hour a day: 46.8 before, 48.3 with the first numbers of this change (6 games each). Cells come more often now, so one touch does less: see *Other cells*.

### How big the player is
Radius in pixels. From the first cell on, everything is about as big as an organism (D-72).

| What | Now | Before |
|---|---|---|
| A chain of 2–10 amino acids | 86–100 | 86–194 |
| Two or three organelles | 90 | 133–143 |
| Organelles next to a chain | 38 each | 64 each |
| One to four cells | 79–103 | 111–161 |
| An organism | 90 | 90 |
| Another cell that follows the player | 110 | 170 |

**Pace** (bots, an hour a day, 6 games): 29.0 days to the first organism, 28.7 before this change.

### The cell
| What | Value |
|---|---|
| Material for a copy | 30 amino acids = 300 atoms |
| Income | 1 per second for each cell, on top of the organelles of the first one |
| Energy store | 45,600 (more with a vacuole) |
| The cell knows the amino acid | chance × 1.5 |
| While the game is closed | one atom of material for 1,200 energy |
| Rest after a try without the player | 200–400 s |

| A try | Chance | Price | Tries with a full store | Gives, in amino acids |
|---|---|---|---|---|
| Atom | 20% | 200 | 228 | 0.1 |
| Molecule | 15% | 1,800 | 25 | 0.1 for each atom |
| Amino acid | 10% | 3,000 | 15 | 1 |
| Protein | 5% | 7,200 | 6 | 2–9 |
| Organelle | 3% | 7,500 | 6 | 10 |

**Check with the real rules, old prices** (bots, 2026-12-26): from the birth of the cell to everything for a copy — **12–16 hours** of active play (4 games), about 700 things did not get in. Untouched: 25–28 amino acids of 30 after 30 hours (2 games).

### Other cells
| What | Value |
|---|---|
| Outside the screen between two visits | 7–18 minutes; half of them leave for good |
| A new one from far away, when the player has a cell and there is none | about once in 105 minutes |
| Speed when it follows the player | at most 30 px/s (a player who steers: about 104) |
| Swallows after a touch | 30% (50% before D-70) |
| Keeps | 20% of the energy, but at most 5 minutes of income, × 40 / (40 + defence) |
| Also one amino acid of the chain, or half an amino acid of material | 25% |
| Joins two or three cells after a touch | 4% (8% before D-70) |
| Keeps one of two or three cells after it held the player | 1.5% × 40 / (40 + defence) (3% before D-70) |

### From cell to organism
One cell becomes two for the material of 3 organelles (30 amino acids), two become four for the material of 6 (60). Three cells need 30. Four cells make an organism.

**Check with the real rules, old prices** (bots, 2026-12-26, active play, no break):
| Way | Hours |
|---|---|
| Atom → cell | about 19 |
| 1 → 2 cells | 12–16 |
| 2 → 4 cells, nobody joins | about 20 |
| 2 → 4 cells, another cell joins | 9–15 |
| **All the way to four cells** | **about 45–55** |

Untouched it is more than two times slower.

### The organism eats
| What | Value |
|---|---|
| Energy of an atom, molecule, amino acid, protein, organelle | 20 s, 1 min, 2 min, 10 min, 20 min of income |
| A try costs | 25, 70, 100, 300, 500 energy |
| Chance | as for a cell |
| Life takes | 11 energy a second with a full store, a half of it with a half |
| Food of its colour | up to × 2 |
| All food of a green organism | × 1.25 |
| A green cell | knows everything by a half: the chance × 1.25 |
| A green organelle | 31% of the usual energy of each loved atom, but it eats all four |
| A single unloved atom | × ½ |
| An unloved atom of a molecule | is thrown out and gives nothing |
| Ten unloved atoms, with nothing loved between them | take 2 min of income, never more than 5% of the energy; *Protection* makes it smaller |
| Rest after a try without the player | 20–40 s |
| A new cell comes | about once in 5 minutes (D-70); half of them have the organism's colour |
| A cell flees at | 50 px/s at most (a player who steers: about 104) |
| A hunt costs | 1,000, 1,500, 2,000, 2,500 energy for one to four cells; a crash without steering is free |
| The chance to take in one, two, three, four cells | 60, 35, 20, 10%; for a green organism 40, 23, 13, 7% |
| After a cell got away | 4 s until the next try |
| A crash without steering | the two come closer at 45 px/s or faster |
| A cell of its own colour gives | 7–20 min of income for each cell; to a green organism any cell gives a quarter of it |
| A cell of another colour takes | 1–4 min of income for each cell, never more than 20% of the energy |

**Check with the real rules** (bots, 2026-12-26): in an hour of active play food gives about 14,500 energy next to an income of 23,200. Without the player about 2,400. Hunting right at a cell succeeds in 77% of cases; without steering 0 of 60 were caught.

**Smaller organisms (D-66), the same rules** (bots, 2026-12-26, 6–8 hours each): income and food together are 41,400 an hour in active play, 43,800 before; 26,700 and 28,000 without the player. The difference of 5% needs no other number.

**Chances with cells and hits between things (D-104 – D-107)**, bots, 2026-12-28, 12–18 hours for the cell, 2–9 hours for the others, before and after:

| | Before | After |
|---|---|---|
| The space grows, events in an hour: amino acid, organelle, cell | 11, 5, 14 | 10, 8, 14 |
| Energy of an organelle from food in an hour | 824 | 791 |
| Material of a cell in an hour | 575 | 510 |
| Energy from cells for an organism that hunts, in seconds of income an hour | 3,700 | 3,200 |
| Two small things lie on each other, times in a second | 0.17 | 0.00 |

Green against blue, both eat all that is good for them, 11–12 hours each: with a half for each cell green got 24% more in all (6,380 and 5,150 seconds of income an hour), so it gets a quarter: measured 5,280, about the same as blue.

Two others fight about two or three times in an hour.

**The energy comes and goes** (D-108, D-109), bots with the real rules, 2026-12-29, 3–9 hours each; all have 8 changes:

| Player | Energy on average | The store is full |
|---|---|---|
| Before, every way of playing | 99% | 80–91% of the time |
| Does nothing | 54% | never |
| Steers to loved food half of the time | 69% | 7% |
| Hunts all the time, fights when it is at least as strong | 67% | 8% |
| The same, with Speed +60% | 83% | 38% |
| Fights with everybody | 22% | never |

A price for tries alone did not work: small prices left the store full, big ones took everything from a player who plays and nothing from one who does not.

### Anabiosis
The rules: `03_MECHANICS.md` → *Anabiosis*. A sleeping cell or organism spends 1% of the energy it fell asleep with each day, and stops at 50%, so after 50 days. No income.

### Why not keep the prototype's numbers
With 3 organelles they also give a typical player about 24 hours. But a player who catches no sparks needs 57 hours, almost four times more than one who catches them all (15.7). Income that grows with the creature makes the gap smaller (two times) and suits a calm game: you get stronger, not only quicker.

### Assumptions
- 3 hours of play a day; offline income as in the table above.
- The player waits for a full store before each try. Trying at 100% of the price changes the result by less than an hour.
- Finding an amino acid takes 45 seconds. With 2 minutes the result is about 1 hour longer.
- Not counted: energy from molecules, atoms knocked out, the special effects of organelles (they are in *Organelles* above).
- The price of a cell is only its organelles; there is no extra price for the change itself.

## Not calculated yet
- the exact share the winner takes
- the inflow of different sectors
