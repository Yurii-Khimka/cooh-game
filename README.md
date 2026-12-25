# COOH

A calm online browser game. You start as one atom and grow a living creature: atom → molecule → amino acid → organelle → cell → organism.

## Status
There is no game code yet. The first task (`docs/roadmap.md` → 1.1) creates the project; it will add the run commands here.

## See the prototype
Open `prototype/v0-concept/index.html` in a browser. Nothing to install (the fonts need the internet). It shows the approved look and feel of the first stages.

- Hold the mouse to steer, press space to pause.
- For tests: `F` speeds time up 10×, `G` builds glycine at once.

## Structure
```
CLAUDE.md        shared rules for the agents
discovering/     source of truth: what the game must be
docs/            how the work goes: roadmap, decisions, plans, results, logs, role instructions
prototype/       approved concept (do not change)
```

## Tech
TypeScript + PixiJS. Details: `discovering/08_TECH.md`.

## How we work
Agents have roles: Planner, Game Designer, Developer, QA. Start a session with "you are the Planner" (or another role). The rules are in `CLAUDE.md`.
