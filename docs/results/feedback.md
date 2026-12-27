# Result — feedback, counter, icon
_Date: 2026-12-27_

## Done
- One field for feedback; it keeps the words if sending fails.
- The counter: first visit, the same day, another day, the first atom joined; where people come from.
- An icon of the page: `public/icon.svg`, `public/favicon.ico`.
- The Privacy Policy tells about the feedback and the counter.

## Warnings
- Before the merge: the new `firestore.rules` in the console, and the counter `cooh-space` registered by the owner.
- The counter was not tested with the real server: it is not reachable from here and the address is not registered yet.
- Anybody can write a letter, so a bad person could fill the free daily limit. Then saving on the server waits until the next day; the game goes on.
- The build is 346 KB of 350 KB: the next feature needs room first.

## Checks
- `npm run check`: 250 tests. `npm run test:browser`: no problems. `tests/account/check.mjs`: a letter arrives, bad letters are refused, nobody is asked twice: no problems.

## Preview
Local build. Pictures: `docs/previews/feedback/`.

## Added: the donate button
The address was read from the owner's QR code, its checksum is right, and the QR code of the game was read back from a picture of the page: the same address.

## Owner's answer
«і зливай все» — 2026-12-27.

## Changed later the same day (D-87)
The owner chose the place from three pictures: *Feedback* and *Support* stand at the bottom right of the game. Picture: `docs/previews/feedback/buttons.jpg`.

The buttons and the picture for posts: «Так, зливай» — 2026-12-27.
