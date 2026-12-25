# 08 — Technology

## Stack
| Part | Choice | Status |
|---|---|---|
| Language | TypeScript | CONFIRMED |
| Graphics and animation | PixiJS (WebGL) | CONFIRMED |
| Build tool | Vite | PROPOSED — the Planner confirms |
| Accounts and saving | a server with a database; candidate: Supabase (sign-in + Postgres) | PROPOSED — needed before v0.1 is released |
| Preview hosting | Vercel | PROPOSED — `09_OPEN_QUESTIONS.md` → Q-10 |

The new game is written from scratch. The prototype is the standard for design, **not a base for code**.

## Architecture
Decided:
- **Energy is calculated on the server** from the time that passed, so nobody can cheat.
- **The creature is saved as a genome** in the database, ready for future fights between players.

- **Ready for later, hidden in v0.1:** every organism has fight parameters (`04_COMBAT.md`), and every player and organism has a sector (`05_WORLD_MAP.md`).
- **Organisms are born on the server.** It chooses the seed, so nobody can pick a lucky one.

Tables, first idea: `players` (home sector) · `creatures` (the one in work) · `organisms` (genome, `11_ORGANISMS.md`) · `sectors` (number, neighbours, kind). `fights` comes with v0.3.

Proposed (the Planner confirms in the first task):
- **Game rules are separate from drawing.** The rules are plain TypeScript with no PixiJS and no browser code. They can be tested alone and later run on the server.
- **All balance numbers live in one place** in the code and match `06_ENERGY_MATH.md`.
- **Movement depends on time, not on frames** (see `03_MECHANICS.md` → *Control*).

## Saving and starting again
- Progress is saved by itself.
- **"Start again" clears the whole state** — everything, including what is on the screen now. Only the collection of finished organisms stays. An earlier prototype had a bug where the old state stayed.

## Performance
- Stable **60 FPS** on an average laptop.
- No memory leaks in 30 minutes of play.
- A budget for the build size and the first load. The Planner proposes the numbers (Q-11).

## Money
A donate button. It is only support or cosmetics. **Never an advantage in the game.**

## Version plan
| Version | What the player gets |
|---|---|
| **v0.1** | one player, from atom to **organism**; random organisms with parameters; a collection saved in the account; sign-up; donate button. **No fights, no map on the screen.** |
| **v0.2** | the map with hexagonal sectors and real players: moving between sectors, sharing energy, eviction |
| **v0.3** | automatic fights between players' organisms, adaptation |
| **v1.0** | the title "the most resilient in the Universe" |

v0.1 shows no sectors and has no sector bonus (`docs/decisions.md` → D-17, D-20). The old GDD page still says that it has a map: do not follow it.
