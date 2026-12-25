# Result — meeting molecules
_Date: 2026-12-25_

## Done
All four steps of the plan, and the fix for the amino acids.

## Decisions Made
- **An amino acid knocks out an atom only when the player steers into it, 10%** (D-36). It was 25% at every touch.
- **A new molecule comes about every 8 minutes** (D-36). The prototype's number made the first stage half an hour long.
- **Only real molecules swim in the water**, stable ones of 3 to 5 atoms. The prototype had random sets.
- **Defence is shown next to the income** from the first meeting on. It has no use yet except in meetings.

## Warnings
- **The mistake was live** from the merge of 1.11 until this task is merged. In 1.11 the time was measured only after the first amino acid, not before it.
- The energy of molecules grows with the time of play, so later they are almost always stronger than the player and only hook.
- "Protein" and "Molecule" still appear over things in the water for a moment.
- Not checked: Safari, Firefox, a real graphics card.

## Performance
- Build: 266 KB gzip of 350.

## Checks
- Hours to the first amino acid (a bot, half of the sparks, never steps aside): before the fix 12.7 on average, 5 of 6 games not finished in 15 hours; after it 1.7–1.8 — pass
- A new test plays the whole way to the amino acid, so this cannot come back unseen — pass
- 400 meetings: 3–7 seconds, +3 energy a second, defence +1, about 30% give an atom and 20% fall apart, no atom is lost — pass
- 600 meetings with a weaker molecule: about 10% absorbed — pass
- Browser: the card, the hook with a real mouse, the bubble, defence after a reload — pass
- Screenshots: `docs/previews/meeting-molecules/`

## Owner's play test
- 2026-12-25: approved («Так, зливай»).
