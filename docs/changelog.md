# COOH — Changelog
<!-- Append only. Never overwrite. Newest entry at top. -->

## 2026-12-29 — feat(organism): the energy comes and goes, fights are a decision

- Life itself and every try to eat take energy; food gives twice as much. Mutations are cheaper and come a little more often (D-108).
- To go at another organism can win or lose 10,000–14,000 energy. The card shows it before (D-109).

## 2026-12-29 — fix(view): the shell of an organism is not cut off

- The shell and the cloud of evolution are drawn whole on long forms too: jellyfish, caterpillar, sprout, bells, spiral, wanderer, aurora.

## 2026-12-28 — feat(world): new colours, chances with cells, hits, fights of others

- Every colour is the colour of the atom that it loves: white, blue, orange, violet. Green is very rare and eats everything (D-104).
- A cell goes in only with luck; groups of cells are food too, but harder (D-105).
- Molecules, amino acids, proteins, organelles and atoms hit each other and fly apart (D-106).
- Other organisms eat cells, and two of them sometimes fight; the winner stays (D-107).
- The card of an amino acid always says which mutations it feeds.

## 2026-12-28 — feat(evolution): other creatures pull the next mutation

- An eaten cell and a won meeting pull the next mutation to the way of their colour; another colour pulls more (D-103).
- The cards of cells and organisms say where they pull.

## 2026-12-28 — feat(hud): a lower card of the organism

- The next mutation is seen when the mouse is on one of the four signs, not on the card itself (D-102).

## 2026-12-28 — feat(organism): it throws out unloved atoms, a clear next mutation

- An organism throws the atom that it does not use out of a molecule, and may eat a single one (D-101).
- The card of the organism shows the next mutation in one place: how likely it is, and a coloured line for which one.

## 2026-12-28 — feat(food): loved and unloved atoms

- Every colour has an atom that it does not use: organelles and cells throw it out, an organism may eat it, but ten in a row take some energy (D-99).
- The more loved atoms in a molecule, the more it gives.
- The food turns the next mutation slowly (D-100).

## 2026-12-27 — feat(organism): try your strength with travellers

- An organism can steer at any organism of another colour that swims by, and a meeting begins (D-98).

## 2026-12-27 — feat(water): nobody swims through others

- Other cells and organisms take in what touches them or push it away; big ones bounce off each other and off the player (D-96).
- The energy code keeps the store full for 5 minutes, with the time on the screen (D-97).

## 2026-12-27 — feat(secret): a third code, and more room in the build

- The third secret code: chances × 3 for 5 minutes, with the time on the screen (D-95).
- The limit of the build is 400 KB, before 350.

## 2026-12-27 — feat(cell): an organism can hold a cell for a moment

- Rarely an organism from far away takes the player's cell in for a few seconds and keeps a part of the energy (D-94).
- Every price says "costs", so it does not look like a gain.

## 2026-12-27 — feat(balance): no fixed numbers

- Every thing in the water has its own price and energy; a molecule with fewer atoms has less (D-93).
- What comes back, what others take and what a mutation spends is decided by luck.

## 2026-12-27 — fix(water): travellers push the player too

- Organisms and bigger groups of cells from far away gave way to the player. Now the player bounces off (D-91). Found by the owner.

## 2026-12-27 — feat(organelle): food circles first

- A molecule or a loved atom circles around the organelle until luck decides: it goes in, falls apart or flies away (D-92).

## 2026-12-27 — feat(water): older and stronger things push the player

- They keep their course; the player bounces off and has to swim around (D-91). Another cell can still hold the player inside.

## 2026-12-27 — feat(organelle): a loved atom is mostly eaten

- The chance is 80%, not 100% (D-90). The card of the atom shows it.

## 2026-12-27 — feat(organelle): it eats what it loves

- An organelle takes in the atom of its colour and makes energy. Sometimes it takes a molecule or an amino acid apart, very rarely it takes in a whole protein (D-89).
- A cell lets in the atoms that its organelles love more often.
- An organelle has the colour of its kind.

## 2026-12-27 — fix(organelle): organelles are seen before the cell

- From 2026-12-26 the organelles of a player without a cell were hidden: only an organism may hide them.
- The browser check now looks at a player with one organelle.

## 2026-12-27 — feat(secret): a second code fills the energy

- Only the print of the code is in the project (D-88).

## 2026-12-27 — feat(hud): Feedback and Support at the bottom right

