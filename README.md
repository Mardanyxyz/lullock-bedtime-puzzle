# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Mardanyxyz/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Mardanyxyz/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable bedtime puzzle that runs in desktop Chrome
with no install and no network. One session is one slow rotating puzzle:
drag the three rings of a moon dial until each moon rests at the top. Every
resting moon dims the scene a little more and quiets the sound a little
more; when the third rests, a short breathing cue (in for 4 seconds, out
for 6, three breaths) closes the session, then a quiet "good night".

No score, no timer, no fail state, no fast action — a calm wind-down for
an adult who plays to switch off.

## How to open it

Serve `game/` with any static server and open `index.html`, for example:

```sh
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080 in desktop Chrome. Drag a ring, or use
the arrow keys (1/2/3 pick a ring). Sound is off until you turn it on;
it is soft WebAudio tones only, no audio files.

## Files

- `game/index.html` — the page
- `game/style.css` — the soft night palette
- `game/main.js` — the session: play, dim, breathe, done
- `game/puzzle.js` — the moon dial: three rings, settle at the top
- `game/render.js` — drawing the dial, stars and moons
- `game/dim.js` — the veil darkening, a little at a time
- `game/sound.js` — soft WebAudio tones, quieter as the night deepens
- `game/breath.js` — the closing breathing cue
- `game/input.js` — dragging and keyboard turning
- `game/shots.js` — the screenshot scenes, staged from the real puzzle
- `main.ts` — the hand-in program (copies `game/` + `screenshots/` and
  writes `dossier.json`)

Built for the [Lullock bounty on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
Licensed under the MIT License.
