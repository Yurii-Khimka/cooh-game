# Result — sound
_Date: 2026-12-25_

## Done
All three steps of the plan.

## Decisions Made
- **One sound at a time.** The prototype played everything at once.
- **No sound files.** The browser makes the tones and the water, so the game stays small (+1 KB).
- **The sound of water** is new. The documents name it only for the first minute of a new player; here it is always on, very quiet.
- "Start again" does not change the sound button.

## Warnings
- **Nobody has listened to it yet.** The agent can measure sound but not hear it. The owner's ears decide, above all about the water.
- Not checked: Safari, Firefox.

## Performance
- Build: 267 KB gzip of 350.

## Checks
- Loudness, where 1 is the loudest possible: tones 0.04–0.20 at the peak, water 0.05; no clicks at the start or the end — pass
- Silent before the first click; sound off means no tones; the choice stays after a reload — pass
- The four buttons fit at 1280, 603 and 390 pixels — pass
- Screenshot: `docs/previews/sound/button.png`

## Owner's play test
- 2026-12-25: approved («Так, зливай»).
