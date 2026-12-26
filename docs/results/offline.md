# Result — without the internet
_Date: 2026-12-26_

## Done
- The build has a service worker (a small helper of the browser) that keeps all files of the game after the first visit.
- With the internet the page always comes from the server. Without it, or after 4 seconds of silence, the kept game opens.
- The browser test opens the game a second time with the server switched off.

## Decisions Made
- A new version waits until the old game is closed: an open game never loses its files.
- No new library: about 60 lines of our own.
- The private play test page does not have it: it is one file inside another site.

## Checks
- First visit, no network, a new version with the network, the new version without it, a silent network; in a folder, as on GitHub Pages
- Not checked: Safari, Firefox, the real address (only after the merge)

## Owner's answer
- 2026-12-26: approved («Так, зливай»).
