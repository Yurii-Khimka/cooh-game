# 04 — Combat and Adaptation

**There are no fights in v0.1.** They come later, between **organisms**. But the rules are laid down now, so that every organism already has the right parameters.


> **Out of date since 2026-12-26 (D-48).** There will be no fights as such. Creatures meet, share the energy of one screen and push each other away; energy and luck decide. The new rules are not written yet: `09_OPEN_QUESTIONS.md` → Q-15. Do not build from this page.

## Decided
- **Automatic.** The result comes from the **parameters plus luck**. The player does not attack, defend or press anything.
- **Asynchronous.** You fight a saved copy of another organism, even when its owner is offline.
- **Losing is not death.** The loser is left with almost no energy and recovers. An organism is never lost from the collection.
- **Energy moves, it is not created.** The winner takes part of the loser's energy (`06_ENERGY_MATH.md`).
- **Adaptation.** After a fight the organism improves a little in the parameter where the rival was strongest: about **0.01 per fight**. The exact value and a possible limit: `09_OPEN_QUESTIONS.md` → Q-04.

## How the result is calculated
For the first version of the code. Balanced with a simulation on 2026-12-25.

```
life         = 100 + 4 × Energy
hit misses   with the chance  Evasion / (Evasion + 40)
damage       = 25 × (Strength + 60) / (rival's Defence + 40) × luck
luck         = random from 0.7 to 1.3
each round   both hit, then both get back 0.4 × Regeneration of life
end          when a life reaches 0, or after 20 rounds; the bigger share of life wins
```

| Organism against random rivals | Wins |
|---|---|
| Energy at the maximum | 49% |
| Strength at the maximum | 42% |
| Defence at the maximum | 48% |
| Regeneration at the maximum | 50% |
| Evasion at the maximum | 45% |
| All equal | 52% |

Random organisms win between 38% and 60%. So nobody is lucky or unlucky from birth, and there is no "best" build.

The fight is one plain function: two genomes and a seed for luck in, the result out. The server runs it. Mutability is not used yet.

## Not in the game
**Viruses and immunity are removed.** Do not bring them back.
