# 03 — Mechanics

The core of every stage before the cell: **the player saves energy and spends it on risky tries to join new particles.**

Prices, chances and income are in `06_ENERGY_MATH.md`. Values marked *(prototype)* are the starting values for the new game.

## Control
Like Osmos.
- **Hold the mouse** — the entity swims after the cursor, with inertia.
- **Let go** — it drifts by itself.
- **Space** — pause.
- The edges of the screen hold **only the player**.

Feel values *(prototype, at 60 FPS)*:

| What | Value |
|---|---|
| Pull towards the cursor | 3 × distance, at most 260 px/s² |
| Drag while steering | speed × 0.96 every frame |
| Top steering speed (follows from the two above) | about 104 px/s |
| Free drift | speed is kept roughly between 22 and 60 px/s |

> The prototype applies drag **per frame**, so it feels different on a 120 Hz screen. The new game must feel like the prototype at 60 FPS on **every** screen (`docs/decisions.md` → D-19).

## The living water
An open aquarium. Things live in the water; they are not made for the player.

- Atoms, molecules and amino acids **swim off the screen and come back. They never bounce off the edges.**
- Few at a time: up to 6 atoms and 3 amino acids *(prototype)*, 6 molecules, 2 proteins, 2 organelles. Most of the big ones are outside the screen at any moment.
- How often each atom appears *(prototype weights)*: H 40, O 30, C 18, N 12.
- Atoms swim away from a player who hunts them. A player who only drifts scares just the atoms that have no place.
- Atoms join each other in pairs, spin together for 4–12 s and break apart *(prototype)*.
- What leaves the screen swims on for good, and another one of its kind comes later. After an organelle its place is sometimes left free (1 time in 10), so one can form here.

> Different from the prototype: there, atoms and molecules that leave the screen are deleted, and an amino acid is born from a pair of atoms at once.

## The space grows up
The space around the player lives by **the same rules and at about the same pace as the player** (D-41). What forms here is not born ready-made; what comes from far away has already grown somewhere (*The big world*).

1. **Atoms → molecule.** Half of the pairs of atoms do not part: they are the first two atoms of a molecule.
2. **Molecule + atom.** Every 6–14 minutes a molecule takes one more atom. Only real molecules: the same table as for the player.
3. **Molecule + molecule.** When two of them are near, one takes only the atoms it needs for the nearest amino acid and has a place for. The rest fly to all sides.
4. **Molecule → amino acid.** Only when the right atoms are together, one by one. Valine is too big for the table, so it grows from alanine.
5. **Amino acids → protein → organelle → cell.** Every 15–40 minutes a chain takes one more amino acid. With the tenth it folds into an organelle. The third organelle makes a cell: *Other cells*.
6. A touch holds in half of the cases. Outside the screen everything goes on in the same way, unseen.

**The level of the space.** The space is never more than one level ahead of the player, and when it is behind it grows twice as fast. Levels: atoms, molecules, amino acids, proteins (the player has 5 amino acids), organelles, cells. Travellers from far away do not count.

**Simple things never vanish.** Atoms only become a little fewer, and two amino acids always stay for the player. The goal is a space with as many different things as possible.

## Evolution
An organism mutates little by little, without an end (D-68, D-74, D-76). It happens by itself: the game goes on without the player.

1. **There is one energy.** Nothing is kept apart for mutations.
2. **As soon as there is enough energy, there is a chance of a mutation.** The more energy, the bigger the chance; with a full store it is the biggest.
3. **A mutation spends energy from the store.** Then the store fills again.
4. Each mutation is good: 3–7%, by luck. After each one the next comes more rarely.
5. It also happens while the game is closed. The player sees such mutations one by one after coming back.
6. Luck chooses one of four ways. The player presses nothing, but **the food turns the luck** (D-77).

**The energy comes and goes all the time** (D-108). Three things take it besides mutations:
- **Life itself:** a little every second, and more with a fuller store. Without the player the store stays about half full; food lifts it. It is never empty for long.
- **Every try** to eat or to hunt. The price is the same for everybody, so Speed makes it easier to pay.
- **A fight** by the player's own will: a lot (*Meetings with other organisms*).

