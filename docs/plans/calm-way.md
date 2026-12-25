# COOH — Plan: the calm way
_Updated: 2026-12-25 · Role: Developer_

## Task
The creature grows by itself when the player does nothing, 2–3 times slower than play (D-39).

## Context
- `discovering/03_MECHANICS.md` → *The calm way*; `discovering/06_ENERGY_MATH.md` → *The calm way*

## Steps
1. Atoms do not flee from a resting player; needed ones come closer.
2. The same for amino acids and the chain.
3. No dead ends for an untouched game.
4. Find the numbers with bots and the real rules.

## Do NOT
- Change the chances and prices of active play.
- Build growth while the game is closed (Q-13).

## Verification
- Unit tests, the browser check, an untouched game in the browser

## Branch
The session's branch, pull request into `main`

## Output
`docs/results/calm-way.md`
