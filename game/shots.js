// shots.js — the screenshot scenes, staged from the real puzzle.
// Each scene sets the puzzle to a genuine moment of a session (the same
// settle and dim rules as play, just placed there), then draws one frame.
// ?shot=start  — the bright opening, no moon at rest.
// ?shot=play   — one moon rests, the scene a little dimmer and quieter.
// ?shot=dim    — two moons rest, the night nearly down.
// ?shot=breath — all three rest, the breathing cue closing the session.

export function stageShot(name, puzzle, dim, sound) {
  puzzle.reset();
  dim.reset();
  sound.reset();
  if (name === 'play') {
    puzzle.place(0, -90);
    puzzle.settleResting();
    dim.aimAt(1);
    sound.aimAt(1);
    return { phase: 'play', settled: 1 };
  }
  if (name === 'dim') {
    puzzle.place(0, -90);
    puzzle.place(1, -90);
    puzzle.settleResting();
    dim.aimAt(2);
    sound.aimAt(2);
    return { phase: 'play', settled: 2 };
  }
  if (name === 'breath') {
    puzzle.place(0, -90);
    puzzle.place(1, -90);
    puzzle.place(2, -90);
    puzzle.settleResting();
    dim.aimAt(3);
    sound.aimAt(3);
    return { phase: 'breath', settled: 3 };
  }
  return { phase: 'play', settled: 0 };
}
