# 10 — Molecules

The bond matrix: which real molecules the player can build, and what each atom does to them. The rules around it are in `03_MECHANICS.md`.

_Status: approved by the owner 2026-12-25 with glycine as the only goal; made bigger the same day at the owner's request (`docs/decisions.md` → D-25, D-27). Checked by a program: **from every entry there is a way to an amino acid**, and every entry can be reached from the start._

_The chemistry comes from general knowledge and needs one check against a chemistry source before release._

## Start and goals
**The start is random: O, C or H.** Equal chances (proposed).

**The goal is any amino acid that can be built atom by atom.** There are three:

| Amino acid | C H N O | How often, if the player joins atoms at random |
|---|---|---|
| Glycine | 2 5 1 2 | 33% |
| Alanine | 3 7 1 2 | 5% |
| Serine | 3 7 1 3 | 62% |

Life uses 20 amino acids. The other 17 do not fit: cysteine and methionine need sulphur, which the game does not have, and the rest are bigger (valine is already 19 atoms). Each big one adds many molecules to the table and more hours to the first stage. The player still meets them: **they swim in the water and join the chain.** Valine grows there from alanine (D-41). All that need no sulphur swim in the water: `02_STAGES.md` → *Amino acids*.

What the player reaches depends on steering. The card shows the **nearest** amino acid and the atoms it needs.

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
- The game reads this table with `node scripts/molecules.mjs`. After a change here, run it; `npm run check` fails if it was forgotten.
- After a join the atoms move smoothly into the new shape. Real molecules do not always change this easily; this is a simplification for the game.

## Molecules and fragments
- A **molecule** is a stable compound. The first time the player builds one, it is a discovery: a notification and a page in the diary.
- A **fragment** is a real particle too, but it has a free bond and wants to go on. It has no page. It looks the same, with a small glow at the free bond.

## Numbers
- 105 entries: 57 molecules and 48 fragments.
- The usual way to an amino acid is 14–15 joins. In the simulation nobody needed more than 40.
- Time to the first amino acid: `06_ENERGY_MATH.md` → *Balance for v0.1*.

"Joins left" is the shortest way to the nearest amino acid. **Bold** = the new atom takes a place.