The energy that is left is the strength against others. The card of the organism stays small: four signs show what the mutations gave. Nothing more is on the card (D-102). Under the mouse each sign opens the same small card: what this way gives, how likely the next mutation is in an hour, and four lines that show which one it may be. The more of an atom the organism ate, the longer is its line.

**The food turns the luck.** Each atom pulls the next mutation its own way. Atoms, molecules, amino acids and everything made of them count by the atoms inside; rare atoms count for more. **It grows slowly** (D-100): the first bites are almost not seen, a long time of the same food brings it near 70%. It is only a chance, never a promise: every way always keeps at least 10%. After a mutation the count begins again. The food itself does not make mutations more frequent; only Recovery does.

**Other creatures pull too** (D-103). Each colour has the way of the atom that it loves: blue Recovery, orange Store, violet Protection, white Speed; a green creature pulls nowhere. A cell of another colour takes energy, but pulls three times more than one of the organism's own colour; a won meeting with an organism pulls the most. So the player can give some energy to turn the luck. A lost meeting pulls nowhere. In a creature of several colours the main one counts. The card of a cell or an organism says where it pulls, before the player goes to it.

| Atom | Way |
|---|---|
| H | Speed |
| O | Recovery |
| C | Store |
| N | Protection |

| Way | What it gives | Drawings (luck chooses one, later it grows) |
|---|---|---|
| Speed | more energy from everything | feelers, cilia, long tendrils |
| Recovery | it rests faster after a mutation, so the next one comes sooner (D-79) | bubbles of breath, threads of light |
| Store | a bigger store, and more energy stays in it: more strength against guests, and more is left after a mutation | a golden necklace, an inner light, golden bubbles |
| Protection | loses less in fights, to cells of another colour and in anabiosis | a clear shell that becomes thicker, a cloud of grains (a ball always has the cloud) |

The drawings follow the real edge of the form. On a form with legs or threads they grow from its back. After eight changes of one way its drawing does not get bigger; the numbers still grow. Organisms that swim by have their own changes.

Numbers: `06_ENERGY_MATH.md` → *Evolution*.

## Meetings with other organisms
Only an organism meets them (D-48, D-75). The game leads the guests; real players come later (D-63). Energy decides, always with luck. Losing is never death.

1. **A guest comes** about three times in an hour, at random moments: sometimes two soon one after another, sometimes nobody for an hour. Very rare forms never come. While the game is closed, nobody comes.
2. **Its glow shows its energy:** a bright one is strong, a pale one is weak. An organism without a glow is a traveller: it never begins a meeting itself (*Travellers*, below).
3. **It is slower than a player who steers.** Swim away, and it swims on after a while. Swim to it, or stay, and the two almost touch, and thin whiskers of light hold them together for some seconds. They grow out and melt softly: nothing flashes. Then energy and luck decide.

| Who | What happens |
|---|---|
| The player is stronger | The guest leaves some energy and swims away. The win pulls the next mutation to the way of its colour, also at a second try (D-103) |
| The guest is stronger | It always takes a part of the energy at once. Then it stays for 2–4 minutes and takes half of the light from the source |
| The guest has the player's colour | It comes in peace, does not hold on and takes no energy. It swims near and takes half of the light. The player pushes it off the screen by steering at it; this always works |

