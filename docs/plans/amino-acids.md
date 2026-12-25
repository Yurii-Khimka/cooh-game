# COOH — Plan: amino acids and the chain
_Updated: 2026-12-25 · Role: Developer_

## Task
Amino acids live in the water, and a player who became one joins them into a chain of ten (roadmap 1.11).

## Context
- `discovering/03_MECHANICS.md` → *Meeting an amino acid*; `discovering/06_ENERGY_MATH.md` → *Balance for v0.1*; `discovering/02_STAGES.md`.
- The owner heard "amino acids are next" on 2026-12-25 and agreed together with the merge of 1.7 and 1.8.

## Steps
1. Amino acids are born in the water, swim away and come back.
2. Before the player is one: a push, and sometimes one atom is knocked out.
3. After: a try with a chance; price, store and income of the chain.
4. The chain on the screen, its card, line and slots; the chain in the save.

## Do NOT
- The organelle (after ten amino acids the way stops). Molecules in the water (1.10).

## Verification
- Unit tests; the browser check; a bot plays the whole chain; the owner looks at it

## Branch
The session's branch, pull request into `main`

## Output
`docs/results/amino-acids.md`
