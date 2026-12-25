# Audit — performance
_Date: 2026-12-25 · Build: `15b6a84` · Machine: cloud session, 4 processor cores, no graphics card_

## In short
The game is light. The code needs about 0.5 ms of the 16.7 ms that one frame has at 60 FPS. On the owner's Mac it runs at 120 FPS.

## On a real computer
The owner's Mac with a 120 Hz screen, Chrome, a molecule of two atoms: **120 FPS, 8.3 ms on average, the worst frame 9.1–9.3 ms** (two readings of half a second each). The target is 60.

## Work in one frame (1440×900)
| | One atom | Chain of ten, busy water |
|---|---|---|
| Time of the code, average | 0.42 ms | 0.48 ms |
| Time of the code, worst 1% | 1.6 ms | 1.6 ms |
| Draw calls | 3 | 4.5 |
| Data sent to the graphics card | 29 KB | 23 KB |
| Painted area, in screens | 2.1 | 2.4 |

"Busy water" is 6 atoms, 38 sparks, 3 amino acids and a molecule. The time of the code does not count the painting itself: here the processor paints, on a laptop the graphics card does.

## Memory
The 30-minute test is still running. The numbers will come here.

## First load
| Connection | Ready to play | Downloaded |
|---|---|---|
| 20 Mbit, 40 ms | 1.4 s | 249 KB |
| 1.6 Mbit, 150 ms (slow 4G) | 3.1 s | 249 KB |

The whole build is 269 KB gzip of 350; a player does not download the parts for other kinds of graphics.

| Part | KB gzip |
|---|---|
| Main file: the game and most of PixiJS | 130 |
| Drawing with WebGL | 48 |
| Two fonts | 66 |
| Styles | 3 |
| Not downloaded in this test (WebGPU, Canvas) | 22 |

## The three most expensive things
1. **The background.** The deep water covers the whole screen and the light of the energy source covers 45% of it: 1.45 of the 2.4 screens that are painted.
2. **PixiJS itself**: about 0.26 of the 0.48 ms. Our own frame, with rules and views, takes about 0.16 ms.
3. **The main file** in the first load: about 0.9 s of the 3.1 s on slow 4G.

## Ideas, not needed now
- Ask for the fonts together with the main file: on slow 4G this could save up to half a second. Not tried.

## Not checked
- An average laptop without a strong graphics card; a long chain on a real computer; Safari; Firefox. A person opens https://yurii-khimka.github.io/cooh-game/?meter and reads the line with the numbers.