- While a guest takes the light, a stream of light goes to it, and the number *per second* shows the half. Food stays with the player.
- **To go at another organism is a decision** (D-109). Who points right at it and touches it begins a fight: a win gives a lot of energy, a loss takes a lot. The card shows both before. With too little energy a fight is not possible, and the two only bounce. *Protection* makes the loss smaller.
- **Who only defends itself risks little:** a guest that comes by itself, while the player steers somewhere else or not at all, gives and takes only a little.
- The player can try again to send a stronger guest away. This is a fight too.
- **Travellers** (D-98): an organism of another colour that only swims by can be met too, but only when the player points right at it. This is always a fight. Its card shows how strong it is. One of the player's colour only bounces off, and so does one that the player touches without steering at it. Everything about guests that come by themselves stays the same.
- **Two others meet** (D-107): to an organism two travellers of different colours sometimes come together. They hold each other with the same whiskers of light, turn around for some seconds, and energy and luck decide. One flies away, the other one stays for about a minute, and the player can go to it. Each does it once. Nobody can part them, and the player loses nothing by looking.
- The organism never dies and never loses its changes or the energy for the next one.

Numbers: `06_ENERGY_MATH.md` → *Meetings*.

## The big world
The water on the screen is a small window into an endless world (D-70). Most of what is seen is atoms and molecules; the rest comes from time to time.

- **Almost nobody is met twice.** What leaves the screen swims on for good, and another one comes in its place: another molecule, amino acid, protein, organelle or cell.
- **The space always has what the player's level needs.** If something is missing, it comes from far away and does not have to grow here first.
- **Travellers show what is ahead.** Every few minutes somebody big swims by: an amino acid, a protein, an organelle, one to four cells or a whole organism. Mostly it is one level ahead of the player, sometimes much more. Even an atom can see an organism.
- A traveller gives nothing and takes nothing, but an organism can hold a cell for a moment (*Other cells*). One that is older than the player pushes the player away; the others bounce off the player. There is one at a time, or rarely two organisms that fight (*Meetings with other organisms*).
- **Very rare organisms never come as travellers:** their look stays a secret.
- After a break everything swims in within a few minutes.

Numbers: `06_ENERGY_MATH.md` → *The big world*.

## Ways to collect a cell
A cell needs three organelles. The scale in the interface shows how much is collected and the three ways:

| Way | What it gives | How often |
|---|---|---|
| Amino acid | +1 to the chain | the usual way |
| Protein | all its amino acids at once, for the price of one; the longer it is, the smaller the chance | sometimes |
| Organelle | a whole organelle | rare. Two of the same kind never fit; another kind fits rarely. The player needs an organelle of their own first |

What does not hold swims on. Numbers: `06_ENERGY_MATH.md` → *The space grows up*.

## Real molecules only
The player builds **only real compounds** — H₂O, CO₂, NH₃, CH₄, glycine and so on — not random sets of atoms. The list and the exact rules are in `10_MOLECULES.md`.

> Different from the prototype: there, any atom from the glycine recipe sticks, and molecules in the water are random sets.

## Joining an atom — a risk you control
1. The player steers into an atom. This is a **try**.
2. The two shake together for a moment (1.4–3.2 s, *prototype*).
3. Success: the atom stays. Failure: it flies away and part of the energy comes back.

An atom that is not needed bounces off and says why.

### Temporary bonds
When the player drifts (does not steer) and touches a needed atom, the atom may latch on (45%, *prototype*). It spins with the player for 2–6 s and flies away. It stays only on the calm way.

The feeling: first "nice!", then "not so easy", and when a bond really holds — true joy (a flash and a chord).

## The calm way
The creature also grows when the player does nothing, only slower. Active play makes it faster.

- It begins when the player has 1.4 of the price (or a full store) and has not steered for 20 seconds. So nobody takes the energy a player saves for a try.
- Atoms that are needed, or amino acids, proteins and organelles for the chain, slowly come closer by themselves.
- What touches the player starts the same try with the same price, but with a quarter of the normal chance. If it fails, 30–70% of the energy comes back.
- Then the player rests for 1–2 minutes.
- An atom takes a free place. It pushes another atom out only when the molecule has no free place, so the calm way never ends.

It works while the game is open on the screen. How much slower it is: `06_ENERGY_MATH.md` → *The calm way*.

## Protection from dead ends
With real molecules, a player could build one that cannot become an amino acid. The rule that prevents it:
- A foreign atom can **knock out** one of the player's atoms, or **take its place** (carbon knocks out hydrogen).
- So **the player can always reach the amino acid.**

