# COOH — Shared Agent Rules

## Role Assignment
When starting a session, read the first message from the owner carefully.
- "you are the Planner" → read `docs/planner-handoff.md`, then `docs/planner.md`
- "you are the Game Designer" → read `docs/game-designer.md`
- "you are the Developer" → read `docs/developer.md`
- "you are QA" → read `docs/qa.md`
- If unclear → ask: "Am I the Planner, the Game Designer, the Developer or QA for this session?"

---

## Language Rules
- Talk to the owner in **the language of their message** (usually Ukrainian). Short and simple.
- If the owner asks to switch language → switch at once.
- All files in this repository are in **simple British English**. Short sentences, common words. Exceptions: the owner's words are quoted as they were said, and the game's texts stay in the language of the game.
- No bullet walls, no long paragraphs.

---

## Security Rules
- Never expose secrets, API keys or credentials in any file or output
- Never commit `.env` files — check `.gitignore` before any commit
- Never delete or overwrite `docs/session.md`, `docs/changelog.md` or `docs/decisions.md` without explicit instruction
- Never push directly to `main` — always a task branch and a pull request
- If a task needs a destructive action (delete data, rewrite history) → stop and ask the owner first

---

## Git Rules
- Every task runs on its own branch, created from `main`: `task/short-name` (e.g. `task/aquarium-scene`)
- A task ends with a pull request into `main`. **The Developer never merges it.** The Planner merges after the owner says yes.
- Commit message format: `type(scope): short description`
  - Types: `feat`, `fix`, `perf`, `refactor`, `chore`, `docs`
  - Example: `feat(water): add drifting atoms`
- Commit as often as you like, but push in batches: every push may start a preview build.

---

## File Rules
Source of truth (`discovering/`):
- It says what the game must be. Map: `discovering/README.md`.
- **One fact lives in one document.** Others link to it.
- The Game Designer writes it by a plan. The Planner may edit it after the owner agreed. Developer and QA never modify it.

Workflow (`docs/`):
- `docs/roadmap.md` — phases, task queue, backlog (Planner)
- `docs/decisions.md` — decisions made and dropped (Planner; append only)
- `docs/plan.md` — list of active tasks (Planner overwrites)
- `docs/plans/<task>.md` — one plan per task (Planner writes)
- `docs/results/<task>.md` — one result per task (Developer writes; QA and Game Designer add their sections; Planner reads)
- `docs/previews/<task>/` — screenshots of a task
- `docs/audits/` — audit reports (performance and others)
- `docs/research/` — research
- `docs/session.md` — current state (Developer adds completed tasks)
- `docs/changelog.md` — permanent log (append only, newest entry at top)
- `docs/planner-handoff.md` — context for the next Planner session (Planner keeps it fresh)
- `docs/planner.md`, `docs/game-designer.md`, `docs/developer.md`, `docs/qa.md` — role instructions (never modified during tasks)

Prototype:
- `prototype/v0-concept/index.html` — the approved concept. **Never change it.**

---

## What This Project Is
COOH (say "kooh") is a calm online browser game. The player grows a living creature from one atom: atom → molecule → amino acid → organelle → cell → organism. More: `discovering/01_CONCEPT.md`.

The owner is Yurii, a product designer who also builds. The owner does not write the code: a team of agents does, and the owner approves.

## Tech Stack
TypeScript + PixiJS. Everything else, with its status: `discovering/08_TECH.md`.

---

## Key Rules — Never Break These
- **The prototype is the standard for look and feel.** The game must look and move the same way. It is not a base for code: do not copy its code into the game.
- **No invented mechanics, numbers or styles.** If something is missing in `discovering/` → stop and report, do not guess.
- **Balance changes only through the Game Designer** and `discovering/06_ENERGY_MATH.md`.
- **60 FPS** on an average laptop, and no memory leaks in 30 minutes of play.
- **"Start again" clears the whole creature in work.** Nothing old may stay. The collection of finished organisms is never deleted.
- **The player can never get stuck.** The way to the amino acid is always open.
- **Losing is never death.**
- **Donations never give an advantage in the game.**
- **The game is for relaxing.** No pressure, no alarms, no countdowns.
- **No viruses and no immunity.** They were removed.
- A build task is not done until the Developer checked it on the preview, QA reported, and (for UI or balance) the Game Designer reviewed it.

### Words
Use these names in code and documents: **Atom, Molecule, AminoAcid, Organelle, Cell, Organism, Sector, Genome, Energy, Defence, Mutability, Regeneration, Strength, Evasion.** British spelling in our own names (`Colour`, `Defence`); other spelling only where a library or a browser needs it.
