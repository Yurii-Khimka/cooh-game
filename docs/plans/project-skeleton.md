# COOH — Plan: project skeleton
_Updated: 2026-12-25 · Role: Developer_

## Task
Create the project: an empty water scene that builds, is tested and can be published.

## Context
- Owner, 2026-12-25: «Все інше погоджуюсь з тобою. Давай першу версію запускати на GitHub Pages.»
- `discovering/08_TECH.md`, `discovering/07_UI_UX.md`; decisions D-32 to D-35
- Prototype: the background and the warm light on the left

## Steps
1. TypeScript (strict), PixiJS, Vite, ESLint, Prettier, Vitest.
2. Folders as in `08_TECH.md`. A lint rule stops `src/rules/` from using PixiJS or the browser.
3. Main loop on time, not frames; the longest step is 0.05 s.
4. Water gradient and the light of the energy source, exact values from the prototype.
5. Frame meter: only in development or with `?meter`.
6. Checks on every pull request; publishing `main` to GitHub Pages; size limit 350 KB gzip.

## Do NOT
- Build currents, atoms or interface: they are 1.2 and later.
- Copy the prototype's code.

## Verification
- The scene fills the window at 1280×800 and 1440×900 and follows its size
- No errors in the console; players do not see the meter
- QA scope: short. Game Designer review: no

## Branch
The session's branch, pull request into `main`

## Commit
`feat(app): project skeleton`

## Session Update
One line in *Completed*

## Output
`docs/results/project-skeleton.md`