The exact rule, checked by a program for every molecule: `10_MOLECULES.md`. It is not in the prototype.

## Nothing is the same twice
No thing in the water costs or gives a fixed number (D-93).

- **Every thing has its own luck**, from 0.6 to 1.4 of the usual price and energy. It gets it when it appears and keeps it, so the card tells the truth. On average it is 1.
- **Size counts.** A molecule with fewer atoms has less energy, costs a cell less and gives an organism less. The same for a shorter protein.
- **Luck at the moment:** what comes back after a failed try, what a guest or another cell takes or leaves, what a mutation spends.
- Steady flows stay simple: the income per second, and the time while the game is closed.

## Nobody swims through others
Other cells and organisms live by the same rule as the player (D-96): what touches them **goes in or bounces off**.

- **Small things** (atoms, molecules, amino acids, proteins, organelles in the water) go in with the same chances as into the player's cell: `06_ENERGY_MATH.md`. They dive to the middle and melt; another one is on its way, as after a thing that left the screen. All others bounce off slowly.
- **Small things among themselves** bounce too (D-106): molecules, amino acids, proteins, organelles and single atoms hit each other and fly apart, the lighter one faster. A protein has the edges of its balls. What can join does it at the touch, as before: a protein takes only amino acids, never atoms or molecules.
- **Big ones among themselves** bounce. An organism can take in a cell, or some cells together, with the same chance as the player's (D-107).
- **The player and other cells**, of any colour: if nobody takes in anybody, both bounce. This is also true for two to four cells.
- What the player holds or tries to join is never taken away.

## Older and stronger things
What is older or stronger than the player does not give way (D-91). It keeps its course, and **the player bounces off to the side**. The straight way to an atom may be closed: swim around.

| The player | Bounces off |
|---|---|
| an atom, a molecule | a molecule with more power, amino acids, proteins, organelles, other cells |
| an amino acid, a chain | a longer protein, organelles, other cells |
| organelles, one cell | other cells, an organism |
| two cells or more | a bigger group of cells, an organism |
| an organism | a guest that won the meeting |

This is also true for travellers from far away (*The big world*).

A bounce takes nothing. What a touch could do before stays: a molecule hooks, an amino acid may knock out an atom, a chain tries to join first, another cell may hold the player inside. A bounce comes only when nothing of this happens. Things that are equal or weaker give way to the player.

## Meeting a molecule
To absorb a molecule is very hard: its atoms must match by their bonds.

- **Absorb** *(prototype)*: only when the player has more energy, and then a 10% chance. The player takes the atoms they need and part of its energy; the rest scatter.
- **Usually** the two hook together for 3–7 s *(prototype)*, share energy and part. The player gets **+1 defence**.
- **A molecule never just disappears.** It swims on, gives the player one atom (30%), or falls apart into atoms (20%) *(prototype)*.
- Molecules in the water are real too; they grew there: *The space grows up*. A molecule gives an atom only if the rest is still in the table.
- The first meeting can happen after 3 minutes of play; then the player holds on to a molecule at most once in 5–11 minutes. Between that they bounce off softly: `06_ENERGY_MATH.md`.
- The player who is an amino acid already does not hook to molecules; they bounce off softly.

## Meeting an amino acid
- **The player is not an amino acid yet:** the player bounces off. If the player **steered** into it, it may also knock out one atom (10%). A drifting player only gets the push. *(Prototype: 25%, always. It closed the way to the amino acid: D-36.)*
- **The player is an amino acid:** they can join by a peptide bond. It is a try with a chance, like joining an atom (2–3.5 s, *prototype*).

Amino acids in the prototype: glycine, alanine, serine, valine. Now there are 18: `02_STAGES.md` → *Amino acids*.

## What an organelle eats
An organelle makes energy from the atoms it loves (D-89). The colour says which one: the table in *The food of an organism*. With two organelles each one takes its own. A green one takes what is left: all atoms, but each gives it less.

