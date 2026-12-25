# COOH — Plan: living water
_Updated: 2026-12-25 · Role: Developer_

## Task
Atoms live in the water by themselves: they swim, hide from the player and hold each other in pairs (roadmap 1.4).

## Context
- `discovering/03_MECHANICS.md` → *The living water*. All numbers come from there and from the prototype.
- The owner agreed to this next step on 2026-12-25 together with the merge of 1.2 and 1.3.

## Steps
1. Up to 6 atoms, 5 at the start; H 40, O 30, C 18, N 12. A new one swims in every 2–5 s when there is room.
2. Atoms leave the screen freely. The edges hold only the player.
3. Near the player they swim away: weaker while the player hunts.
4. Two atoms that touch make a pair (60%), turn together for 4–12 s and part. Otherwise they bounce softly.
5. Until joining exists (1.6), an atom that touches the player bounces off.

## Do NOT
- Add joining, molecules or amino acids: 1.6, 1.10, 1.11.

## Verification
- Long simulated play; screenshots; the owner looks at it

## Branch
The session's branch, pull request into `main`

## Output
`docs/results/living-water.md`
