# 11 — Organisms

What a finished creature is, how it gets its look and its parameters, and where it is kept.
Living example: `docs/research/concepts-v1/index.html` (the owner's copy: https://claude.ai/artifact/KGJmFtNwZfj29ayPMo15x6).

## Decided
- Every organism is **random**. Ideally no two players have the same one.
- **It does not look like a person or an animal.** No eyes, no face. An abstract, liquid, beautiful form.
- Each finished organism goes into the player's **collection** in the database. Over a few months a player makes several.
- **Unique from the first one**, already in v0.1.

## The loop
1. One atom → … → cell. The cell divides until **four cells** make an organism (D-42).
2. The organism is born by itself: the four cells come together for 12 seconds and become one body. It is a big quiet moment with its own melody.
3. The game gives it a name. The player can change it (up to 20 characters).
4. The organism stays on the screen: it swims and collects energy. Other cells cannot take it in.
5. When the player wants, the button "New creature" puts it with its diary into the collection, and the game begins again from one atom.

"Start again" clears only the creature in work. **It never deletes the collection.**

## The look
- **One number, the seed, makes the whole organism.** The same seed always gives the same look, so the database keeps only the seed and the version of the generator. A new generator never changes old organisms.
- Ten families of form: **drop, flower, cloud, veil, star, ring, spiral, chain, coral, shell**. Inside a family the seed changes: number of lobes, stretch, twist, inner layers, threads, light dots, colours, slow turning.
- **The colour says what it is made of** (D-47). The most common kind of organelle in all four cells gives it: mitochondrion blue, vacuole orange, ribosome violet, chloroplast green. If two are equal, the older one decides. The next kind colours the lines inside. A cell gets its colour in the same way, from its own organelles.
- Always inside: **glowing cores** — the cells it is made of. Always four, each in the colour of its cell. Never two: two look like eyes.
- It is made of the same liquid glass as the atoms: light at the top left, bright edge, soft glow.

### Organelle
A soft glass capsule. Inside are always the ten amino acids of its chain, in their own colours. Ten variants: **ribbon** (approved first), folds, shell, discs, clusters, beads, double thread, sun, net, petals.

### Cell
A big soft body with a membrane and the player's three organelles floating inside. Ten variants: **drop** (approved first), cilia, amoeba, capsule, honeycomb, pearl, rays, lace, diatom, lantern.

**Each new organelle and each new cell gets a random variant of the ten.** The variant is only a look: it changes no numbers. It is saved with the creature.

**Rule for every form:** no shape that looks like an eye — no pointed oval with one round thing in the middle.

## Parameters
**There are none for now** (D-47, D-48). Before this, every organism had 100 points of Energy, Strength, Defence, Regeneration and Evasion. The owner chose another way: energy decides. The new rules are for v0.2: `09_OPEN_QUESTIONS.md` → Q-15.

## What is saved (genome)
Now: seed · generator version · name, and the whole creature with its four cells and its diary.
Later, with a server: owner · sector · date of birth.
