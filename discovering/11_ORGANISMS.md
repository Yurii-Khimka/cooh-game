# 11 — Organisms

What a finished creature is, how it gets its look and its parameters, and where it is kept.
Living example: `docs/research/concepts-v1/index.html` (the owner's copy: https://claude.ai/artifact/KGJmFtNwZfj29ayPMo15x6).

## Decided
- Every organism is **random**. Ideally no two players have the same one.
- **It does not look like a person or an animal.** No eyes, no face. An abstract, liquid, beautiful form.
- Each finished organism goes into the player's **collection** in the database. Over a few months a player makes several.
- **In v0.1 the organelle looks the same for everyone, and so does the cell.**

## The loop — PROPOSED
1. One atom → … → cell. **Three cells** make an organism.
2. The organism is born: a big quiet moment, a name, its parameters.
3. It goes into the collection.
4. The player starts again from one atom. The collection stays.

"Start again" clears only the creature in work. **It never deletes the collection.**

## The look — PROPOSED
- **One number, the seed, makes the whole organism.** The same seed always gives the same look, so the database keeps only the seed and the version of the generator. A new generator never changes old organisms.
- Five families of form: **drop, flower, cloud, veil, star**. Inside a family the seed changes: number of lobes, stretch, twist, inner layers, threads, light dots, colours, slow turning.
- Colours come only from the prototype's palette, in ten pairs.
- Always inside: **three glowing cores** — the three cells it is made of. Never two: two look like eyes.
- It is made of the same liquid glass as the atoms: light at the top left, bright edge, soft glow.

**Organelle:** a soft golden capsule. Inside is the protein: the ten amino acids folded into a ribbon, in their own colours.
**Cell:** a big soft drop with a double membrane and three organelles floating inside.

The first organism: the owner said two things — "the same for everyone in v0.1" and "ideally all different". The concept shows both. Open: `09_OPEN_QUESTIONS.md` → Q-14.

## Parameters — PROPOSED
Made from the same seed, on the server.
- Energy, Strength, Defence, Regeneration, Evasion: each from 10 to 40, **always 100 together**. So every organism is good at something and none is simply better.
- Mutability: from 1 to 10. Separate.

How they work in a fight: `04_COMBAT.md`.

## What is saved (genome)
seed · generator version · parameters · adaptation gains · chain of amino acids · name · owner · sector · date of birth