**Everything circles first** (D-92): what the organelle touches and may eat circles around it for 1.4–3.2 s, like an atom around a molecule. Then luck decides: it goes in (or falls apart), or it flies away. One thing at a time.

| It touches | What happens |
|---|---|
| a loved atom | mostly it goes in, but not always: then it flies away and may come again (D-90); without the player such atoms slowly come closer |
| another atom | it swims by |
| a molecule with a loved atom | sometimes it is taken apart: the loved atoms go in, the usual ones too for a little energy, the unloved ones scatter |
| an amino acid | the chain comes first. Only when it cannot join now (too little energy), it is sometimes taken apart in the same way, and another one is on its way |
| a protein | the same, but it goes in whole and very rarely |

It gives only energy, never material: the way to the cell stays the same. Rare atoms give more, so all four colours get about the same. While the game is closed an organelle does not eat. Numbers: `06_ENERGY_MATH.md` → *An organelle eats*.

## The cell
Three organelles pull together by themselves, and a membrane grows around them (7 seconds). The look is one of ten, random. Amino acids of an unfinished chain are not lost: they become the first material.

**A cell tries everything around it to make a copy of itself:** atoms, molecules, amino acids, proteins and organelles. Like a living membrane, it lets in only a part.
1. Everything that touches the membrane holds on to it for 1–2 seconds. Up to five things can hold on at once.
2. Then it dives to the middle and melts, or it swims away.
3. **The bigger it is, the smaller the chance, and the bigger the gain.** From an atom (20%) to a whole organelle (3%).
4. A try is cheap and is not paid back: a full store is enough for hundreds of atoms.
5. **The cell knows its own.** An atom that one of its organelles loves has a chance ½ bigger (D-89); a molecule gets this for the part that is loved. An amino acid that its organelles are mostly made of has a chance ½ bigger. A protein or an organelle gets this for the part that the cell knows.
6. **It throws out what it does not use** (D-99): *Loved and unloved atoms*. A molecule falls apart at the membrane, and only the atoms that go in are material.
7. The material is counted in amino acids; ten atoms are one amino acid. A copy needs as much as three organelles: 30.

Without the player the chances are the same, but there is a rest of 200–400 seconds after each try. While the game is closed the cell takes in at most 10 amino acids for each absence.

## Division
When there is enough material, **every cell becomes two**, by itself: 1 → 2 → 4. It takes 8 seconds: a wall grows through the middle, and the two halves grow. The cells share their walls and swim as one creature. How they stand: `11_ORGANISMS.md` → *Divided cells*.

- Each cell collects for its own copy: 30 amino acids for one cell, 60 for two. With three cells one more copy is enough, so 30.
- A copy has the same look and the same organelles as its mother.
- Each cell gives 1 energy per second. The special effects of organelles come only from the first cell.
- Strength and the amino acids that the creature knows count the organelles of all its cells.
- Four cells need no more material. Next: the organism.

## Other cells
When the space has three organelles, they become a cell too. When the player has a cell, others also come from far away. There is at most one at a time, and it comes and goes, about once an hour.

- It is big and slow. When it notices the player it turns slowly; a player who steers is always faster.
- A touch ends inside in half of the cases. It holds the player for 3.5–6 seconds, then lets go.
- It keeps a part of the energy. **Defence makes this part smaller.** One time in four it also keeps the last amino acid of the chain, or a little material.
- **It never takes a finished organelle from a single cell, and it never ends the game.**
- **With two or three cells** two more things can happen, both rarely:
  - after a touch it **joins** the player's cells. It keeps its look and brings its own organelles;
  - after it held the player, it **keeps one cell**, the youngest. Then it takes no energy, and the material stays. Defence makes this chance smaller.
- One cell alone is never eaten. Four cells hold together: nobody joins them or takes one.

**An organism from far away** can also take in a cell, or a creature of two to four cells (D-94). It is rare: 15% of first touches, at most once in a visit. It holds the player for 3.5–6 seconds, keeps a part of the energy, as another cell does, and lets go. It never keeps a cell, material or amino acids. Mostly the player just bounces off.

