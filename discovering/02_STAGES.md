# 02 — Stages

Six stages. Each one opens something new.

| # | Stage | What it is about | New parameters |
|---|---|---|---|
| 1 | Atom | start: energy and movement, first tries to bond | Energy |
| 2 | Molecule | atoms hold together | Defence, Mutability |
| 3 | Amino acid | the goal is glycine, then a chain of amino acids | — |
| 4 | Organelle | a protein made from the chain | Regeneration |
| 5 | Cell | three organelles in one membrane | Strength |
| 6 | Organism | a unique form, the collection; later fights | Evasion |

What each parameter does: `03_MECHANICS.md` → *Entity parameters*.

## How the player moves on

**Atom → molecule.** The player collects the atoms they need. Atoms that are not needed do not stick.

**Molecule → amino acid.** When the player has everything for glycine — **2 C, 5 H, 1 N, 2 O** (C₂H₅NO₂) — the molecule becomes the first amino acid.
- From this moment the player is **only** the amino acid. Extra atoms fly away.
- The amino acid does not accept single atoms any more. It joins only with other amino acids.

**Amino acid → organelle.** Amino acids join by a peptide bond into a chain. The chain becomes a protein, and an organelle is built from it. How long the chain is: `06_ENERGY_MATH.md` → *Balance for v0.1*.

**Organelle → cell.** Several organelles make the first cell. How many: `06_ENERGY_MATH.md` → *Balance for v0.1*.

**Cell → organism.** Three cells make an organism (proposed). It is random and goes into the collection. Details: `11_ORGANISMS.md`.

## How stages look
The game shows only three looks for the early stages: **atom, molecule, amino acid**. Different molecules do not get their own design. **Organelle, cell and organism each get their own design.**

## What the prototype covers
Stages 1–3: from one atom to a chain of 10 amino acids. Stages 4–6 are in the concept `docs/research/concepts-v1/index.html`.
