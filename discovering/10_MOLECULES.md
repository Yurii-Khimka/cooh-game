# 10 — Molecules

The bond matrix: which real molecules the player can build, and what each atom does to them. The rules around it are in `03_MECHANICS.md`.

_Status: PROPOSED 2026-12-25 (`docs/decisions.md` → D-25). Checked by a program: **from every entry there is a way to glycine.** The chemistry comes from general knowledge and needs one check against a chemistry source before release._

## Bonds of each atom
| Atom | Bonds | Usual shape with its neighbours |
|---|---|---|
| H | 1 | at the end |
| O | 2 | bent, about 105° |
| N | 3 | bent or a flat triangle, about 120° |
| C | 4 | 4 neighbours: spread evenly; 3: 120°; 2: a straight line |

Bond marks: `-` single, `=` double, `≡` triple.

## What happens when an atom joins
The game looks at the table in this order and takes the first rule that works:
1. **Add.** The new atom joins, if the result is in the table.
2. **Take the place of hydrogen.** The new atom knocks out one H.
3. **Take the place of another atom** — first O, then N, then C.
4. Nothing works → the atom bounces off.

- The card on pause and the dotted line show the result **before** the try ("C will take the place of H").
- A place is taken only when the player **steers**. A drifting atom can only add itself.
- The knocked-out atom swims away and stays in the water.
- When an amino acid in the water knocks out an atom, the rest must also be in the table. If it is not, nothing is knocked out.
- After a join the atoms move smoothly into the new shape. Real molecules do not always change this easily; this is a simplification for the game.

## Molecules and fragments
- A **molecule** is a stable compound. The first time the player builds one, it is a discovery: a notification and a page in the diary.
- A **fragment** is a real particle too, but it has a free bond and wants to go on. It has no page. It looks the same, with a small glow at the free bond.

## Numbers
- 43 entries: 24 molecules and 19 fragments.
- The shortest way from O to glycine is 9 joins; the usual one is 10.
- Simulated time to glycine with these rules: a typical player 1.6 hours (1.3 before), without sparks 4.7, with every spark 1.0. The first cell stays at about 20 hours.

"Joins left" is the shortest way to glycine. **Bold** = the new atom takes a place.

## Molecules
| Formula | Name | C H N O | Bonds | What can join → result | Joins left |
|---|---|---|---|---|---|
| H₂O | water | 0 2 0 1 | `H-O-H` | +C → CH₂O; +N → H₂NO; +O → H₂O₂ | 7 |
| O₂ | oxygen | 0 0 0 2 | `O=O` | +C → CO₂; +H → HO₂; +N → NO₂ | 8 |
| H₂O₂ | hydrogen peroxide | 0 2 0 2 | `H-O-O-H` | +C → HCOOH; **N for H** → HNO₂ | 6 |
| CO | carbon monoxide | 1 0 0 1 | `C≡O` | +C → C₂O; +H → HCO; +N → NCO; +O → CO₂ | 8 |
| CO₂ | carbon dioxide | 1 0 0 2 | `O=C=O` | **C for O** → C₂O; +H → HOCO; **N for O** → NCO | 7 |
| CH₂O | formaldehyde | 1 2 0 1 | `H₂C=O` | +C → CH₂CO; +H → CH₃O; +N → H₂NCO; +O → HCOOH | 6 |
| CH₃OH | methanol | 1 4 0 1 | `H₃C-O-H` | +C → CH₃CHO; **N for H** → HCONH₂; +O → CH₃OOH | 4 |
| HCOOH | formic acid | 1 2 0 2 | `H-C(=O)-O-H` | +C → (CHO)₂; +H → CH₃O₂; **N for O** → H₂NCO | 5 |
| CH₃OOH | methyl hydroperoxide | 1 4 0 2 | `H₃C-O-O-H` | +C → CH₃COOH; **N for H** → NH₂COOH | 3 |
| NO | nitric oxide | 0 0 1 1 | `N=O` | +C → NCO; +H → HNO; +O → NO₂ | 8 |
| NO₂ | nitrogen dioxide | 0 0 1 2 | `O=N-O` | **C for O** → NCO; +H → HNO₂ | 8 |
| HNO₂ | nitrous acid | 0 1 1 2 | `H-O-N=O` | **C for O** → HNCO | 7 |
| NH₂OH | hydroxylamine | 0 3 1 1 | `H₂N-O-H` | +C → HCONH₂ | 5 |
| HNCO | isocyanic acid | 1 1 1 1 | `H-N=C=O` | **C for N** → HCCO; +H → H₂NCO; **O for N** → HOCO | 6 |
| HCONH₂ | formamide | 1 3 1 1 | `H-C(=O)-NH₂` | +C → CH₃NCO; +O → NH₂COOH | 4 |
| NH₂COOH | carbamic acid | 1 3 1 2 | `H₂N-C(=O)-O-H` | +C → HNCHCOOH | 3 |
| CH₂CO | ketene | 2 2 0 1 | `H₂C=C=O` | +H → CH₃CO; **N for C** → H₂NCO; +O → (CHO)₂ | 5 |
| CH₃CHO | acetaldehyde | 2 4 0 1 | `H₃C-CH=O` | +H → C₂H₅O; +N → CH₂CONH₂; +O → CH₃COOH | 3 |
| (CHO)₂ | glyoxal | 2 2 0 2 | `O=CH-CH=O` | +H → CH₂COOH | 4 |
| CH₃COOH | acetic acid | 2 4 0 2 | `H₃C-C(=O)-O-H` | +H → C₂H₅O₂; +N → NH₂CHCOOH | 2 |
| CH₃NCO | methyl isocyanate | 2 3 1 1 | `H₃C-N=C=O` | +H → CH₂CONH₂; +O → HNCHCOOH | 3 |
| CH₃CONH₂ | acetamide | 2 5 1 1 | `H₃C-C(=O)-NH₂` | +O → NH₂CH₂COOH | 1 |
| HNCHCOOH | iminoacetic acid | 2 3 1 2 | `H-N=CH-C(=O)-O-H` | +H → NH₂CHCOOH | 2 |
| NH₂CH₂COOH | glycine | 2 5 1 2 | `H₂N-CH₂-C(=O)-O-H` | — | 0 |