## Molecules
| Formula | Name | C H N O | Bonds | What can join → result | Joins left |
|---|---|---|---|---|---|
| H₂O | water | 0 2 0 1 | `H-O-H` | +C → CH₂O; +N → H₂NO; +O → H₂O₂ | 7 |
| O₂ | oxygen | 0 0 0 2 | `O=O` | +C → CO₂; +H → HO₂; +N → NO₂; +O → O₃ | 8 |
| H₂O₂ | hydrogen peroxide | 0 2 0 2 | `H-O-O-H` | +C → HCOOH; **N for H** → HNO₂ | 6 |
| CO | carbon monoxide | 1 0 0 1 | `C≡O` | +C → C₂O; +H → HCO; +N → NCO; +O → CO₂ | 8 |
| CO₂ | carbon dioxide | 1 0 0 2 | `O=C=O` | **C for O** → C₂O; +H → HOCO; **N for O** → NCO; **O for C** → O₃ | 7 |
| CH₂O | formaldehyde | 1 2 0 1 | `H₂C=O` | +C → CH₂CO; +H → CH₃O; +N → H₂NCO; +O → HCOOH | 6 |
| CH₃OH | methanol | 1 4 0 1 | `H₃C-O-H` | +C → CH₃CHO; **N for H** → HCONH₂; +O → CH₃OOH | 4 |
| HCOOH | formic acid | 1 2 0 2 | `H-C(=O)-O-H` | +C → (CHO)₂; +H → CH₃O₂; **N for O** → H₂NCO; +O → H₂CO₃ | 5 |
| CH₃OOH | methyl hydroperoxide | 1 4 0 2 | `H₃C-O-O-H` | +C → CH₃COOH; **N for H** → NH₂COOH | 3 |
| NO | nitric oxide | 0 0 1 1 | `N=O` | +C → NCO; +H → HNO; +O → NO₂ | 8 |
| NO₂ | nitrogen dioxide | 0 0 1 2 | `O=N-O` | **C for O** → NCO; +H → HNO₂; **O for N** → O₃ | 8 |
| HNO₂ | nitrous acid | 0 1 1 2 | `H-O-N=O` | **C for O** → HNCO | 7 |
| NH₂OH | hydroxylamine | 0 3 1 1 | `H₂N-O-H` | +C → HCONH₂ | 5 |
| HNCO | isocyanic acid | 1 1 1 1 | `H-N=C=O` | **C for O** → HCCN; +H → H₂NCO; **O for N** → HOCO | 6 |
| HCONH₂ | formamide | 1 3 1 1 | `H-C(=O)-NH₂` | +C → CH₃NCO; +O → NH₂COOH | 4 |
| NH₂COOH | carbamic acid | 1 3 1 2 | `H₂N-C(=O)-O-H` | +C → HNCHCOOH | 3 |
| CH₂CO | ketene | 2 2 0 1 | `H₂C=C=O` | +H → CH₃CO; **N for O** → CH₂CN; +O → (CHO)₂ | 5 |
| CH₃CHO | acetaldehyde | 2 4 0 1 | `H₃C-CH=O` | +C → C₂H₃CHO; +H → C₂H₅O; +N → CH₂CONH₂; +O → CH₃COOH | 3 |
| (CHO)₂ | glyoxal | 2 2 0 2 | `O=CH-CH=O` | +H → CH₂COOH; +O → OHCCOOH | 4 |
| CH₃COOH | acetic acid | 2 4 0 2 | `H₃C-C(=O)-O-H` | +C → C₂H₃COOH; +H → C₂H₅O₂; +N → NH₂CHCOOH; +O → HOCH₂COOH | 2 |
| CH₃NCO | methyl isocyanate | 2 3 1 1 | `H₃C-N=C=O` | **C for O** → C₂H₃CN; +H → CH₂CONH₂; +O → HNCHCOOH | 3 |
| CH₃CONH₂ | acetamide | 2 5 1 1 | `H₃C-C(=O)-NH₂` | +C → C₂H₃CONH₂; +O → NH₂CH₂COOH | 1 |
| HNCHCOOH | iminoacetic acid | 2 3 1 2 | `H-N=CH-C(=O)-O-H` | +H → NH₂CHCOOH; **O for N** → HOCHCOOH | 2 |
| NH₂CH₂COOH | glycine | 2 5 1 2 | `H₂N-CH₂-C(=O)-O-H` | — | 0 |
| H₂ | hydrogen | 0 2 0 0 | `H-H` | +C → CH₂; +N → NH₂; +O → H₂O | 8 |
| CH₄ | methane | 1 4 0 0 | `H₃C-H` | +C → C₂H₄; +N → CH₂NH₂; +O → CH₃OH | 5 |
| NH₃ | ammonia | 0 3 1 0 | `H₂N-H` | +C → CH₂NH; +O → NH₂OH | 6 |
| HCN | hydrogen cyanide | 1 1 1 0 | `H-C≡N` | +C → HCCN; +H → H₂CN; +O → HNCO | 7 |
| CH₂NH | methanimine | 1 3 1 0 | `H₂C=N-H` | +C → CH₃CN; +H → CH₂NH₂; +O → HCONH₂ | 5 |
| CH₃NH₂ | methylamine | 1 5 1 0 | `H₃C-NH₂` | +C → CH₃CHNH | 3 |
| C₂H₂ | acetylene | 2 2 0 0 | `H-C≡C-H` | +H → C₂H₃; +N → CH₂CN; +O → CH₂CO | 6 |
| C₂H₄ | ethylene | 2 4 0 0 | `H₂C=CH₂` | +C → C₃H₄; +H → C₂H₅; **N for H** → CH₃CN; +O → CH₃CHO | 4 |
| C₂H₆ | ethane | 2 6 0 0 | `H₃C-CH₃` | +C → C₃H₆; **N for H** → CH₃CHNH; +O → C₂H₅OH | 3 |
| CH₃CN | acetonitrile | 2 3 1 0 | `H₃C-C≡N` | +C → C₂H₃CN; +O → CH₃NCO | 4 |
| CH₃CHNH | ethanimine | 2 5 1 0 | `H₃C-CH=N-H` | +C → C₂H₅CN; +O → CH₃CONH₂ | 2 |
| C₂H₅NH₂ | ethylamine | 2 7 1 0 | `H₃C-CH₂-NH₂` | **C for N** → C₃H₇ | 4 |
| C₃H₄ | propyne | 3 4 0 0 | `H₃C-C≡C-H` | +H → C₃H₅; **N for H** → C₂H₃CN; +O → C₂H₃CHO | 4 |
| C₃H₆ | propene | 3 6 0 0 | `H₂C=CH-CH₃` | +H → C₃H₇; **N for H** → C₂H₅CN; +O → C₂H₅CHO | 4 |
| C₂H₃CN | acrylonitrile | 3 3 1 0 | `H₂C=CH-C≡N` | **O for C** → CH₃NCO | 4 |
| C₂H₅CN | propionitrile | 3 5 1 0 | `H₃C-CH₂-C≡N` | +O → C₂H₃CONH₂ | 4 |
| C₂H₅OH | ethanol | 2 6 0 1 | `H₃C-CH₂-O-H` | +C → C₂H₅CHO; **N for H** → CH₃CONH₂; **O for H** → C₂H₅O₂ | 2 |
| C₂H₃CHO | acrolein | 3 4 0 1 | `H₂C=CH-CH=O` | +H → C₂H₅CO; **N for C** → CH₂CONH₂; +O → C₂H₃COOH | 3 |
| C₂H₅CHO | propanal | 3 6 0 1 | `H₃C-CH₂-CH=O` | +H → C₃H₇O; +N → CH₃CHCONH₂; +O → C₂H₅COOH | 3 |
| C₂H₃COOH | acrylic acid | 3 4 0 2 | `H₂C=CH-C(=O)-O-H` | +H → CH₃CHCOOH; **N for C** → NH₂CHCOOH; +O → CH₃COCOOH | 2 |
| C₂H₅COOH | propionic acid | 3 6 0 2 | `H₃C-CH₂-C(=O)-O-H` | +H → C₃H₇O₂; +N → CH₃CNH₂COOH; +O → CH₃CHOHCOOH | 2 |
| O₃ | ozone | 0 0 0 3 | `O=O-O` | **C for O** → CO₂; **N for O** → NO₂ | 8 |
| H₂CO₃ | carbonic acid | 1 2 0 3 | `H-O-C(=O)-O-H` | +C → OHCCOOH | 5 |
| OHCCOOH | glyoxylic acid | 2 2 0 3 | `O=CH-C(=O)-O-H` | +H → HOCHCOOH | 4 |
| HOCH₂COOH | glycolic acid | 2 4 0 3 | `H-O-CH₂-C(=O)-O-H` | +C → CH₃COCOOH; **N for O** → NH₂CHCOOH | 2 |
| CH₃COCOOH | pyruvic acid | 3 4 0 3 | `H₃C-C(=O)-C(=O)-O-H` | +H → CH₃COHCOOH | 4 |
| CH₃CHOHCOOH | lactic acid | 3 6 0 3 | `H₃C-CH(O-H)-C(=O)-O-H` | +N → HOCH₂CNH₂COOH | 2 |
| C₂H₃CONH₂ | acrylamide | 3 5 1 1 | `H₂C=CH-C(=O)-NH₂` | +H → CH₃CHCONH₂; +O → CH₂CNH₂COOH | 3 |
| C₂H₅CONH₂ | propanamide | 3 7 1 1 | `H₃C-CH₂-C(=O)-NH₂` | +O → CH₃CHNH₂COOH | 1 |
| CH₂CNH₂COOH | dehydroalanine | 3 5 1 2 | `H₂C=C(NH₂)-C(=O)-O-H` | +H → CH₃CNH₂COOH; +O → OHCCHNH₂COOH | 2 |
| CH₃CHNH₂COOH | alanine | 3 7 1 2 | `H₃C-CH(NH₂)-C(=O)-O-H` | — | 0 |
| OHCCHNH₂COOH | formylglycine | 3 5 1 3 | `O=CH-CH(NH₂)-C(=O)-O-H` | +H → HOCH₂CNH₂COOH | 2 |
| HOCH₂CHNH₂COOH | serine | 3 7 1 3 | `H-O-CH₂-CH(NH₂)-C(=O)-O-H` | — | 0 |

