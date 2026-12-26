# 11 — Organisms

What a finished creature is, how it gets its look and its parameters, and where it is kept.
Living examples: `docs/research/concepts-v2` (organisms and divided cells), `docs/research/concepts-v1` (organelles and single cells).

## Decided
- Every organism is **random**. Ideally no two players have the same one.
- **It does not look like a person or an animal.** No eyes, no face. An abstract, liquid, beautiful form.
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
- Sixteen forms in four groups. The seed changes the rest: size, number of cells, waves, turning.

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

- **The colour says what it is made of** (D-47). The most common kind of organelle in all four cells gives it: mitochondrion blue, vacuole orange, ribosome violet, chloroplast green. If two are equal, the older one decides. The second colour is a deeper one of the same kind. A cell gets its colour in the same way, from its own organelles.
- Always inside: **the four first cells**, bigger than the others and warm gold. A cell that joined keeps its own colour. Never two lights alone: two look like eyes.
- It is made of the same liquid glass as the atoms: light at the top left, bright edge, soft glow.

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
**There are none for now** (D-47, D-48). Before this, every organism had 100 points of Energy, Strength, Defence, Regeneration and Evasion. The owner chose another way: energy decides. The new rules are for v0.2: `09_OPEN_QUESTIONS.md` → Q-15.

## What is saved (genome)
Now: form · seed · generator version · name, and the whole creature with its four cells and its diary.
Later, with a server: owner · sector · date of birth.