- Two buttons on the screen of the game in place of the settings (D-87).
- Fixed: the picture of the creature stood to the right of the middle of its button.

## 2026-12-27 — feat(support): a way to thank the author

- *Support* in the settings: the address of the wallet, a QR code, a button to copy (D-86).

## 2026-12-27 — feat(feedback): one field for feedback, a counter of visits, an icon

- *Feedback* in the settings and one calm offer after 10 minutes of play.
- Visits are counted without cookies (D-85). The Privacy Policy tells about both.
- The tab of the browser shows a glowing atom.

## 2026-12-27 — feat(account): Privacy Policy, deleting the account

- A page in simple words, linked where the player signs in.
- The player can delete the account in the game; the creatures stay in the browser (D-84).

## 2026-12-27 — feat(account): sign-in with Google, creatures on the server

- A small card in the settings: sign in and sign out. Without an account nothing changes.
- All creatures and journals come to every computer; only one computer plays at a time (D-82, D-83).
- `firestore.rules`: only the player reads and writes their own place.

## 2026-12-26 — feat(organism): Recovery makes the next mutation come sooner

- It worked only while the store was low, which is rare. Now it is always useful (D-79).
- Behind the secret door: glycine in a pair with each of the 18 amino acids (D-80).

## 2026-12-26 — feat(help): evolution and guests in the help, the check of v0.2

- A new page of the help: mutations, food, guests.
- The button "Name · journal" is gone from the card. A new organism offers once to be named; the name is changed on its page (D-78).
- Fixed: damaged data could give endless mutations; "Progress is not saved here" was lost in the dark of the first minute; two soft bodies are no longer painted in one frame.

## 2026-12-26 — feat(organism): the food turns the next mutation

- Each atom pulls the next mutation its own way: H to Speed, O to Recovery, C to Store, N to Protection. It is a chance, not a promise.
- Recovery is new, with two new drawings. The card has four signs; the colour of the atom fills them.

## 2026-12-26 — feat(organism): one energy, mutations by chance

- Energy is not kept apart any more. With enough of it an organism can mutate at any moment, also while the game is closed.
- Luck chooses the way. Three small signs in the card show what the mutations gave; an explanation and the chance in an hour are seen under the mouse. A hunt and a visit to a guest cost a little energy.

## 2026-12-26 — feat(organism): meetings with other organisms

- About three guests in an hour. Energy and luck decide who is stronger.
- A stronger guest takes energy and then half of the light for a few minutes. One of the same colour comes in peace and can be pushed away.

## 2026-12-26 — feat(organism): evolution

- Energy that has no place in the store feeds the next change of an organism.
- Three ways, eight drawings on all 32 forms; the player may choose the way in the card.
- Organisms that swim by have their own changes too.

## 2026-12-26 — feat(rules): eighteen amino acids, one size for everything big

- 14 new real amino acids in four families, each with its own shade and molecule.
- Long chains, groups of organelles and cells are as big as an organism, so they are easy to steer.

## 2026-12-26 — feat(world): the big world

- Travellers swim by: amino acids, proteins, organelles, one to four cells and whole organisms, also far ahead of the player.
- What leaves the screen never comes back; another one comes. What is missing at the player's level comes from far away.
- After a reload organelles and cells come in minutes, not after 7–25.

## 2026-12-26 — fix(sound): the sea is 30% quieter behind the music; no map in the plan

- D-67 no map, D-68 evolution never ends and never harms, D-69 quieter waves in *Sea*.
- The plan of v0.2 is new: the life of an organism, without a server.

## 2026-12-26 — feat(sound): the quiet garden and the sea are new; smaller organisms

- *Quiet garden* is a light piano with much silence. *Sea* is a rocking guitar, a marimba and surf. *Space* is as before.
- Organisms are about a third smaller, and so are the cells that they catch.

## 2026-12-26 — fix: what the release check found

- The game in two windows does not write over itself: one window waits.
- Without graphics acceleration the page says so, in place of a black screen.
- Nothing shines through the open screens but the water.

## 2026-12-26 — feat(organism): sixteen very rare organisms

- Water bear, wheel, trumpet, bells, spiral thread, diatom, crystal, wanderer, aurora, lantern, lotus, galaxy, knot, shell, veil, coral.
- They come by luck or by a way of growing. *Your creatures* shows their dark shapes and a clue for each.

## 2026-12-26 — feat(door): a chosen creature begins with 20% of its energy

