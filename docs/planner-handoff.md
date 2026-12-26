# Planner handoff — 2026-12-26
_For the next Planner. Read this first, then `docs/planner.md`, `docs/roadmap.md`, `docs/decisions.md`, `discovering/README.md`._

## Where we are
- v0.1 is live, without sign-up and donations: https://yurii-khimka.github.io/cooh-game/. The whole way from one atom to an organism works, with 32 forms, 16 of them very rare.
- The release check is done: `docs/audits/release-check-2026-12-26.md`.
- New music for *Sea* and *Quiet garden* (D-65) and smaller organisms (D-66) are merged and live. The owner has not yet said how the new music feels.
- Merged: the big world (D-70), quieter *Sea* (D-69), the drawings of evolution (D-71). Result: `docs/results/big-world.md`.
- Merged: 18 amino acids, one size, evolution (D-72 to D-74). Result: `docs/results/evolution.md`.
- Merged: meetings with other organisms (D-75). Result: `docs/results/meetings.md`.
- Merged: one energy, mutations by chance, the food turns them (D-76, D-77). Result: `docs/results/one-energy.md`.
- Merged: help about evolution and guests, no name button in the card (D-78), the check of v0.2. Audit: `docs/audits/release-check-v0.2-2026-12-26.md`.
- The store of an organism is almost always full, so Recovery seldom works (see the audit). So Recovery now shortens the wait for the next mutation (D-79), on the branch, waits for the owner.
- v0.3 as told to the owner: sign-in with Google and saves first, then the domain (progress is tied to the address), Privacy Policy, protection from cheating last. The owner has to make the Supabase and Google Cloud projects.
- Everything with a database and a server waits (D-63): 1.18 sign-up, 1.21 donate button.

## Your first steps
1. Read `docs/plan.md` and the last decisions, D-56 and later.
2. v0.2 is the life of an organism, without a server and without a map (D-67, D-68). See `docs/plans/evolution.md`.

## About the owner
- Yurii, a product designer who also builds. Does not write the code; runs a team of agents and approves.
- Writes in Ukrainian. Answer in Ukrainian, short and simple.
- Wants finished work: agents check everything, the owner says yes or no.
- Knows design well. Show the preview and screenshots rather than long text.

## What to watch
- **The feel is the product.** The owner approved the prototype's motion and the look of every stage.
- **The balance is checked with bots, not with real people.** An hour a day should lead to an organism in about a month (D-56).
- **Where the prototype and the decisions differ, the decisions win** for rules, and the prototype wins for the look. Known differences: atoms that leave do not come back, molecules are random sets, no knock-out by foreign atoms, nitrogen does nothing.
- **v0.1 now goes to the organism, without fights** (D-20 to D-24). The map is dropped (D-67).
- **The owner likes the water, atoms and molecules of the prototype, but wants a better interface** (D-24).
- **v0.1 has sign-up and a donate button** (D-17). The old GDD page says otherwise. Sign-up needs a server, so do not leave that choice to the end.
- **A cloud session has no graphics card.** Real FPS, a touchpad and Safari itself need a real computer. Firefox (conda-forge) and WebKitGTK (Ubuntu) can run there through WebDriver.

## Lessons from the owner's other projects
- One plan file and one result file per task. Parallel pull requests conflict only in `docs/changelog.md` and `docs/session.md`: keep both sides.
- The owner gets one short summary, never raw Developer or QA output.
- Long QA is only for changes the player can see. The owner has pushed back on long checks.
- **The repository is public**: write nothing private in documents, commits or pull requests.
- Pushes that change only documents should not start a preview build.
- Sessions can stop without a word. Set a check-in when you start one.
