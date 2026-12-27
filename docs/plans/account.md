# Plan — sign-in and saving in the account
_Date: 2026-12-27_

**Goal:** the creatures of a player are safe on a server and come to every computer (roadmap 3.1).

**Context:** `discovering/08_TECH.md` → *The account*, `src/app/storage.ts`, `src/rules/save.ts`.

**Steps**
1. Joining of two sets of creatures, as pure rules with tests.
2. Firebase sign-in, loaded only when needed; the database through plain requests, to stay light.
3. A card in the settings: sign in, sign out, what to do when it fails.
4. Rules of the database, checked with the emulator.
5. A check with two computers and one player.

**Not in this task:** Privacy Policy, deleting the account, protection from cheating.

**Verification:** `npm run check`, `npm run test:browser`, `tests/account/check.mjs`; the real window of Google on the live site by the owner.
