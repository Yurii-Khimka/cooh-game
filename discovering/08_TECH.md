# 08 — Technology

## Stack
| Part | Choice | Status |
|---|---|---|
| Language | TypeScript | CONFIRMED |
| Graphics and animation | PixiJS (WebGL) | CONFIRMED |
| Build tool | Vite | CONFIRMED |
| Accounts and saving | a server with a database; candidate: Supabase (sign-in + Postgres) | PROPOSED — needed before v0.1 is released |
| Hosting of the first version | GitHub Pages, free, from `main`. The repository must be public | CONFIRMED |

The new game is written from scratch. The prototype is the standard for design, **not a base for code**.

## Architecture
Decided:
- **Energy is calculated on the server** from the time that passed, so nobody can cheat.
- **The creature is saved as a genome** in the database, ready for future fights between players.

- **Ready for later, hidden in v0.1:** every organism has fight parameters (`04_COMBAT.md`), and every player and organism has a sector (`05_WORLD_MAP.md`).
- **Organisms are born on the server.** It chooses the seed, so nobody can pick a lucky one.

Tables, first idea: `players` (home sector) · `creatures` (the one in work) · `organisms` (genome, `11_ORGANISMS.md`) · `sectors` (number, neighbours, kind). `fights` comes with v0.3.

- **Game rules are separate from drawing.** The rules are plain TypeScript with no PixiJS and no browser code. They can be tested alone and later run on the server.
- **All balance numbers live in one place** in the code and match `06_ENERGY_MATH.md`.
- **Movement depends on time, not on frames.** The game runs 60 equal steps a second and draws smoothly between them, so it feels like the prototype on every screen (see `03_MECHANICS.md` → *Control*).

## Saving and starting again
- Progress is saved by itself. Until sign-up exists it stays in the browser: molecule, energy, discoveries and time of play. The water is new each time.
- **"Start again" clears the whole state** — everything, including what is on the screen now. Only the collection of finished organisms stays. An earlier prototype had a bug where the old state stayed.

## Without the internet
After the first visit the browser keeps all files of the game, so it opens and saves with no network (D-58).

- With the internet the player always gets the newest version. If the network is silent for 4 seconds, the kept version opens.
- A new version never takes files from a game that is open now.
- Progress is saved in the same place as before. Nothing is sent anywhere.
- The files: `scripts/offlineWorker.js`, `scripts/offline.mjs`.

## Performance
- Stable **60 FPS** on an average laptop.
- No memory leaks in 30 minutes of play.
- **The whole build is at most 350 KB (gzip).** A script checks it on every pull request. The skeleton took 156 KB, with the water and the atom 209 KB.

## Folders of the code
| Folder | Job |
|---|---|
| `src/rules/` | rules of the game; no drawing, no browser |
| `src/view/` | drawing with PixiJS; colours and sizes in `theme.ts` |
| `src/hud/` | the interface around the water: plain HTML and CSS |
| `src/sound/` | melodies, music and the sound of water, made by the browser itself: no sound files |
| `src/app/` | puts the game together, the main loop |
| `src/texts/` | every text the player reads |
| `src/dev/` | tools for development; players do not load them |

## Hosting
GitHub Pages serves only files. It is enough until sign-up, which needs a server (task 1.18). Pages shows only `main`, so a task that is not merged yet is shown to the owner as a private page made from the build.

## Devices
v0.1 is for computers. Phones come later.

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
