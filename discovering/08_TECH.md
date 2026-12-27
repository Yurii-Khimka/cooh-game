# 08 — Technology

## Stack
| Part | Choice | Status |
|---|---|---|
| Language | TypeScript | CONFIRMED |
| Graphics and animation | PixiJS (WebGL) | CONFIRMED |
| Build tool | Vite | CONFIRMED |
| Accounts and saving | Firebase: sign-in with Google, Firestore in Europe, the free plan (D-82) | CONFIRMED |
| Hosting of the first version | GitHub Pages, free, from `main`. The repository must be public | CONFIRMED |

The new game is written from scratch. The prototype is the standard for design, **not a base for code**.

## Architecture
Decided:
- **Energy is calculated on the server** from the time that passed, so nobody can cheat.
- **The creature is saved as a genome** in the database, ready for future fights between players.

- **Ready for later, hidden in v0.1:** every organism has fight parameters (`04_COMBAT.md`).
- **Organisms are born on the server.** It chooses the seed, so nobody can pick a lucky one.

Tables, first idea: `players` (home sector) · `creatures` (the one in work) · `organisms` (genome, `11_ORGANISMS.md`) · `sectors` (number, neighbours, kind). `fights` comes with v0.3.

- **Game rules are separate from drawing.** The rules are plain TypeScript with no PixiJS and no browser code. They can be tested alone and later run on the server.
- **All balance numbers live in one place** in the code and match `06_ENERGY_MATH.md`.
- **Movement depends on time, not on frames.** The game runs 60 equal steps a second and draws smoothly between them, so it feels like the prototype on every screen (see `03_MECHANICS.md` → *Control*).

## Saving and starting again
- Progress is saved by itself. Without an account it stays in the browser: molecule, energy, discoveries and time of play. The water is new each time.
- **"Start again" clears the whole state** — everything, including what is on the screen now. Only the collection of finished organisms stays. An earlier prototype had a bug where the old state stayed.

## The account
The player can sign in with Google (D-82, D-83). Without it the game works as before, only in this browser.

- **What is kept:** one document for each player, with all creatures and their journals, packed. Sound and music stay in the browser.
- **When it is sent:** every 5 minutes of play, when the page is hidden, when an organism is born, at a new game and when another creature wakes up. News come at the start and when the player returns to the page.
- **One computer at a time.** Each write names the edition it knows. If another computer wrote later, the game here is covered with *The game goes on in another place*; a click brings the newest creatures.
- **When two computers meet,** the creature from the account is in the water. The one from this browser falls asleep if it was played for more than 10 minutes since the last meeting. So a creature can be there twice, but is never lost.
- **Signing out** works only after everything is on the server. Then the browser is empty and begins with a new atom.
- **Deleting the account** removes the document and the sign-in from the server. The creatures stay in this browser. Another computer learns about it at its next visit and goes on without the account. If the last sign-in was more than 4 minutes ago, Google asks once more.
- **The Privacy Policy** is `public/privacy.html`. Anything new that is kept or sent must be written there first.
- **Data that this version cannot read is never written over.**
- **Who may read:** only the player. The guard is `firestore.rules`; the owner publishes it in the Firebase console after every change.
- The library for signing in (about 28 KB) is loaded only by those who sign in, so it is not in the limit of 400 KB.
- The code: `src/account/`, `src/rules/account.ts`. The check with two computers: `tests/account/check.mjs`.
- Not yet: energy and births are still counted in the browser, so a player can cheat.

## Feedback and the counter
- **Feedback** (D-85): a letter without a name goes to the collection `letters` in Firestore: the words, the stage, the minutes of play, the time. Anybody may write one, nobody may read them; the owner reads them in the Firebase console. Code: `src/account/letters.ts`.
- **The counter:** https://cooh-space.goatcounter.com, only on cooh.space. `/new` is the first visit, `/again` the same day, `/back` another day, `joined` the first atom. A link can say where it stands: `cooh.space/?from=reddit`. Code: `src/app/counter.ts`.

- **A picture for posts** about the game: `public/screenshot.png`. The game never loads it, so it is not in the budget.

## Without the internet
After the first visit the browser keeps all files of the game, so it opens and saves with no network (D-58).

- With the internet the player always gets the newest version. If the network is silent for 4 seconds, the kept version opens.
- A new version never takes files from a game that is open now.
- Progress is saved in the same place as before. Nothing is sent anywhere without an account.
- The files: `scripts/offlineWorker.js`, `scripts/offline.mjs`.

## Performance
- Stable **60 FPS** on an average laptop.
- No memory leaks in 30 minutes of play.
- **The whole build is at most 400 KB (gzip)** (D-95; before: 350). A script checks it on every pull request. The skeleton took 156 KB, with the water and the atom 209 KB.

## Folders of the code
| Folder | Job |
|---|---|
| `src/rules/` | rules of the game; no drawing, no browser |
| `src/view/` | drawing with PixiJS; colours and sizes in `theme.ts` |
| `src/hud/` | the interface around the water: plain HTML and CSS |
| `src/sound/` | melodies, music and the sound of water, made by the browser itself: no sound files |
| `src/account/` | signing in and saving on the server |
| `src/app/` | puts the game together, the main loop |
| `src/texts/` | every text the player reads |
| `src/dev/` | tools for development; players do not load them |

## Hosting
GitHub Pages serves only files. The address is cooh.space (D-81). The account lives in Firebase. Pages shows only `main`, so a task that is not merged yet is shown to the owner as a private page made from the build.

## Devices
v0.1 is for computers. Phones come later.

## Money
A donate button: *Support* at the bottom right, USDT in the TRON network (D-86). It is only support or cosmetics. **Never an advantage in the game.**

## Version plan
| Version | What the player gets |
|---|---|
| **v0.1** | one player, from atom to **organism**; random organisms with parameters; a collection saved in the account; sign-up; donate button. **No fights, no map on the screen.** |
| **v0.2** | the life of an organism (D-67, D-68): endless evolution, then meetings with other organisms led by the game. No server |
| **v0.3** | a server: sign-up, real players, the donate button |
| **v1.0** | the title "the most resilient in the Universe" |

There is no map (D-67). Sign-up and the donate button moved from v0.1 to v0.3 (D-63).
