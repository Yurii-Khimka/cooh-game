# Audit — release check of v0.1
_Date: 2026-12-26 · Build: local, after the merge of PR 31 · Scope: full · Machine: cloud session, 4 processor cores, no graphics card_

## In short
The game is ready for players, without sign-up and donations (D-63). Five problems were found and fixed. A person still has to look at it on a real computer: see *Not checked*.

## Found and fixed
| # | Weight | What happened | Now |
|---|---|---|---|
| 1 | Major | The game open in two windows: each wrote over the progress of the other | One window waits and says so. A click brings the game there |
| 2 | Major | Without graphics acceleration: a black screen with no words | The page says what to do |
| 3 | Minor | Amino acids and atoms shone through *Your creatures*, the help and the secret door, and some texts were hard to read | Only the water is seen there |
| 4 | Minor | A damaged save could give endless energy | Never more than the store |
| 5 | Minor | A link to the game had no description; "Start again" spoke of a molecule at every stage | Both have the right words |

## Browsers
| Engine | Result |
|---|---|
| Chromium | everything below |
| Firefox 162 | first minute, steering, pause, cell, creatures, help, secret door, organism, saving, full screen, fonts, work without the internet: no errors |
| WebKitGTK 2.52 (the engine of Safari, not Safari itself) | the same: no errors |

## What was tried
- **Saves:** 19 kinds of damaged data, no storage, full storage, a clock that went back, 400 days away, reload: the game always opens.
- **Control:** letting go outside the window, a window that changes size, no scrolling or zoom of the page.
- **Pause, "Start again"** (calm, on pause, with a cell), test keys are dead for players.
- **Screens:** 1280×800, 1440×900, 1920×1080, 1024×640 with zoom 125%, 1280×600, double pixels, less motion.
- **Sound:** nothing before the first click, silence in a hidden tab.
- **The whole way** from one atom to an organism: 22 games by bots with the real rules. In the browser each stage was opened with test keys, not played for 30 hours.
- `npm audit`: no known problems in the packages.

## Memory, 30 minutes
| | Minute 1 | 10 | 19 | 30 |
|---|---|---|---|---|
| A cell, normal speed | 7.3 MB | 7.5 | 7.7 | 7.9 |
| Ten times faster, 9 organisms and new games, screens opened | 7.9 MB | 9.3 | 10.1 | 10.1 |

No leak: the second run stops growing after minute 19.

## Time of the code in one frame, 1440×900
| | Average | Worst 1% |
|---|---|---|
| One atom | 0.4 ms | 2.6 |
| A chain, busy water | 0.5 ms | 3.6 |
| A cell, busy water | 0.6 ms | 4.8 |
| An organism, in a frame that paints it | 10–11 ms | 14–17 |

**The organism is the heaviest thing in the game.** It is painted again up to 30 times a second. Painting itself takes 1–3 ms; most of the rest is sending the picture to the graphics, which the processor does here. A real graphics card should be much quicker, and the owner measured it: **120 FPS, 8.3 ms, the worst frame 9.4 ms** with an organism in busy water (a Mac with a 120 Hz screen, Chrome, the version before these fixes).

## First load
Ready in 1.5 s with 20 Mbit and 3.4 s with 1.6 Mbit; 302 KB. The build is 324 KB of 350.

## Not checked
- FPS on a weaker computer.
- Safari itself, a touchpad, the sound by ear in Safari and Firefox.
- A real new player on the whole way, and whether the clues of the rare organisms are clear.

## Owner's answer
- 2026-12-26: approved, together with the new music and the smaller organisms («Так, зливай»).
