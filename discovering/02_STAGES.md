# 02 — Stages

Six stages. Each one opens something new.

| # | Stage | What it is about | New parameters |
|---|---|---|---|
| 1 | Atom | start: energy and movement, first tries to bond | Energy |
| 2 | Molecule | atoms hold together | Defence, Mutability |
| 3 | Amino acid | the goal is any amino acid that can be built, then a chain of amino acids | — |
| 4 | Organelle | a protein made from the chain | Regeneration |
| 5 | Cell | three organelles in one membrane | Strength |
| 6 | Organism | a unique form, the collection; later fights | Evasion |

## Organelles
The **family** that the chain has most of decides the organelle. If several have the same number, luck decides. The names are from real biology; the link with the amino acid is invented for the game.

| Most in the chain | Organelle | What it gives |
|---|---|---|
| glycine | Mitochondrion | more energy per second |
| alanine | Vacuole | a bigger energy store |
| serine | Ribosome | a higher chance to join |
| valine | Fat droplet | more energy from big sparks |
| anything, very rarely | Chloroplast, green | more energy from big sparks, and it eats every atom |

**The green one comes only by luck** (D-104): about one chain in fifty folds into it, whatever it is made of. It gives its colour to the whole cell, so about one cell in seventeen is green.

The numbers: `06_ENERGY_MATH.md` → *Organelles*. The look is random and does not depend on the kind: `11_ORGANISMS.md`.

### Amino acids
There are 18 kinds: all of life's twenty that are made of C, H, N and O (D-73). The other two need sulphur. Each belongs to one family, has a shade of its colour and leads to its organelle. All rules count families. The four families come equally often.

| Family | Members |
|---|---|
| glycine, blue | glycine, aspartic acid, glutamic acid, glutamine, proline |
| alanine, white | alanine, lysine, arginine, histidine |
| serine, violet | serine, threonine, asparagine, tyrosine |
| valine, orange | valine, leucine, isoleucine, phenylalanine, tryptophan |

The families are made for the game. The molecules inside the balls are real.

What each parameter does: `03_MECHANICS.md` → *Entity parameters*.

## How the player moves on

**Start.** The first atom is random: oxygen, carbon or hydrogen.

**Atom → molecule.** The player collects the atoms they need. Atoms that are not needed do not stick.

**Molecule → amino acid.** When the molecule becomes **glycine, alanine or serine**, it is the first amino acid. Which one depends on the way the player went. Recipes: `10_MOLECULES.md`.
- From this moment the player is **only** the amino acid. Extra atoms fly away.
- The amino acid does not accept single atoms any more. It joins only with other amino acids.

**Amino acid → organelle.** Amino acids join by a peptide bond into a chain. The chain becomes a protein, and an organelle is built from it. How long the chain is: `06_ENERGY_MATH.md` → *Balance for v0.1*. The tenth amino acid starts a soft change: the chain folds by itself and a glass capsule grows around it. The organelle swims next to the player, and the player starts a new chain.

**Organelle → cell.** Several organelles make the first cell. Three ways to collect them: `03_MECHANICS.md` → *Ways to collect a cell*. How many: `06_ENERGY_MATH.md` → *Balance for v0.1*.

**Cell → organism.** The cell does not start again from an atom: it takes atoms, molecules, amino acids, proteins and organelles to copy itself, and divides: 1 → 2 → 4. Four cells make an organism (D-42, D-46). It is random and goes into the collection. Details: `11_ORGANISMS.md`.

## How stages look
The game shows only three looks for the early stages: **atom, molecule, amino acid**. Different molecules do not get their own design. **Organelle, cell and organism each get their own design.**

## What the prototype covers
Stages 1–3: from one atom to a chain of 10 amino acids. Stages 4–6 are in the concept `docs/research/concepts-v1/index.html`.
