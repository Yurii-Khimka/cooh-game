# 11 — Organisms

What a finished creature is, how it gets its look and its parameters, and where it is kept.
Living examples: `docs/research/concepts-v2` (organisms and divided cells), `docs/research/concepts-v1` (organelles and single cells).

## Decided
- Every organism is **random**. Ideally no two players have the same one.
- **It does not look like a person or an animal.** No eyes, no face. An abstract, liquid, beautiful form. Only some very rare organisms look like real small life (D-64), also without eyes.
- Each finished organism goes into the player's **collection** in the database. Over a few months a player makes several.
- **Unique from the first one**, already in v0.1.

## The loop
1. One atom → … → cell. The cell divides until **four cells** make an organism (D-42).
2. The organism is born by itself: the four cells come together for 12 seconds and become one body. It is a big quiet moment with its own melody.
3. The game gives it a name. The player can change it (up to 20 characters).
4. The organism stays on the screen: it swims, eats and collects energy (`03_MECHANICS.md` → *The food of an organism*). Other cells swim away from it.
5. When the player wants, the button "New creature" puts it with its diary into the collection, and the game begins again from one atom.

"Start again" clears only the creature in work, and an organism does not have it. **It never deletes the collection.** The collection is the card "Your creatures": all organisms and other creatures that sleep there (`03_MECHANICS.md` → *Anabiosis*).

## The look
- **One number, the seed, makes the whole organism.** The same seed always gives the same look, so the database keeps only the seed and the version of the generator. A new generator never changes old organisms.
- **It is made of cells**, like real life under a microscope. It is soft, round and kind: no spikes, nothing sharp (D-49).
- Sixteen usual forms in four groups, and sixteen very rare ones (see below). The seed changes the rest: size, number of cells, waves, turning.

| Group | Forms | What it is |
|---|---|---|
| Mosaic | bean, flower, cloud, mushroom, drop, clover | cells side by side under a clear skin |
| Long mosaic | caterpillar, sprout | the same, but long |
| Ball of life | sphere, pear, pumpkin, ringlet | a clear ball of small cells that turns slowly |
| Jelly | jellyfish, dandelion, slipper, starlet | a soft clear body around the cells |

**The way the four cells stood decides the group**, and luck decides the form in it:

| The four cells | The organism |
|---|---|
| another cell joined (and its copy too), however they stand | jelly |
| bricks with the *pearl* look | jelly |
| an embryo in a clear shell | ball of life |
| a thread | long mosaic |
| all other bricks | mosaic |

- **The colour says what it is made of** (D-47). A single organelle has the colour of its kind too (D-89). The most common kind of organelle in all four cells gives it: mitochondrion blue, vacuole white, ribosome violet, fat droplet orange: the colours of the atoms that they love (D-104). If two are equal, the older one decides. The very rare green chloroplast is stronger: a third is enough. The second colour is a deeper one of the same kind. A cell gets its colour in the same way, from its own organelles.
- Always inside: **the four first cells**, bigger than the others and warm gold. A cell that joined keeps its own colour. Never two lights alone: two look like eyes.
- It is made of the same liquid glass as the atoms: light at the top left, bright edge, soft glow.

### Very rare organisms
Sixteen forms that few players will have (D-64). They are a reason to grow one more creature. **They give no advantage and nobody can buy them.**

- **Luck:** every organism has one chance in 25 to become one of them, any of the sixteen.
- **The way:** each form has its own way of growing. Who went it has one chance in 4 for this very form. After several ways, luck chooses one of them. If this chance fails, the usual luck is still there.
- **The player sees only a dark shape and a clue**, in *Your creatures* under all creatures. No numbers, no deadline, no list of tasks. The shape lights up when the player has this organism.
- At the birth the notice says that it is a very rare organism.
- They have the colour of their organelles and the four warm first cells, like all others.
- Saves made before this rule have no path: they start to count from now.

| Form | Clue | The way |
|---|---|---|
| Water bear | Who sleeps deeply lives long | 7 days in anabiosis without a break, as a cell |
| Wheel | The light swims into its hands | caught 3 of 4 golden sparks or more |
| Trumpet | It eats what it loves | 60% of the food had the loved colour |
| Bells | What sways does not break | other cells caught it 15 times |
| Spiral thread | They stood in one row | the same amino acid 7 times one after another in one protein |
| Diatom | A pattern of everything around | the cell ate every kind of food: all four atoms, a molecule, an amino acid, a protein, an organelle |
| Crystal | Ten equal sides | a protein of ten amino acids of one family |
| Wanderer | Always on the way | the player steered 80% of its life as a cell |
| Aurora | One colour remembers all the others | all organelles of one kind, and in each chain at least 6 of 10 amino acids are of one family |
| Lantern | Who has seen much gives light | 20 different stable molecules in one creature |
| Lotus | It opens when there is strength enough | half of its life as a cell with a full store of energy |
| Galaxy | Strangers become its own | another cell joined |
| Knot | The end holds on to the beginning | every protein begins and ends with the same amino acid |
| Shell | Step by step, all of them in one circle | all four kinds of organelles; this needs a cell that joined |
| Veil | Quiet water carries far | as a cell it was almost never steered |
| Coral | Much food, many branches | half of the food was amino acids or bigger |

For the proteins of the spiral thread, the crystal and the knot only the player's own ones count.

The numbers are in `src/rules/balance.ts` → `RARE`. **Checked with bots** (2026-12-26, 22 games to the end): 3 of 18 games with a player went some way by accident, so about 8 of 100 usual organisms are very rare. A creature that is left open and never steered always goes the way of the veil (4 of 4 games), but this takes 90 hours or more of an open game.

### Organelle
A soft glass capsule. Inside are always the ten amino acids of its chain, in their own colours. Ten variants: **ribbon** (approved first), folds, shell, discs, clusters, beads, double thread, sun, net, petals.

### Cell
A big soft body with a membrane and the player's three organelles floating inside. Ten variants: **drop** (approved first), cilia, amoeba, capsule, honeycomb, pearl, rays, lace, diatom, lantern.

### Divided cells
Two, three or four cells **press against each other and share their walls**, like under a microscope. There is no space between them (D-49). Each new cell gets one of three ways to stand, by luck:

- **bricks** — a soft square; half of all cells;
- **embryo** — a round group in a clear shell; a quarter;
- **thread** — cells in a row; a quarter.

What lies on the membrane comes from the look of the cell: cilia, rays, lines, layers of a pearl, or dots. A cell that joined keeps its own colour.

**Each new organelle and each new cell gets a random variant of the ten.** The variant is only a look: it changes no numbers. It is saved with the creature.

**Rule for every form:** no shape that looks like an eye — no pointed oval with one round thing in the middle.

## Parameters
**There are none for now** (D-47, D-48). Before this, every organism had 100 points of Energy, Strength, Defence, Regeneration and Evasion. The owner chose another way: energy decides. The rules: `03_MECHANICS.md` → *Meetings with other organisms*.

## What is saved (genome)
Now: form · seed · generator version · name, and the whole creature with its four cells and its diary.
Later, with a server: owner · sector · date of birth.
