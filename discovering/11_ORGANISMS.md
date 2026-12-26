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
2. The organism is born: a big quiet moment, a name, its parameters.
3. It goes into the collection.
4. The player starts again from one atom. The collection stays.

"Start again" clears only the creature in work. **It never deletes the collection.**

## The look
- **One number, the seed, makes the whole organism.** The same seed always gives the same look, so the database keeps only the seed and the version of the generator. A new generator never changes old organisms.
- Ten families of form: **drop, flower, cloud, veil, star, ring, spiral, chain, coral, shell**. Inside a family the seed changes: number of lobes, stretch, twist, inner layers, threads, light dots, colours, slow turning.
- Colours come only from the prototype's palette, in ten pairs.
- Always inside: **glowing cores** — the cells it is made of. Never two: two look like eyes. The approved concept shows three; how four look is decided in 1.24.
- It is made of the same liquid glass as the atoms: light at the top left, bright edge, soft glow.

### Organelle
A soft glass capsule. Inside are always the ten amino acids of its chain, in their own colours. Ten variants: **ribbon** (approved first), folds, shell, discs, clusters, beads, double thread, sun, net, petals.

### Cell
A big soft body with a membrane and the player's three organelles floating inside. Ten variants: **drop** (approved first), cilia, amoeba, capsule, honeycomb, pearl, rays, lace, diatom, lantern.

**Each new organelle and each new cell gets a random variant of the ten.** The variant is only a look: it changes no numbers. It is saved with the creature.

**Rule for every form:** no shape that looks like an eye — no pointed oval with one round thing in the middle.

## Parameters
Made from the same seed, on the server.
- Energy, Strength, Defence, Regeneration, Evasion: each from 10 to 40, **always 100 together**. So every organism is good at something and none is simply better.
- Mutability: from 1 to 10. Separate.

How they work in a fight: `04_COMBAT.md`.

## What is saved (genome)
seed · generator version · parameters · adaptation gains · chain of amino acids · name · owner · sector · date of birth
