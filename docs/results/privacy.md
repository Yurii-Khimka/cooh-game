# Result — Privacy Policy and deleting the account
_Date: 2026-12-27_

## Done
- `public/privacy.html`: what is kept, where, why, for how long, how to delete it, rights, children.
- *Delete account* in the card of the account, with a question before it.
- A link to the page where the player signs in.

## Decisions Made
- The creatures stay in the browser after the account is deleted: nobody loses the game by mistake.
- The page has its own small style and the fonts of the system: it opens without the game.

## Warnings
- The address for letters is `sayhi.source@gmail.com`, chosen by the owner. Everybody can see it.
- The text was written by an agent from the pages of Google and GitHub. It is not the advice of a lawyer. The owner reads it.
- The second question of Google (a sign-in older than 4 minutes) was not tested: it needs a real Google account.

## Checks
- `npm run check`: 249 tests, 342 KB of 350 KB. `npm run test:browser`: no problems.
- `tests/account/check.mjs`: also deleting on one computer while another is open. No problems.

Sources: https://firebase.google.com/support/privacy · https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages

## Preview
Local build. Pictures: `docs/previews/account/`.

## Owner's answer
«Так, зливай» — 2026-12-27.
