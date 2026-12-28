# 07 — UI and UX

## The standard
**`prototype/v0-concept/index.html` is the standard. The owner fully approved its UI and its feel.** The new game must look and move the same way. The code is written from scratch; the look is not.

If this document and the prototype disagree about the look, the prototype wins. Report the difference.

## Principles
- The screen is an aquarium. As little interface as possible.
- Details appear only on pause or when the player points at something.
- Progress to the goal is always visible, so the player knows what to look for.
- **The scale of the cell** (from the first amino acid): three capsules, each is one organelle. The one in work shows its ten places. Under it are the three ways: amino acid, protein, organelle. A way that is not open yet is pale. With an organelle the row begins with what it eats.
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
- **Steering:** a dotted line to the nearest atom that has a place, with the chance, the price and the result. The words stand behind the atom and never cover the player.
- **Pointing at something:** a card with its name, price, benefit and chance.
- **Pause:** the word «Пауза» and a short hint.
- **Toasts** (short messages at the top, at most 3): discoveries, joins, meetings.
- **Floating text in the water:** "+1", "flew away…", the reason why an atom did not stick.
- **Hint at the bottom:** first 40 seconds and on pause.
- **Help:** see *Help* below. "Start again" is not in it (D-55).

## Language
**The game speaks English.** The prototype and the concept page are in Ukrainian; they are only examples of the look.

## Interface v1
_Approved by the owner 2026-12-25._

The owner likes the water, atoms and molecules as they are, and asked for a more beautiful interface in the same style. Example: `docs/research/concepts-v1/index.html`. It replaces the prototype's interface; everything else stays.

**One idea: the interface is made of the same glass as the atoms.** Round shapes, light at the top left, a thin bright edge. No square boxes. Gold means only three things: energy, the current stage, something new.

| Part | Before | Now |
|---|---|---|
| Energy | an arc | a glass drop that fills with golden liquid |
| Stage | a line of text | six small bubbles; the current one is gold, its name is below |
| Goal | "C 1/2 · H 3/5" | small atoms: full ones are collected, empty ones are missing. It shows the nearest amino acid |
| Pause, sound, full screen, diary, help | square buttons, words | one round button with the picture of the creature (see *Your creatures*). Pause is the space bar. In a window up to 1500 px wide the goal stands under it |

**Feedback and Support** are two small glass buttons at the bottom right, with an icon and a word (D-87). Each opens a card right over the water; closing it leads back to the water. They are hidden in the dark of the first minute. After 10 minutes of play a bubble offers *Feedback* one time; *Support* never opens by itself.

**Full screen.** One button hides the browser: only the water stays. The same button or Esc brings the browser back. Pressing Esc only leaves full screen; it must not close or restart anything. Where the browser does not allow full screen (for example, Safari on an iPhone), the button is hidden.

On a phone the goal moves under the stages.

### Notifications
Three levels. The calmer the news, the smaller the sign.

| Level | For | How |
|---|---|---|
| **Whisper** | small things: +40, "flew away" | text next to the creature, 2 seconds |
| **Bubble** | discoveries, a place taken, a meeting, no connection | a glass bubble rises from the bottom left (on a phone: under the goal), 5 seconds; 12 when it offers something |
| **Moment** | a new stage, a new organism | big quiet words under the creature, the water lights up, 5 seconds |

- One bubble at a time; the others wait. Never over the creature.
- No red, no alarm, no button to close.
- Bubbles and moments are kept in the **journal** of the creature: the last 30, the newest first. News that is only for now (tips, energy for the time away, no saving) is not kept. Growth while the game was closed is kept.
- The journal also has **every discovered molecule**: its real shape, name and formula. It says how many there are, but not how many are left: one creature cannot meet them all.
- **A gold dot** on the button means a new discovery or a new stage. "Start again" clears the journal.

### Your creatures
There is **one button in the water: a round picture of the player's own creature** (D-53). It opens the only other screen of the game. While it is open, the world waits.

- **All creatures drift in the water.** The present one is big and stands in the middle, the sleeping ones are in their shells, the newest first. "New game" is always the first after the present one. The screen scrolls when there are many.
- **At the bottom are the settings:** sound, music, full screen, help. Each shows its key. The last one is **Sign in**, or **Account** for those who are signed in; it has no key. It opens a small card and never opens by itself.
- A click on a creature opens its **journal**: a big picture, what it is, its energy, what it loves, and a button to play it. Next to it is what happened to it, with dates, and the molecules it discovered. An organism in the water can get a new name here, and only here: the card in the water has no button (D-78).
- **When an organism is born, a bubble offers once to name it** (D-78). It stays 12 seconds and goes away by itself; the game goes on. A press opens the page of the organism with the name ready to be changed.
- **Before another creature or a new game begins, a notice** shows who falls asleep and who comes instead. The player can stay with the present one.
- A player who has sleeping creatures sees this screen first, when the game opens.
- A gold dot on the button means something new in the journal.
- **Under all creatures are the very rare organisms** (D-64): sixteen dark shapes, each with a clue. A shape gets its light and its name when the player has this organism. How many are found stands in the title. Rules: `11_ORGANISMS.md` → *Very rare organisms*.

