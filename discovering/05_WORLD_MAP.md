# 05 — World Map

> **Dropped 2026-12-26 (D-67, X-04).** The game has no map and no sectors. Do not build from this page.

The planet is divided into **hexagonal sectors**.

**The map is not shown in v0.1, but it already exists in the data:** every new player gets a home sector, and every organism belongs to a sector.

## Size of the planet
**2,562 sectors: 2,550 hexagons and 12 pentagons.** A ball cannot be covered with hexagons alone; it always needs exactly 12 pentagons. We make them special places, for example hot springs.

| Sectors | Places (20 in a sector) | |
|---|---|---|
| 642 | 12,840 | full too soon |
| **2,562** | **51,240** | **enough for the start, and still easy to see on a small ball** |
| 10,242 | 204,840 | too empty for a new game |

- **A new player gets the nearest free sector to the starting point.** The living area grows like a spot, so players have neighbours, not an empty planet.
- All organisms of a player live in the home sector until moving exists.
- When every sector has an owner, new players share sectors, up to 20 players in each. After that a second planet opens.
- The size can still change cheaply until the map is shown to players.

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
- A player's organism can attack neighbours and push them out (once fights exist).
- The share of the evicted player is divided among those who stay.
- The evicted player cannot come back to that sector for a few hours (starting value: **3 hours**).

## Many players in one sector
- Nobody sees everyone. The screen shows **5–10 neighbours** of similar strength. The rest are numbers on the sector panel.
- Technically a sector is split into **rooms** of about 20 players.
- How to choose the neighbours is open (`09_OPEN_QUESTIONS.md` → Q-06).

When each part arrives: `08_TECH.md` → *Version plan*.