## Fragments
| Formula | Name | C H N O | Bonds | What can join → result | Joins left |
|---|---|---|---|---|---|
| O | atomic oxygen | 0 0 0 1 | `O` | +C → CO; +H → OH; +N → NO; +O → O₂ | 9 |
| OH | hydroxyl | 0 1 0 1 | `O-H` | +C → HCO; +H → H₂O; +N → HNO; +O → HO₂ | 8 |
| HO₂ | hydroperoxyl | 0 1 0 2 | `H-O-O` | +C → HOCO; +H → H₂O₂; +N → HNO₂; **O for H** → O₃ | 7 |
| HCO | formyl | 1 1 0 1 | `H-C=O` | +C → HCCO; +H → CH₂O; +N → HNCO; +O → HOCO | 7 |
| CH₃O | methoxy | 1 3 0 1 | `H₃C-O` | +C → CH₃CO; +H → CH₃OH; +N → HCONH₂; +O → CH₃O₂ | 5 |
| HOCO | hydrocarboxyl | 1 1 0 2 | `H-O-C=O` | **C for O** → HCCO; +H → HCOOH; **N for O** → HNCO; +O → HCO₃ | 6 |
| CH₃O₂ | methylperoxy | 1 3 0 2 | `H₃C-O-O` | +C → CH₂COOH; +H → CH₃OOH; +N → NH₂COOH; **O for H** → H₂CO₃ | 4 |
| HNO | nitroxyl | 0 1 1 1 | `H-N=O` | +C → HNCO; +H → H₂NO; +O → HNO₂ | 7 |
| H₂NO | aminoxyl | 0 2 1 1 | `H₂N-O` | +C → H₂NCO; +H → NH₂OH; **O for H** → HNO₂ | 6 |
| NCO | isocyanato | 1 0 1 1 | `N=C=O` | **C for N** → C₂O; +H → HNCO; **O for N** → CO₂ | 7 |
| H₂NCO | carbamoyl | 1 2 1 1 | `H₂N-C=O` | **C for O** → CH₂CN; +H → HCONH₂; **O for N** → HCOOH | 5 |
| C₂O | dicarbon monoxide | 2 0 0 1 | `C=C=O` | +H → HCCO; **N for C** → NCO; **O for C** → CO₂ | 7 |
| HCCO | ketenyl | 2 1 0 1 | `H-C=C=O` | +H → CH₂CO; **N for O** → HCCN; **O for C** → HOCO | 6 |
| CH₃CO | acetyl | 2 3 0 1 | `H₃C-C=O` | **C for O** → C₃H₃; +H → CH₃CHO; +N → CH₃NCO; +O → CH₂COOH | 4 |
| C₂H₅O | ethoxy | 2 5 0 1 | `H₃C-CH₂-O` | +C → C₂H₅CO; +H → C₂H₅OH; +N → CH₃CONH₂; +O → C₂H₅O₂ | 2 |
| CH₂COOH | carboxymethyl | 2 3 0 2 | `H₂C-C(=O)-O-H` | +H → CH₃COOH; +N → HNCHCOOH; +O → HOCHCOOH | 3 |
| C₂H₅O₂ | ethylperoxy | 2 5 0 2 | `H₃C-CH₂-O-O` | +C → CH₃CHCOOH; +N → NH₂CH₂COOH; **O for H** → HOCH₂COOH | 1 |
| CH₂CONH₂ | carbamoylmethyl | 2 4 1 1 | `H₂C-C(=O)-NH₂` | **C for N** → C₂H₃CHO; +H → CH₃CONH₂; +O → NH₂CHCOOH | 2 |
| NH₂CHCOOH | glycyl | 2 4 1 2 | `H₂N-CH-C(=O)-O-H` | **C for N** → C₂H₃COOH; +H → NH₂CH₂COOH; **O for N** → HOCH₂COOH | 1 |
| H | atomic hydrogen | 0 1 0 0 | `H` | +C → CH; +H → H₂; +N → NH; +O → OH | 9 |
| C | atomic carbon | 1 0 0 0 | `C` | +C → C₂; +H → CH; +N → CN; +O → CO | 9 |
| CH | methylidyne | 1 1 0 0 | `C-H` | +C → C₂H; +H → CH₂; +N → HCN; +O → HCO | 8 |
| CH₂ | methylene | 1 2 0 0 | `H-C-H` | +C → C₂H₂; +H → CH₃; +N → H₂CN; +O → CH₂O | 7 |
| CH₃ | methyl | 1 3 0 0 | `H₃C` | +C → C₂H₃; +H → CH₄; +N → CH₂NH; +O → CH₃O | 6 |
| NH | imidogen | 0 1 1 0 | `N-H` | +C → HCN; +H → NH₂; +O → HNO | 8 |
| NH₂ | amidogen | 0 2 1 0 | `H-N-H` | +C → H₂CN; +H → NH₃; +O → H₂NO | 7 |
| CN | cyano | 1 0 1 0 | `C≡N` | **C for N** → C₂; +H → HCN; +O → NCO | 8 |
| H₂CN | methyleneamidogen | 1 2 1 0 | `H₂C=N` | +C → CH₂CN; +H → CH₂NH; +O → H₂NCO | 6 |
| CH₂NH₂ | aminomethyl | 1 4 1 0 | `H₂C-NH₂` | **C for H** → CH₃CN; +H → CH₃NH₂; **O for H** → HCONH₂ | 4 |
| C₂ | dicarbon | 2 0 0 0 | `C=C` | +H → C₂H; **N for C** → CN; +O → C₂O | 8 |
| C₂H | ethynyl | 2 1 0 0 | `H-C≡C` | +H → C₂H₂; +N → HCCN; +O → HCCO | 7 |
| C₂H₃ | vinyl | 2 3 0 0 | `H₂C=CH` | +C → C₃H₃; +H → C₂H₄; +N → CH₃CN; +O → CH₃CO | 5 |
| C₂H₅ | ethyl | 2 5 0 0 | `H₃C-CH₂` | +C → C₃H₅; +H → C₂H₆; +N → CH₃CHNH; +O → C₂H₅O | 3 |
| HCCN | cyanomethylene | 2 1 1 0 | `H-C-C≡N` | +H → CH₂CN; **O for N** → HCCO | 6 |
| CH₂CN | cyanomethyl | 2 2 1 0 | `H₂C-C≡N` | +H → CH₃CN; **O for N** → CH₂CO | 5 |
| C₃H₃ | propargyl | 3 3 0 0 | `H₂C-C≡C-H` | +H → C₃H₄; +N → C₂H₃CN; **O for C** → CH₃CO | 5 |
| C₃H₅ | allyl | 3 5 0 0 | `H₂C=CH-CH₂` | +H → C₃H₆; +N → C₂H₅CN; +O → C₂H₅CO | 5 |
| C₃H₇ | propyl | 3 7 0 0 | `H₃C-CH₂-CH₂` | **N for C** → C₂H₅NH₂; +O → C₃H₇O | 3 |
| C₂H₅CO | propanoyl | 3 5 0 1 | `H₃C-CH₂-C=O` | +H → C₂H₅CHO; +N → C₂H₃CONH₂; +O → CH₃CHCOOH | 4 |
| C₃H₇O | propoxy | 3 7 0 1 | `H₃C-CH₂-CH₂-O` | +N → C₂H₅CONH₂; +O → C₃H₇O₂ | 2 |
| CH₃CHCOOH | carboxyethyl | 3 5 0 2 | `H₃C-CH-C(=O)-O-H` | +H → C₂H₅COOH; +N → CH₂CNH₂COOH; +O → CH₃COHCOOH | 3 |
| C₃H₇O₂ | propylperoxy | 3 7 0 2 | `H₃C-CH₂-CH₂-O-O` | +N → CH₃CHNH₂COOH; **O for H** → CH₃CHOHCOOH | 1 |
| HCO₃ | carboxyoxyl | 1 1 0 3 | `H-O-C(=O)-O` | +H → H₂CO₃ | 6 |
| HOCHCOOH | carboxy(hydroxy)methyl | 2 3 0 3 | `H-O-CH-C(=O)-O-H` | +H → HOCH₂COOH; **N for O** → HNCHCOOH | 3 |
| CH₃COHCOOH | 1-carboxy-1-hydroxyethyl | 3 5 0 3 | `H₃C-C(O-H)-C(=O)-O-H` | +H → CH₃CHOHCOOH; +N → OHCCHNH₂COOH | 3 |
| CH₃CHCONH₂ | 1-carbamoylethyl | 3 6 1 1 | `H₃C-CH-C(=O)-NH₂` | +H → C₂H₅CONH₂; +O → CH₃CNH₂COOH | 2 |
| CH₃CNH₂COOH | alanyl | 3 6 1 2 | `H₃C-C(NH₂)-C(=O)-O-H` | +H → CH₃CHNH₂COOH; +O → HOCH₂CNH₂COOH | 1 |
| HOCH₂CNH₂COOH | seryl | 3 6 1 3 | `H-O-CH₂-C(NH₂)-C(=O)-O-H` | +H → HOCH₂CHNH₂COOH | 1 |

## Only in the water
Molecules that swim by must be real too: any molecule above except the amino acids, and also N₂. The player cannot become N₂.