## Fragments
| Formula | Name | C H N O | Bonds | What can join → result | Joins left |
|---|---|---|---|---|---|
| O | atomic oxygen | 0 0 0 1 | `O` | +C → CO; +H → OH; +N → NO; +O → O₂ | 9 |
| OH | hydroxyl | 0 1 0 1 | `O-H` | +C → HCO; +H → H₂O; +N → HNO; +O → HO₂ | 8 |
| HO₂ | hydroperoxyl | 0 1 0 2 | `H-O-O` | +C → HOCO; +H → H₂O₂; +N → HNO₂ | 7 |
| HCO | formyl | 1 1 0 1 | `H-C=O` | +C → HCCO; +H → CH₂O; +N → HNCO; +O → HOCO | 7 |
| CH₃O | methoxy | 1 3 0 1 | `H₃C-O` | +C → CH₃CO; +H → CH₃OH; +N → HCONH₂; +O → CH₃O₂ | 5 |
| HOCO | hydrocarboxyl | 1 1 0 2 | `H-O-C=O` | **C for O** → HCCO; +H → HCOOH; **N for O** → HNCO | 6 |
| CH₃O₂ | methylperoxy | 1 3 0 2 | `H₃C-O-O` | +C → CH₂COOH; +H → CH₃OOH; +N → NH₂COOH | 4 |
| HNO | nitroxyl | 0 1 1 1 | `H-N=O` | +C → HNCO; +H → H₂NO; +O → HNO₂ | 7 |
| H₂NO | aminoxyl | 0 2 1 1 | `H₂N-O` | +C → H₂NCO; +H → NH₂OH; **O for H** → HNO₂ | 6 |
| NCO | isocyanato | 1 0 1 1 | `N=C=O` | **C for N** → C₂O; +H → HNCO; **O for N** → CO₂ | 7 |
| H₂NCO | carbamoyl | 1 2 1 1 | `H₂N-C=O` | **C for N** → CH₂CO; +H → HCONH₂; **O for N** → HCOOH | 5 |
| C₂O | dicarbon monoxide | 2 0 0 1 | `C=C=O` | +H → HCCO; **N for C** → NCO; **O for C** → CO₂ | 7 |
| HCCO | ketenyl | 2 1 0 1 | `H-C=C=O` | +H → CH₂CO; **N for C** → HNCO; **O for C** → HOCO | 6 |
| CH₃CO | acetyl | 2 3 0 1 | `H₃C-C=O` | +H → CH₃CHO; +N → CH₃NCO; +O → CH₂COOH | 4 |
| C₂H₅O | ethoxy | 2 5 0 1 | `H₃C-CH₂-O` | +N → CH₃CONH₂; +O → C₂H₅O₂ | 2 |
| CH₂COOH | carboxymethyl | 2 3 0 2 | `H₂C-C(=O)-O-H` | +H → CH₃COOH; +N → HNCHCOOH | 3 |
| C₂H₅O₂ | ethylperoxy | 2 5 0 2 | `H₃C-CH₂-O-O` | +N → NH₂CH₂COOH | 1 |
| CH₂CONH₂ | carbamoylmethyl | 2 4 1 1 | `H₂C-C(=O)-NH₂` | +H → CH₃CONH₂; +O → NH₂CHCOOH | 2 |
| NH₂CHCOOH | glycyl | 2 4 1 2 | `H₂N-CH-C(=O)-O-H` | +H → NH₂CH₂COOH | 1 |

## Only in the water
Molecules that swim by must be real too: any molecule above except glycine, and also N₂, H₂, CH₄, NH₃, HCN. The player cannot become one of these five: the player starts from oxygen and never loses the last one.
