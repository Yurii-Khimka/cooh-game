# 04 — Combat and Adaptation

Fights start at the **cell**. An organelle is an "organ" inside a cell. It does not live alone, so it does not fight.

## The fight
- **Automatic.** The result is calculated from the parameters plus a little luck. Strength against Defence; Evasion gives a chance to miss. The player presses nothing during a fight.
- **Asynchronous.** You attack a saved snapshot of another creature, even when its owner is offline.
- **Both ways.** Others can attack the player. The player picks a target among the neighbours in the sector.

## After the fight
- **Losing is not death.** The loser keeps almost no energy, is pushed into the next sector and recovers there.
- **Energy moves, it is not created.** The winner takes part of the loser's energy. How much: `06_ENERGY_MATH.md`.
- **Adaptation.** The creature improves a little in the parameter where the rival was strongest. The gain is very small, about **0.01 per fight**, so that it builds up over years of play, not in one evening. The exact value and a possible limit are open (`09_OPEN_QUESTIONS.md` → Q-04).

## NPC rivals
In v0.1 cells fight NPCs. The game controls them, and their strength adjusts to the player.

## Not in the game
**Viruses and immunity are removed.** Do not bring them back.
