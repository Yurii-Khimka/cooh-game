# COOH — Roadmap
_Updated: 2026-12-25_

Phases run from top to bottom. Active tasks: `docs/plan.md`. Plans: `docs/plans/`. Open questions (Q-…): `discovering/09_OPEN_QUESTIONS.md`.

_Marks: `[ ]` queued · `[→]` in work · `[x]` done · `[~]` cancelled · `[?]` waits for the owner_

_The task list for v0.1 is a proposal of the first session. The Planner may change the order and the size of tasks._

---

## Phase 0 — Set-up
- [x] **0.1 Structure, role instructions, source of truth, prototype** — 2026-12-25
- [x] **0.2 Create `main`** — 2026-12-25, it is the default branch

---

## Phase 1 — v0.1: one player, from atom to organism

### A. The base
- [x] **1.1 Project skeleton** (Developer) — TypeScript, PixiJS, build tool, lint, tests, an empty water scene, a frame-time meter for development, publishing to GitHub Pages. Merged 2026-12-25.

### B. The aquarium (stages 1–3, the same as the prototype)
- [x] **1.2 The water** (Developer) — background, currents, energy source, pale molecules.
- [x] **1.3 The player's atom** (Developer) — look, steering, drift, screen edges. **The owner plays it: does it feel like the prototype?**
- [x] **1.4 Living water** (Developer) — atoms that swim off and come back, run away, make pairs.
- [x] **1.5 Energy and the interface** (Developer) — income, sparks, store, energy arc, stage name, progress.
- [x] **1.6 Joining atoms** (Developer) — try, chance, return of energy, temporary bonds, the joy effects.
- [x] **1.7 Pause, cards, help** (Developer)
- [x] **1.8 Saving and "Start again"** (Developer) — in the browser for now, offline growth, full reset.
- [x] **1.9 Real molecules and dead-end protection** (Developer) — `discovering/10_MOLECULES.md`. Random start (D-28).
- [x] **1.10 Meeting molecules** (Developer)
- [x] **1.11 Amino acids** (Developer) — glycine, alanine and serine as goals; amino acids in the water, the chain.
- [x] **1.12 Sound** (Developer)
- [x] **1.13 Onboarding** (Game Designer → Developer)
- [x] **1.14 First performance audit** (QA) — `docs/audits/performance-2026-12-25.md`

### C. New stages
- [x] **1.22 Concept: forms, interface, notifications** (Game Designer) — `docs/research/concepts-v1/`. Approved 2026-12-25.
- [x] **1.23 New interface, notifications and full screen** (Developer) — build 1.5 and 1.7 in this style at once. Built with 1.5: the drop, stages, goal, whispers, pause, full screen. Built with 1.6: bubbles and moments. The help button came with 1.7. The sound button came with 1.12. The diary came last.
- [x] **1.15 Organelle** (Developer) — ten looks, random.
- [x] **1.26 The space grows up** (Developer) — molecules, amino acids, proteins and organelles form step by step; three ways to a cell and the scale (D-41). Merged 2026-12-26.
- [x] **1.16 Cell** (Developer) — membrane, ten looks, random; absorbing; foreign cells in the space (D-42, D-44, D-45). Merged 2026-12-26.
- [x] **1.27 Division** (Developer) — 1 → 2 → 4; another cell can join or keep one (D-42, D-46). Merged 2026-12-26.
- [~] **1.17 Cell fights with NPCs** — cancelled 2026-12-25 (D-20)
- [x] **1.24 Organism** (Developer) — sixteen forms, colour from the organelles, name, new creature (D-47, D-49). Merged 2026-12-26.
- [x] **1.29 The organism eats** (Developer) — food becomes energy, loved food, cells flee (D-50). Merged 2026-12-26.
- [x] **1.30 Three kinds of music** (Developer) — space (now), sea, and calm eastern meditation (D-51). Merged 2026-12-26.
- [x] **1.31–1.33 A simpler interface** (Game Designer → Developer) — few buttons in the game; one screen with cards of all creatures, also for a new game; a journal inside each creature in place of the diary (the owner sees no need for a diary); a notice that the present creature will fall asleep. D-53. Merged 2026-12-26.
- [x] **1.34 What happened while you were away** (Developer) — first the creature as the player left it, then every join one after another, up to the big moment. The owner: «щоб користувач не пропустив оцей момент дофаміну». It can be skipped. Merged 2026-12-26.
- [x] **1.35 Better help** (Game Designer → Developer) — moving pictures for each stage in place of a list. D-55. Merged 2026-12-26.
- [x] **1.25 Collection and anabiosis** (Developer) — put a creature aside, begin a new one, come back to the old one (D-52). Merged 2026-12-26.

