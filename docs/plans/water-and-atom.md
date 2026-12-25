# COOH — Plan: water and atom
_Updated: 2026-12-25 · Role: Developer_

## Task
Bring the water to life and add the player's atom that can be led with the mouse (roadmap 1.2 and 1.3).

## Context
- Owner, 2026-12-25: «Починай воду й атом»
- `discovering/03_MECHANICS.md` → *Control*; `discovering/07_UI_UX.md`; D-19 (same feel on every screen), D-28 (random first atom)
- Prototype: background, currents, energy stream, pale molecules, the single atom

## Steps
1. Water, from back to front: gradient, three currents, 12 pale molecules, the warm light, the energy stream to the player.
2. The atom: glass shell, core with its letter, two orbits with electrons. The first atom is O, C or H at random.
3. Control: hold to lead, let go to drift, the edges hold the player. A release outside the window also counts.
4. Equal steps of 1/60 s, smooth drawing between them.
5. A test that compares the movement with the prototype.
6. The hint about steering, 40 seconds, as in the prototype.

## Do NOT
- Add other atoms, energy, pause or the interface: they are 1.4 to 1.7.

## Verification
- The movement is the same as in the prototype; the same at 30–240 frames per second
- The owner plays it: does it feel right?
- QA scope: control and look. Game Designer review: compared next to the prototype

## Branch
The session's branch, pull request into `main`

## Commit
`feat(water): living water and the player's atom`

## Output
`docs/results/water-and-atom.md`
