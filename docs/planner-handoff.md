# Planner handoff — 2026-12-25
_Written by the set-up session, for the first Planner. Read this first, then `docs/planner.md`, `docs/roadmap.md`, `docs/decisions.md`, `discovering/README.md`._

## Where we are
- The repository has documents and the approved prototype. **There is no game code.**
- `main` exists and is the default branch.
- No decisions were made for you. Everything marked `PROPOSED` waits for you or the owner.

## Your first steps
1. Check that `main` holds the latest documents.
2. Settle what task 1.1 needs. Bring the owner short recommendations:
   - **Vite** (D-16) and the architecture in `discovering/08_TECH.md`
   - **Preview hosting** (Q-10) — candidate Vercel
   - **Performance budget** (Q-11) — you propose the numbers
3. Write `docs/plans/project-skeleton.md` (task 1.1) and start the Developer.
4. Bring the owner's answers on concept v1 into the documents (D-25, D-26, Q-14, Q-15).

Ask later, when the task comes: phones (Q-09) before 1.2, language of the game (Q-13) before 1.5.

## About the owner
- Yurii, a product designer who also builds. Does not write the code; runs a team of agents and approves.
- Writes in Ukrainian. Answer in Ukrainian, short and simple.
- Wants finished work: agents check everything, the owner says yes or no.
- Knows design well. Show the preview and screenshots rather than long text.

## What to watch
- **The feel is the product.** The owner approved the prototype's motion. Tasks 1.2–1.4 are the riskiest: let the owner play them early.
- **The prototype's motion depends on 60 FPS** (`discovering/03_MECHANICS.md` → *Control*). It must be rebuilt to depend on time.
- **The balance is calculated, not played.** The numbers for the first cell come from a simulation (D-18). Check them with real play as soon as the amino acid stage works.
- **Where the prototype and the decisions differ, the decisions win** for rules, and the prototype wins for the look. Known differences: atoms that leave do not come back, molecules are random sets, no knock-out by foreign atoms, nitrogen does nothing.
- **v0.1 now goes to the organism, without fights and without a visible map** (D-20 to D-24). Fight parameters and home sectors are in the data from the start.
- **The owner likes the water, atoms and molecules of the prototype, but wants a better interface** (D-24).
- **v0.1 has sign-up and a donate button** (D-17). The old GDD page says otherwise. Sign-up needs a server, so do not leave that choice to the end.
- **Cloud sessions cannot prove everything:** only Chromium, usually no graphics card. Safari, Firefox, a touchpad and real FPS need a real computer. Plan one short check by the owner before the release.

## Lessons from the owner's other projects
- One plan file and one result file per task. Parallel pull requests conflict only in `docs/changelog.md` and `docs/session.md`: keep both sides.
- The owner gets one short summary, never raw Developer or QA output.
- Long QA is only for changes the player can see. The owner has pushed back on long checks.
- If previews are on Vercel, they are behind a login. In farnel, agents open them with a bypass secret kept in the cloud environment (`VERCEL_AUTOMATION_BYPASS_SECRET`). Never print or commit it. COOH will need its own.
- Pushes that change only documents should not start a preview build. Set this up in task 1.1.
- Sessions can stop without a word. Set a check-in when you start one.