## 2026-12-26 — fix(door): the chosen creature lives in the present game

- The present creature turns into it. No new game appears in the list.

## 2026-12-26 — feat(door): the water has the level of the chosen creature

- Molecules, amino acids, proteins, organelles and another cell swim in during the first half a minute.

## 2026-12-26 — feat(door): a secret code opens the choice of any creature

- The player chooses a stage and a form. The present creature falls asleep and waits.

## 2026-12-26 — feat(offline): the game opens without the internet

- After the first visit the browser keeps the game. With the internet everybody still gets the newest version at once.

## 2026-12-26 — feat(balance): a month to the first organism, sparks of different size

- An hour a day now leads to the first organism in about a month. Before it was about 19 days.
- A golden spark gives 15–55 energy and rarely 190–380. The average is still 40.
- Fixed: a creature that nobody ever steered did not grow while the game was closed.

## 2026-12-26 — feat(hud): the help shows moving pictures

- Three small moving pictures for each stage in place of a list of rules. The help opens at the stage of the player.
- "Start again" moved from the help to the journal of the present creature. An organism does not have it.

## 2026-12-26 — feat(hud): one button, one screen with all creatures, the story of the time away

- The seven buttons in the water became one: a picture of the player's own creature. Pause is the space bar.
- All creatures drift on one screen, which scrolls. It also has the new game, the settings and a journal of each creature. The diary is gone.
- A notice shows who falls asleep before another creature or a new game begins.
- After a long absence the player sees every part join, one after another.

## 2026-12-26 — feat(sleep): anabiosis and the page with all creatures

- A creature can be put aside: it falls asleep in a shell, and the player begins a new one or wakes up another one.
- A new card "Your creatures" (button and key Z) shows the one in the water and all sleeping ones.
- Finished organisms from before are there too.

## 2026-12-26 — feat(music): three tracks and keys

- Two new tracks next to the first one: the sea and a quiet eastern garden. The music has its own button and can be off while the sounds stay on.
- Keys: space, M, S, D, H. The help card shows them.

## 2026-12-26 — feat(organism): the organism eats

- Everything an organism eats becomes energy. The atom and the amino acid of its colour give twice as much.
- Other cells swim away from it. A caught cell of its colour gives energy, another one takes some.
- Divided cells and organisms are 15% smaller.

## 2026-12-26 — feat(organism): four cells become an organism

- Four cells come together and become one body: one of sixteen soft forms made of cells. The way the four cells stood decides the group.
- Divided cells press against each other like bricks, stand like an embryo in a shell, or make a thread.
- The colour of a cell and of an organism comes from its organelles.
- The organism has a name that the player can change. It stays on the screen and collects energy.
- "New creature" puts the organism with its diary into the collection in the browser and begins again from one atom.

## 2026-12-26 — feat(cell): the cell divides

- With enough material every cell becomes two: 1 → 2 → 4. The cells live and swim as one creature.
- With two or three cells another cell can join, or rarely keep one of them.
- Other cells now also come from far away: before this they almost never had time to form.

## 2026-12-26 — feat(cell): three organelles become a cell

- A membrane grows around three organelles, in one of ten looks. Things hold on to the membrane, then dive in or swim away; the cell knows its own amino acids better. It makes a copy of itself from them. Strength opens.
- Another cell can grow in the space. It is slow, takes the player in for a few seconds and keeps a little energy.

## 2026-12-26 — feat(space): the space grows up with the player

- Atoms join into molecules, molecules grow atom by atom or take what they need from each other, and only so amino acids appear. Then come proteins and organelles.
- Three ways to a cell: amino acids, proteins, and rarely a whole organelle. A scale shows them.

## 2026-12-26 — feat(away): the creature lives on while the game is closed

- After the first 8 hours the creature slowly grows without the player: a day is worth about an hour of play, a week about one organelle.
- A message tells what happened. The birth of an organelle waits for the player.

## 2026-12-25 — feat(calm): the creature grows by itself

- When the player does nothing, atoms and amino acids slowly come closer and sometimes stay. It is 2–3 times slower than play.
- Atoms no longer swim away from a resting player.

## 2026-12-25 — feat(organelle): a full chain becomes an organelle

- Ten amino acids fold into one of four organelles, in one of ten looks. Each kind helps in its own way.
- The player starts a new chain; the organelles swim beside it. Three are ready for a cell.

