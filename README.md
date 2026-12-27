# COOH

A calm online browser game. You start as one atom and grow a living creature: atom → molecule → amino acid → organelle → cell → organism.

## Status
**Live:** https://cooh.space

Ready: the whole way from one atom through real molecules, amino acids, organelles and a cell that divides to an organism; 32 forms of organisms, 16 of them very rare; creatures that sleep while you grow another one; music, saving in the browser or in an account and play without the internet. What comes next: `docs/roadmap.md`.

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
| see the top of `tests/account/check.mjs` | checks the account with two computers and the emulator of Firebase (needs Java) |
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
