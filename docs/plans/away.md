# COOH — Plan: while the game is closed
_Updated: 2026-12-26 · Role: Developer_

## Task
A player who comes back after days finds progress (D-40).

## Context
- `discovering/03_MECHANICS.md` → *While the game is closed*; `discovering/06_ENERGY_MATH.md`, same title

## Steps
1. Slow growth after the first 8 hours, with the rules of normal tries.
2. Stop at a full chain, so the organelle is born in front of the player.
3. A message on the return, kept in the diary.

## Do NOT
- Change the energy of the first 8 hours.
- Make the first join of a new player without them.

## Verification
- Unit tests, the browser check with a save from a week ago

## Branch
The session's branch, pull request into `main`

## Output
`docs/results/away.md`
