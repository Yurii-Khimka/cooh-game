# Result — sign-in and saving in the account
_Date: 2026-12-27_

## Done
- All five steps of the plan.

## Decisions Made
- One document for each player, packed: one write saves everything, and nothing can be half saved.
- The database is used through plain requests, without its library: smaller, and the first load stays the same.
- The private play test page has no account: such a page may not talk to a server.

## Warnings
- **The real window of Google was not tested**, because it works only with a real Google account. The rest was tested with the emulator of Firebase. The owner checks it on the live site.
- **`firestore.rules` must be published in the console**, or signing in works and saving does not.
- Signing in needs HTTPS on cooh.space.
- When the page is closed at once, up to 5 minutes may be missing on another computer. They are kept in the first browser.

## Checks
- `npm run check`: 249 tests, 339 KB of 350 KB. `npm run test:browser`: no problems.
- `tests/account/check.mjs`: 13 checks of the rules (another person, nobody, wrong and too big data) and 9 checks of two computers (first meeting, two at once, a lost answer, no server, signing out): no problems.

## Preview
Local build. Pictures: `docs/previews/account/`.

## Owner's answer
«Так, зливай» — 2026-12-27.