## The food of an organism
An organism needs no material any more. **It makes energy from everything it eats** (D-50): atoms, molecules, amino acids, proteins, organelles. Things hold on to its edge, then dive in or swim away, like with a cell. The bigger the food, the smaller the chance, the bigger the gain and the price of a try (D-108). Loved food pays back more than it costs, on average; the rest mostly does not.

**It loves the food of its own colour**, which gives twice as much; a part of its colour gives a part of that. A single unloved atom gives a half of a usual one. So a molecule is worth its size and what is in it.

| Colour | Loves | Why |
|---|---|---|
| blue, mitochondrion | oxygen, glycine | it breathes oxygen |
| orange, fat droplet | carbon, valine | fat is long chains of carbon |
| violet, ribosome | nitrogen, serine | it builds proteins, and they have nitrogen |
| white, vacuole | hydrogen, alanine | it keeps water |
| green, chloroplast | everything, nothing more than the rest | it can live anywhere |

**A colour is the colour of the atom that it loves** (D-104).

### The rare green one
It comes only by luck (`02_STAGES.md` → *Organelles*). One green organelle of three makes a cell green; an organism is green when at least a third of its organelles are.
- **It eats every atom and every cell**, throws nothing out and never feels unwell. Cells of any colour give it energy.
- **Its price:** nothing gives it twice as much, it takes in cells more rarely and gets only a quarter from them, because all colours are good for it. Together it gets about the same as the others.
- Creatures from before this rule: the green ones stay green, the orange ones became white. In a creature of another colour its old green organelles became fat droplets.

### Loved and unloved atoms
Every colour also has one atom that it does not use (D-99). The biology is simple, but real.

| Colour | Does not use | Why |
|---|---|---|
| blue, mitochondrion | carbon | it breathes it out as CO₂ |
| orange, fat droplet | oxygen | fat has almost none |
| violet, ribosome | hydrogen | building a protein gives water away |
| white, vacuole | nitrogen | it keeps water, and water has none |

- **Everybody throws it out of a molecule** (organisms since D-101): the molecule falls apart, the rest goes in, and this atom flies to all sides. Other cells and organisms in the water do the same. A molecule that has nothing else bounces off.
- **From a single one an organelle and a cell bounce off.** In them the main colour decides; but if another organelle of the creature loves this atom, it goes in.
- **An organism may eat a single one:** it is the player's choice, and the way to one of the mutations. For blue it is Store, for orange Recovery, for violet Speed, for white Protection.
- **But not too much at once.** After ten single unloved atoms the organism feels unwell: it becomes pale for a moment and loses a little energy. Something loved begins the count again; usual atoms change nothing. The count is seen at each bite (*N 6 of 10*) and on the card.
- Without the player an organism never eats a single unloved atom.
- Amino acids and proteins have all kinds of atoms, so they are always good food, and go in whole.

**Other cells do not want to be eaten.** They are a little smaller than the organism and swim away when they see it.
- The player tries to take one in only by steering at it, or in a real crash. After a soft touch the two slide apart.
- **It is never sure** (D-105): one cell mostly goes in, but the more cells live together, the more rarely. If it fails, they bounce off, the price is lost, and after some seconds the player can try again.
- Two to four cells that swim by together are food too. All that they give, take and pull is so many times bigger, and the hunt costs more.
- A cell of the organism's colour gives some energy. A cell of another colour takes some. How much is luck.
- Half of the cells that come have the organism's colour. Pointing at a cell shows which one it is.

Numbers: `06_ENERGY_MATH.md` → *The organism eats*.

## Pause
The world stops. Pointing at anything shows its price, the chance and what it gives.

## While the game is closed
1. **The first 8 hours:** only energy grows, at half of the normal speed. The life of an organism takes its part, as in play.
2. **After that** the creature slowly lives on: the same tries, prices and chances as in play, but 16 times slower. A day away is worth about one hour of play.
3. **It stops at a full chain.** The birth of an organelle waits until the player can see it. So one absence gives at most one organelle, however long it is.
4. When the player is back, one message says what happened, and the diary keeps it.