## 2026-12-25 — feat(sound): quiet ambient music

- Endless slow music plays under the sound of water. It is made by the game itself, without sound files.

## 2026-12-25 — feat(diary): discoveries and news to read again

- A fifth round button opens the diary: a page for every discovered molecule and the last 30 news. A gold dot means something new.

## 2026-12-25 — perf(view): first performance audit

- 0.5 ms of code in a frame, 120 FPS on the owner's Mac, no memory leak in 30 minutes of normal play.
- All names in the water share one text style.

## 2026-12-25 — feat(intro): the first minute of a new player

- A new player begins alone in the dark, sees the long way ahead and makes the first join. Then life and the interface appear.

## 2026-12-25 — feat(sound): soft tones and quiet water

- Joining, sparks, meetings and failures have soft sounds. A button turns the sound off, and the game remembers it.

## 2026-12-25 — feat(water): meeting molecules

- Real molecules swim in the water. They hold the player for a while, give energy and defence, and sometimes an atom.
- Fixed: amino acids knocked out atoms so often that the way to the first amino acid was almost closed.

## 2026-12-25 — feat(chain): amino acids and the chain

- Amino acids are born in the water. They push the player away until the player is one too.
- An amino acid joins others into a chain of ten: a protein.

## 2026-12-25 — feat(save): saving, help and "Start again"

- The game saves by itself in the browser. Energy grows while the player is away.
- A help card with the rules and "Start again"; a card of the atom under the cursor.

## 2026-12-25 — feat(atoms): joining atoms and real molecules

- The player pays energy for a try; a failed try returns half. A drifting player sometimes gets an atom for a while.
- 105 real molecules and fragments. An atom can take the place of another one; there are no dead ends.
- Molecules show their real shape. News: bubbles for discoveries, big words for a new stage.

## 2026-12-25 — feat(energy): energy, sparks and the glass interface

- Passive income, big sparks (+40), the energy store.
- A glass drop with energy, six stages, the nearest amino acid, pause and full screen.

## 2026-12-25 — feat(water): atoms that live in the water

- Up to six atoms swim in and out, hide from the player, hold each other in pairs and part.

## 2026-12-25 — feat(water): living water and the player's atom

- Water with currents, pale molecules and the energy stream; the player's atom (O, C or H at random).
- Hold the mouse to lead, let go to drift. The movement equals the prototype on every screen; a test guards it.

## 2026-12-25 — feat(app): project skeleton

- The first code: an empty water scene, the main loop, a frame meter (`?meter`), checks on every pull request, publishing to GitHub Pages.
- Decided: English, computers only, GitHub Pages, Vite (D-32 to D-35).

## 2026-12-25 — docs(design): more forms and more amino acids

- Organelles and cells get a random look of ten (D-30). A full-screen button (D-31).
- Concept v1 approved and merged. The concept page now has a catalogue: 10 organelles, 10 cells, 10 families of organisms.
- Three goal amino acids and a random start: the matrix grew from 43 to 105 entries (D-27, D-28).
- The first cell: about 20.3 hours for a typical player.

## 2026-12-25 — docs(design): new v0.1 and concept v1

- v0.1 now goes to the organism: random creatures and a collection, no fights, a hidden planet (D-20 to D-24).
- New: `10_MOLECULES.md` (43 entries, no dead ends, checked by a program) and `11_ORGANISMS.md`.
- Fight formula and planet size proposed.
- `docs/research/concepts-v1/index.html`: a living concept of the forms, the interface and the notifications.

## 2026-12-25 — docs(design): balance the first cell to 20 hours, set the v0.1 scope

- Numbers from the first amino acid to the first cell, checked with a simulation (D-18).
- v0.1: sign-up and donate button, no map (D-17). Q-08 closed; Q-02 and Q-03 made smaller.
- Motion must feel the same on every screen (D-19).
- `main` exists and is the default branch.

## 2026-12-25 — chore(repo): set up project structure and team docs

- `discovering/`: the GDD split into nine documents by topic, together with the owner's later decisions. The prototype's numbers were read from its code.
- `docs/`: instructions for the Planner, Game Designer, Developer and QA (the logic follows the owner's farnel and my-portfolio projects), roadmap with v0.1 split into tasks, decisions, handoff, session state.
- `prototype/v0-concept/index.html`: the approved concept, an exact copy of the artifact.
- `CLAUDE.md`, `README.md`, `.gitignore`.
- No game code.
