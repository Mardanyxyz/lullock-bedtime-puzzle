// dim.js — the night settling over the scene, a little at a time.
// Dimming is always a slow fade: the veil's opacity eases toward its goal
// over seconds, so the light never jumps.

/** Veil opacity when the session opens, and after each moon rests. */
export const DIM_STOPS = [0.0, 0.24, 0.48, 0.72];
/** How quickly the veil closes the gap to its goal, per second. */
const EASE_RATE = 0.45;

export function makeDim(veilElement) {
  let current = 0;
  let goal = 0;
  return {
    /** The veil's present opacity, 0 (bright opening) to 1 (near dark). */
    get level() {
      return current;
    },
    /** Aim the veil at the stop for `settledCount` resting moons. */
    aimAt(settledCount) {
      goal = DIM_STOPS[Math.min(settledCount, DIM_STOPS.length - 1)];
    },
    /** Ease the veil toward its goal by `dt` seconds. */
    step(dt) {
      const gap = goal - current;
      if (Math.abs(gap) < 0.001) {
        current = goal;
      } else {
        current += gap * Math.min(1, EASE_RATE * dt);
      }
      veilElement.style.opacity = current.toFixed(3);
    },
    reset() {
      current = 0;
      goal = 0;
      veilElement.style.opacity = '0';
    },
  };
}
