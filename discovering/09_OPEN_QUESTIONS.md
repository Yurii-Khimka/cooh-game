# 09 — Open Questions

The only place where open questions live. When the owner answers one:
1. log the decision in `docs/decisions.md`;
2. write the fact into the document that owns it;
3. delete the question here. Never reuse its number.

**Who** = who prepares the answer. The owner always has the last word.

## Game design
| ID | Question | Who | Needed for |
|---|---|---|---|
| Q-01 | **Bond matrix and the database of real molecules.** Which atoms bond with which? How many bonds has each, at what angle? What does each compound give to the parameters? Which steps lead from one atom to glycine? | Game Designer | molecule stage |
| Q-02 | **Organelle types.** Which organelles exist, in what order do amino acids make each one, and what does each give the cell? | Game Designer | organelle stage |
| Q-03 | **The rest of the balance.** The share the winner of a fight takes, sector inflows, the way from cell to organism. | Game Designer | cell fights |
| Q-04 | **Adaptation.** The exact gain per fight (guide: 0.01). Is there a limit? Does it already work in fights with NPCs in v0.1? | Game Designer | cell fights |
| Q-05 | **The shape of the organism.** What does a primitive organism look like, and what is its body made of? | Game Designer | v1.0 |
| Q-06 | **A sector with thousands of players.** How do we choose the 5–10 neighbours, and how do we show the rest? | Game Designer | v0.2 |
| Q-07 | **What does carbon give?** The GDD says both "bigger energy store" and "defence". The prototype gives only the store. | Game Designer | molecule stage |
| Q-12 | **The outline around the amino acid.** A softer, blurred outline instead of a clear frame? An experiment; the owner has not decided. | Game Designer | — |

## Scope and technology
| ID | Question | Who | Needed for |
|---|---|---|---|
| Q-09 | **Do we support phones in v0.1?** Holding a finger works like holding the mouse, but there is no pointing and no space bar. | Planner | aquarium scene |
| Q-10 | **Where do previews live?** Candidate: Vercel, because the game is static for now. | Planner | first task |
| Q-11 | **Performance budget.** Build size and time of the first load. | Planner | first task |
| Q-13 | **Language of the game.** The prototype is in Ukrainian. Is v0.1 Ukrainian only, or also English? | Planner | first screen with text |