### D. Release
- [x] **1.19 Balance check of the whole way** (Game Designer) — bots that play day after day. Done together with 1.28. Merged 2026-12-26.
- [ ] **1.18 Sign-up and saving in the account** (Developer) — moved to 3.1.
- [x] **1.28 One pace: a month to the first organism** (Game Designer → Developer) — D-56. Sparks of different size: D-57. Merged 2026-12-26.
- [x] **1.36 Play without the internet** (Developer) — after the first visit the game opens and saves with no network. Asked by the owner 2026-12-26; next after the balance. D-58. Merged 2026-12-26.
- [x] **1.37 The secret door** (Developer) — a secret code opens the choice of a stage and of a creature. D-59. Merged 2026-12-26.
- [ ] **1.21 Donate button** (Developer) — support or cosmetics only. **Later: everything with a server waits (D-63).**
- [x] **1.20 Release check** (QA) — full matrix, 30-minute memory test, performance audit. Done 2026-12-26: `docs/audits/release-check-2026-12-26.md`. Merged 2026-12-26 with new music (D-65) and smaller organisms (D-66).

---

## Phase 2 — v0.2: the life of an organism
No server is needed (D-67).
- [x] **2.0 The big world** (Game Designer → Developer) — D-70. Merged 2026-12-26.
- [x] **2.1 Rules and look of evolution** (Game Designer) — `docs/plans/evolution.md`, D-68, D-71. Approved 2026-12-26.
- [x] **2.1a More kinds of amino acids, and one size for everything big** (Game Designer → Developer) — D-72, D-73. Merged 2026-12-26.
- [x] **2.2 Evolution in the game** (Developer) — D-68, D-74. Merged 2026-12-26.
- [x] **2.3 Meetings with other organisms, led by the game** (Game Designer → Developer) — D-75. Merged 2026-12-26.
- [x] **2.4 One energy, mutations by chance** (Game Designer → Developer) — D-76, D-77. Merged 2026-12-26.
- [x] **2.5 Help about evolution and guests, check of version 0.2** (Developer, QA) — D-78, `docs/audits/release-check-v0.2-2026-12-26.md`. Merged 2026-12-26.
- [x] **2.6 Recovery shortens the wait, pairs of amino acids behind the secret door** (Game Designer → Developer) — D-79, D-80. Merged 2026-12-26.

## Phase 3 — v0.3: real players
A server, sign-up, meetings between organisms of real players, then the donate button (1.21).
- [x] **3.0 The address cooh.space** (Planner) — D-81. HTTPS works since 2026-12-27.
- [x] **3.1 Sign-in with Google and saving in the account** (Developer) — D-82, D-83. Merged 2026-12-27.
- [x] **3.2 Privacy Policy, and deleting the account in the game** (Planner → Developer) — before other people are invited. D-84. Merged 2026-12-27.
- [ ] **3.2a Feedback, a counter of visits, an icon of the page** (Developer) — D-85. In review.
- [ ] **3.3 Protection from cheating** (Developer) — last; may need a paid plan.

## Phase 4 — v1.0: the title
The fight for "the most resilient in the Universe".

---

## Backlog — not now
The Planner takes these when a task needs them.

- **B-1 Bond matrix / database of real molecules** (Game Designer) — done 2026-12-25: `discovering/10_MOLECULES.md`.
- **B-2 Design of the organelle stage, then the cell, then the organism** (Game Designer) — the look is in 1.22, the types of organelle are in D-38. Left: the cell and the organism.
- **B-3 Energy balance table** (Game Designer) — *Q-03.* The way to the first cell is calculated (`discovering/06_ENERGY_MATH.md`, D-18). Left: meetings.
- **B-5 The life of an organism** (Game Designer, for v0.2) — «Щоб організм – це був продовження гри.» The first idea had branches of attack and defence; the owner then chose evolution and energy instead of fights: D-48, D-75.
  - Left from the first idea: something that quietly takes energy from another organism. *Against X-01 (no viruses): the owner must decide before anybody builds it.*
- **B-6 Very rare organisms** (Game Designer) — «Дуже рідкі організми, які рідко кому випадають. Тоді у людей би з'явилася ідея спробувати виростити такий організм.» They come by luck or by a rare way of growing, never for money: donations give no advantage. Done (D-64). Merged 2026-12-26.
