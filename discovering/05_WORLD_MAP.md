# 05 — World Map

The planet is divided into **hexagonal sectors**.

The main idea: a sector's energy is shared by everyone who lives there. So good land does not mean faster growth — a rich sector gets crowded.

## Sector
- It has an energy inflow from the sun and **one bonus**: +defence, +mutations, −mutations or +regeneration.
- **Store:** energy that nobody uses collects up to a limit. An empty sector becomes "rich", so players spread over the map by themselves.
- How the inflow is divided: `06_ENERGY_MATH.md`.

## Movement
The player can go to any sector, but only one step at a time, into a neighbouring one. Jumping over a sector is not possible.

## What the map shows
How many molecules, amino acids, organelles, cells and organisms live in each sector.

## Eviction
- From the cell stage on, a player can attack neighbours and push them out.
- The share of the evicted player is divided among those who stay.
- The evicted player cannot come back to that sector for a few hours (starting value: **3 hours**).

## Many players in one sector
- Nobody sees everyone. The screen shows **5–10 neighbours** of similar strength. The rest are numbers on the sector panel.
- Technically a sector is split into **rooms** of about 20 players.
- How to choose the neighbours is open (`09_OPEN_QUESTIONS.md` → Q-06).

When each part arrives: `08_TECH.md` → *Version plan*.
