# COOH — Source of Truth

This folder says **what the game must be**. `docs/` says how the work is going.

## The rule
> One fact lives in one document. Other documents link to it; they do not repeat it.

If the same fact is stated in two places, one of them is wrong. Report it to the Planner.

The Game Designer edits this folder by a plan. The Planner may edit it after the owner agreed. Developer and QA read it and never change it.

## The documents

| # | Document | Owns |
|---|---|---|
| 01 | `01_CONCEPT.md` | what the game is, the goal, the feeling, audience, pace |
| 02 | `02_STAGES.md` | the six stages and what moves the player from one to the next |
| 03 | `03_MECHANICS.md` | control, the living water, joining, meetings, dead-end protection, entity parameters |
| 04 | `04_COMBAT.md` | fights and adaptation |
| 05 | `05_WORLD_MAP.md` | planet map, sectors, movement, eviction, rooms |
| 06 | `06_ENERGY_MATH.md` | every energy number: income, prices, chances, weights, balance target |
| 07 | `07_UI_UX.md` | screen layout, visual style, onboarding, sound |
| 08 | `08_TECH.md` | stack, architecture, accounts and saving, money, version plan |
| 09 | `09_OPEN_QUESTIONS.md` | everything not decided yet |
| 10 | `10_MOLECULES.md` | the bond matrix: real molecules, joining, taking places |
| 11 | `11_ORGANISMS.md` | how organisms are generated, their parameters, the collection |

## Reading the numbers
Each number has one of three sources. Do not mix them up.
- **Decided** — the owner said it. No special mark.
- **Prototype** — the value the prototype uses now. It is the starting value for the new game. Only the Game Designer changes it.
- **Estimate** — a guess that waits for a calculation.

## Where it came from
- Game concept (GDD), read on 2026-12-25: https://claude.ai/artifact/WCn9cYKvz5pSzuFMbbJ8Ak. It was moved here. **From now on this folder is the source of truth, not the GDD page.**
- The owner's decisions made after the GDD: `docs/decisions.md`.
- Approved prototype: `prototype/v0-concept/index.html` — the standard for look and feel.
- Early mock-ups under the old name "Primordial": https://claude.ai/artifact/JZBStxCPqAW5VoYk5yfTME. **Background only.** They show ideas that are not in the game (viruses, planets, a gene library, a "risk it" button). Never build from them.

## Where other things live
- Decisions → `docs/decisions.md`
- Queue and phases → `docs/roadmap.md`
- Current state → `docs/session.md`
- History → `docs/changelog.md`
