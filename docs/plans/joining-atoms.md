# COOH — Plan: joining atoms
_Updated: 2026-12-25 · Role: Developer_

## Task
The player tries to join atoms and grows from one atom to an amino acid, through real molecules only (roadmap 1.6 and 1.9).

## Context
- Rules: `discovering/03_MECHANICS.md`, `discovering/10_MOLECULES.md`. Numbers: `discovering/06_ENERGY_MATH.md`.
- 1.6 and 1.9 are done together: joining without the molecule table would have to be written twice.
- The owner heard "joining atoms is the next step" on 2026-12-25 and agreed together with the merge of 1.5.

## Steps
1. A try: price, chance, shaking together, success or half of the energy back.
2. Temporary bonds while the player drifts.
3. The molecule table, places taken, knocked-out atoms, atoms that have no place.
4. The real shape of each molecule inside the shell.
5. The dotted line with the chance, the joy effects, bubbles and moments.

## Do NOT
- Add molecules or amino acids in the water (1.10, 1.11), sound (1.12), the diary (1.23).

## Verification
- Unit tests, a long simulated play, a bot with a real mouse in the browser; the owner looks at it

## Branch
The session's branch, pull request into `main`

## Output
`docs/results/joining-atoms.md`