The first join of a new player never happens without them. After that the creature lives on, also when nobody ever steered it. A hidden browser tab counts as a closed game.

## The secret door
A secret code opens a page where the player chooses a stage and then the look of the creature (D-59). It is for the owner, for shows and for tests.

- **The code** is some words, typed with Shift held down, then Enter. Nothing happens after a wrong one. The help does not speak about it.
- **It is not in the project**, because the project is public. The game has only a print of it, from which nobody can read the code back. `scripts/secret-code.mjs` makes the print of a new code.
- **The second code** keeps the store of energy full for 5 minutes of play, whatever the player spends (D-88, D-97). The time stands under the energy, as with the third code. It is typed in the same way and kept in the same way. The journal does not write about it.
- **The third code** makes the player's own chances three times bigger for 5 minutes of play, 100% at most (D-95): atoms, amino acids, proteins, organelles and cells that join, and everything that goes in as food. The chances of others do not change. The time that is left stands under the energy; the same code again starts it anew. A pause stops it, and closing the page ends it.
- **The forms:** 3 first atoms, all stable molecules, 3 amino acids, glycine in a pair with each of the 18 kinds, an almost full protein, 40 organelles, 10 cells, 32 organisms (16 usual and 16 very rare). Cells and organisms have random colours; *Show others* gives new ones.
- Only what can grow in a real game is there.
- **The same game goes on** (D-61): the present creature turns into the chosen one. Its energy begins at 20% of its store and grows from there (D-62). The journal, the discovered molecules, the experience and the sleeping creatures stay. The old form does not come back. To keep it, the player begins a new game first.
- **The water has the level of the creature** (D-60). In half a minute everything that would have formed around it swims in: molecules for a molecule; amino acids too for an amino acid; proteins and organelles too for an organelle; another cell too for a cell and an organism.

A person who can change programs can get around any code in a browser. When there are accounts, the server must know which creatures came through the door or got energy from a code.

## Anabiosis
The player can put a creature aside, begin a new one, and come back to the old one at any time (D-52). A creature that waits is in **anabiosis**: life almost stops, like in a spore or a dried water bear.

- It falls asleep: it becomes small, a clear shell closes around it and its light becomes weak.
- It takes in nothing, does not grow and gets no energy. It lives on what it has collected: a cell and an organism spend **1% of their energy a day**.
- When **a half** is left, life stands still and nothing more is spent. **A sleeping creature never dies.**
- Atoms, molecules, amino acids and organelles do not live yet. They simply wait and spend nothing.
- It wakes up exactly as it was, only with a little less energy. Its diary, the space and the cells around it are kept with it.
- One creature is in the water at a time. When another one wakes up, the present one falls asleep. Every new game is kept, also when it is still one atom.
- "Start again" does not put a creature to sleep, it clears it. An organism has no "Start again": it is never deleted, and a new game lets it sleep.

## Entity parameters
The whole game stands on one set of parameters. A stage never brings a new system; it opens one or two new parameters. The player watches only 5–6 numbers.

| Parameter | Opens at | What it does | Where it comes from |
|---|---|---|---|
| Energy | Atom | resource and "health" | sector inflow, O |
| Defence | Molecule | smaller losses in a fight and when absorbed | C, experience of being absorbed |
| Mutability | Molecule | how often mutations and surprises happen | N |
| Regeneration | Organelle | how much energy you make yourself | special organelles |
| Strength | Cell | attack in a fight | how different the three organelles are: 10 for each kind |
| Evasion | Organism | chance to avoid a hit | body shape |

### What atoms do at the first stage
| Atom | Role |
|---|---|
| O | passive energy |
| H | higher chance to hold |
| C | bigger energy store |
| N | mutability |

In the prototype, N has a text but no effect.

## Genome
The creature is saved as a **genome** — data about its build and its parameters. A future fight between two organisms compares two genomes. Storage: `08_TECH.md`.
