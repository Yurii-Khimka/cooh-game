# COOH

A calm online browser game. You start as one atom and grow a living creature: atom → molecule → amino acid → organelle → cell → organism.

## Status
**Live:** https://yurii-khimka.github.io/cooh-game/

Ready: the living water with atoms, your own atom that you lead with the mouse, energy, the interface, the way from one atom to an amino acid through real molecules, a chain of ten amino acids, and saving in the browser. What comes next: `docs/roadmap.md`.

## Run it
Needs Node 22 or newer.
```bash
npm install
```
```bash
npm run dev
```
| Command | What it does |
|---|---|
| `npm run check` | lint, types, tests, build and size limit: run it before every push |
| `npm run test:browser` | opens the build in Chromium (needs Playwright) |
| `npm run preview` | shows the build on your computer |

Add `?meter` to the address to see the frame time.

## See the prototype
Open `prototype/v0-concept/index.html` in a browser. Nothing to install (the fonts need the internet). It shows the approved look and feel of the first stages.

- Hold the mouse to steer, press space to pause.
- For tests: `F` speeds time up 10×, `G` builds glycine at once.

## Structure
```
CLAUDE.md        shared rules for the agents
src/             the game
tests/           tests
discovering/     source of truth: what the game must be
docs/            how the work goes: roadmap, decisions, plans, results, logs, role instructions
prototype/       approved concept (do not change)
```

## Tech
TypeScript + PixiJS. Details: `discovering/08_TECH.md`.

## How we work
Agents have roles: Planner, Game Designer, Developer, QA. Start a session with "you are the Planner" (or another role). The rules are in `CLAUDE.md`.
