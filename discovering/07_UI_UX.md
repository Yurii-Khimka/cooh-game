# 07 — UI and UX

## The standard
**`prototype/v0-concept/index.html` is the standard. The owner fully approved its UI and its feel.** The new game must look and move the same way. The code is written from scratch; the look is not.

If this document and the prototype disagree about the look, the prototype wins. Report the difference.

## Principles
- The screen is an aquarium. As little interface as possible.
- Details appear only on pause or when the player points at something.
- Progress to the goal is always visible, so the player knows what to look for.
- Hints live in the water, next to the thing they explain.

## Always on the screen
| Place | What |
|---|---|
| Top left | energy arc: amount / store, income per second |
| Top centre | name of the stage (hidden when the screen is 760 px wide or less) |
| Top right | formula or name of the entity + progress to the goal; pause, sound and help buttons |
| Under the entity | its energy; turns gold when a try is possible |

Progress text example: «до гліцину: C 1/2 · H 3/5 · N 0/1 · O 2/2».

## Appears when needed
- **Steering:** a dotted line to the nearest atom, with the chance and the price.
- **Pointing at something:** a card with its name, price, benefit and chance.
- **Pause:** the word «Пауза» and a short hint.
- **Toasts** (short messages at the top, at most 3): discoveries, joins, meetings.
- **Floating text in the water:** "+1", "flew away…", the reason why an atom did not stick.
- **Hint at the bottom:** first 40 seconds and on pause.
- **Help card:** rules, "Start", "Start again". "Start again" asks to confirm.

## Visual style
Dark water, glass bubble atoms, light currents, pale molecule shapes in the background, a warm light on the left as the energy source.

Fonts: **Unbounded** (names, numbers, atom letters) and **Inter** (everything else).

| Role | Colour |
|---|---|
| Water, centre → middle → edge | `#14465A` → `#0B2A3B` → `#051320` |
| Text / quiet text | `#E6EEF2` / `#9DBBC8` |
| Panel / panel line | `rgba(8,26,38,.82)` / `#1C4456` |
| Gold (energy, action) | `#FFC56B` |
| Hydrogen | `#E9E4DA` |
| Oxygen | `#62D2F0` |
| Carbon | `#F0A35A` |
| Nitrogen | `#A57BF0` |
| Glycine / alanine / serine / valine | `#8FE3F0` / `#F2B880` / `#B8A6F5` / `#9BE0B0` |

All other values (sizes, glows, line widths, timings): read them from the prototype.

## Joy
A successful join gives rings, a warm flash over the screen and a rising chord. A failed try gives a small quiet sound and the returned energy. Never a punishment.

## Sound
Soft sine tones in the prototype, with an on/off button. Sound starts only after the player's first action (a browser rule).

## Comfort
- Buttons are at least 44 × 44 px, have a visible focus and a text label for screen readers.
- `prefers-reduced-motion` is respected. The prototype does this only for toasts and the progress bar, not for the water. How calm the water should become is a task for the Game Designer.

## Onboarding — the point of the game in 60 seconds
Not in the prototype.
1. Darkness, the sound of water. Text: «Всесвіт порожній. Ти — один атом».
2. At the bottom, a "ladder" of six shapes, atom to organism. Only the first one glows. Text: «Збудуй найвитриваліше життя у Всесвіті».
3. Hint: «Затисни мишку». **The first join is guaranteed**, so joy comes at once.
4. Only then: pause, chances and risk.

## Only in the prototype
Test keys — do not ship them to players: **F** speeds time up 10×, **G** builds glycine at once.
