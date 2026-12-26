# Audit — check of v0.2
_Date: 2026-12-26 · Build: local, after the merge of PR 36 and the new help · Scope: what is new since v0.1, and the old checks again · Machine: cloud session, 4 processor cores, no graphics card_

## In short
Version 0.2 works. Three minor problems were found and fixed. One question of balance is for the owner.

## Found and fixed
| # | Weight | What happened | Now |
|---|---|---|---|
| 1 | Minor | Damaged data of mutations could give endless energy | Such data is not read |
| 2 | Minor | With no storage, "Progress is not saved here" went by in the dark of the first minute, where nobody sees it | It comes after the first minute |
| 3 | Minor | An organism and a guest were often painted in the same frame, the heaviest frame of the game | They take turns |

## For the owner
**The store of an organism is almost always full.** In games of an hour a day by bots it is 90–96% full on average, and Recovery works 7–21% of the time. So mutations of Store and Recovery help less than those of Speed and Protection. Nothing was changed.

**A dearer mutation hardly helps.** Tried with the real rules, two games of seven days for each price. An organism fills up again while the game is closed, and mutations are rare.

| Price | Store full on average | Recovery works |
|---|---|---|
| 22,800 (now) | 85–93% | 10–29% of the time |
| 36,480 | 86–92% | 15–24% |
| 43,300 | 81–86% | 21–30% |

## What was tried
- **Browsers:** Chromium; Firefox 162 and WebKitGTK 2.52 (the engine of Safari, not Safari itself): first minute, steering, pause, cell, creatures, help, organism, mutation, explanation of a sign, guest, saving, full screen, no internet. No errors.
- **Saves:** 10 kinds of data of mutations, 19 kinds of damaged saves, no storage, full storage, a clock that went back, 400 days away, reload, two windows.
- **Looks:** all 32 forms with each of the ten drawings of mutations.
- **Also:** pause, "Start again", test keys are dead for players, focus by keyboard, less motion, no graphics card, lost graphics.
- **Pace:** four games of ten days with guests, food and hunting: 3–6 mutations in ten days, the energy never empty.

## Memory, 30 minutes
| | Minute 1 | 10 | 19 | 30 |
|---|---|---|---|---|
| Organism, ten times faster, 66 mutations, many guests, screens opened | 9.9 MB | 10.8 | 11.7 | 11.7 |
| 9 organisms and new games, ten times faster | 8.7 MB | 10.5 | 10.9 | 11.4 |

No leak seen: after minute 13 both stay between 10.7 and 11.9 MB.

## Time of the code in one frame, 1440×900, average
| | Before | Now |
|---|---|---|
| Organism | 4.8 ms | 6.5 |
| Organism with four drawings | 8.3 ms | 8.3 |
| Organism and a guest | 9.4 ms | 8.9 |
| Organism with four drawings and a guest | 16.7 ms | 14.3 |

One short run each: a difference of 1–2 ms is noise. With a guest, 3 frames of 168 painted both bodies; most of the time goes to sending a picture to the graphics, which the processor does here.

## First load
Ready in 1.6 s with 20 Mbit and 3.5 s with 1.6 Mbit; 314 KB. The build is 336 KB of 350.

## Not checked
- The frame rate on a real graphics card with an evolved organism and a guest.
- Safari itself; the sound by ear.
- A long game by a person.
