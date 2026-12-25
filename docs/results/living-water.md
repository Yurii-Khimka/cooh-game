# Result — living water
_Date: 2026-12-25_

## Done
All five steps of the plan.

## Decisions Made
- **How atoms come back.** The water is bigger than the screen. An atom that leaves joins the others outside, and after 2–5 s one of them swims in. Its kind is chosen by the weights. If exactly the same six atoms came back every time, the water could stay without nitrogen, and the player could get stuck.

## Warnings
- The bounce from the player is temporary: joining (1.6) replaces it. Pairs swim past the player without touching.
- The small text over a new pair ("OH" in the prototype) is not there yet. It is a *whisper* and comes with the interface (1.5).
- Not checked: a real graphics card, Safari, Firefox, a touchpad.

## Performance
- Build: 210 KB gzip of 350.
- Memory: 4.5 → 4.95 MB in 42 seconds, and the growth slows down. The 30-minute test is still to do (1.14).

## Checks
- 30 minutes of simulated play: never more than 6 atoms, never empty for 10 seconds — pass
- Atoms leave only through the edge of the screen; nobody disappears on it — pass
- The mix of kinds follows the weights — pass
- Pairs part within 12 seconds; every held atom has one partner — pass
- 1,000 seconds with a wild mouse and changing windows: no broken values — pass
- Browser check: control, three sizes, no console errors — pass
- Screenshots: `docs/previews/living-water/`

## Owner's play test
- 2026-12-25: approved («Так, зливай»).
