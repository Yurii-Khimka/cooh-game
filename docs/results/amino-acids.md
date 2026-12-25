# Result — amino acids and the chain
_Date: 2026-12-25_

## Done
All four steps of the plan.

## Decisions Made
- **The chain folds into a soft coil**, not a straight line as in the prototype. Ten amino acids in a line do not fit on the screen.
- **A calm chain (the owner's note).** «може зменшувати або прибирати лінії зв'язків між собою?… І зменшувати розміри атомів?» Inside a chain the atoms are about half as big and the lines thinner; the golden lines are short and thin; the names are gone, because they lay over the neighbours. Tried without golden lines too: the order of the chain gets lost (`docs/previews/amino-acids/compare.png`, right side).
- **The game saves right after each join.** Before, it saved every 5 seconds and when the page closes.
- **Knocking out an atom leaves only real molecules.** If no real molecule is possible, the player is only pushed.
- **Amino acids in the water are saved**, because they are rare. They swim in again after the game opens. Atoms are still new each time.
- **Valine joins the chain ready-made.** It is too big to be built atom by atom.

## Warnings
- After the tenth amino acid the way stops: the organelle is not built, and its types are open (Q-02).
- The first amino acid in the water can take a while: a pair of atoms becomes one rarely (1 in 400 a second).
- The word "Protein" appears over a long chain for a moment and is hard to read there.
- Not checked: Safari, Firefox, a real graphics card, a real person playing the whole chain.

- Once, on a very busy machine, a reload lost the last join (9 instead of 10). It did not happen again in 16 tries, so the cause is not proven. Saving after each join should prevent it.

## Performance
- Build: 263 KB gzip of 350.

## Checks
- Price, store and income are the numbers of 06 — pass
- 300 tries follow the shown chance; a failed try gives half back — pass
- 400 meetings before the amino acid: about 25% lose an atom — pass
- Bot, half of the sparks, from the amino acid to ten: 13 games, 5.2–9.4 hours, 7.2 on average. The document says 6.6, and luck moves it by about 2. No numbers were changed.
- Browser: a try with a real mouse, the card, a chain of ten in a corner, the save — pass
- Screenshots: `docs/previews/amino-acids/`

## Owner's play test
- 2026-12-25: approved («Так, зливай»).