- **"Start again" is in the journal of the present creature**, under "Play on". It clears the creature for good, so it asks first, and the safe answer has the focus. An organism does not have this button: it is never deleted, and "New game" lets it sleep.

### Help
**Pictures, not a list of rules** (D-55). The help only explains; nothing in it changes the game.

- It opens at the stage where the player is: three small moving pictures, each with a name and a short note.
- The six stages are at the top, and the player can look at any of them. The present one is gold. After them comes *Evolution*: mutations, food and guests.
- The keys are in one row at the bottom.
- The pictures use the same atoms, molecules, organelles and creatures as the game.
- When the browser asks for less movement, the pictures stand still and show the result.

### While you were away
When something joined the creature during a long absence, the player first sees it as they left it. Then each part flies in and joins, one after another, and the creature changes before their eyes. At the end the new stage is said in big words. It takes about 15 seconds and can be skipped. The result is saved before the story begins. Only energy, or material for a copy, is told in a small bubble.

## Visual style
Dark water, glass bubble atoms, light currents, pale molecule shapes in the background, a warm light on the left as the energy source. In a narrow window the light moves further to the left; it must never end with a visible line.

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
| Glycine / alanine / serine / valine | `#8FE3F0` / `#EFE9DE` / `#B8A6F5` / `#F2B880` |
| The rare green organelle | `#9BE0B0` |
| The other amino acids | shades of their family: `src/view/theme.ts` → `acids` |

All other values (sizes, glows, line widths, timings): read them from the prototype.

## Joy
A successful join gives rings, a warm flash over the screen and a rising chord. A failed try gives a small quiet sound and the returned energy. Never a punishment.

## Sound
- Soft sine tones, with an on/off button. The game remembers the choice. Sound starts only after the player's first action (a browser rule).
- The tones are the prototype's: rising notes for joy, two low falling notes for "no".
- When several things happen at once, only the most important one sounds. A discovery may ring together with a join.
- A very quiet sound of water lies under the tones. It is silent on pause, and everything is silent when the tab is hidden. *(New: the prototype has no sound of water.)*
- **Quiet music** plays all the time. The player chooses one of three tracks, or no music (D-51). The music button or the key M goes on to the next one; the game remembers the choice. "No music" leaves the sounds of the game on, and the sound button turns off everything. When a track changes, the old one fades away in about three seconds.
  - *Space* — the first one, described below.
  - *Sea* — a sunny shore (D-65): a soft guitar that rocks like a boat, six steps in a bar, a short warm line of a marimba, and surf with foam, far behind the music (D-69). Major chords, almost no echo. Sometimes only the sea is heard.
  - *Quiet garden* — the lightest one (D-65): single tones of a quiet piano, now and then a small bird, and much silence. Nothing low, nothing long, no drone. The melody uses only C, D, E, G and A, so no two tones hurt each other.
- **Space:** slow wide chords, a deep bass, rare small bells and, in every third part, a soft pulse. It is written by the game while it plays, so it never repeats exactly. It uses only A minor and C major, so the tones of the game always fit. It is quieter than those tones. The scale and the loudness are the same for all three tracks; the style, the size of the room and the water under the music are different. On pause the music goes on, but softer.

## The secret door
It looks like *Your creatures*: the stages on top, as in the help, and all forms of the stage below. It opens at the stage of the player. Rules: `03_MECHANICS.md` → *The secret door*.

## Keys
| Key | What it does |
|---|---|
| Space | pause |
| M | next music track, or no music |
| S | all sound on or off |
| F | full screen |
| D | journal of the present creature |
| Z | your creatures |
| H | help |
| Escape | closes a card |

The keys go by their place on the keyboard, so they work with every language. The help card shows them.

## Comfort
- Buttons are at least 44 × 44 px, have a visible focus and a text label for screen readers.
- `prefers-reduced-motion` is respected. The prototype does this only for toasts and the progress bar, not for the water. How calm the water should become is a task for the Game Designer.

## Onboarding — the point of the game in 60 seconds
Not in the prototype. A new player sees it once in each browser; "Start again" does not repeat it.
1. **Darkness.** Only the player's atom is seen, in its own light, in the middle. "The universe is empty. You are one atom." The sound of water starts with the first click (a browser rule).
2. **The way.** Six forms at the bottom, from atom to organism; only the first one glows. "Build the most enduring life in the universe."
3. **The first join.** The dark goes away. One other atom waits near the player and does not swim away. "Hold the mouse. Swim to the other atom." **The first join is guaranteed** and makes a real, stable molecule, so joy comes at once.
4. **Only then** the interface appears, life swims in, and three bubbles say one after another: pause, chance, risk.

Steps 1 and 2 go on by themselves after 6 and 8 seconds, or at once with a click or a key.

## Only in the prototype
Test keys — do not ship them to players: **F** speeds time up 10×, **G** builds glycine at once.
