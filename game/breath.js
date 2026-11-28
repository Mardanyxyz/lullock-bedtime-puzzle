// breath.js — the closing breathing cue: three slow breaths, in for four
// seconds and out for six, the circle swelling and easing back. Then the
// session is done, and the screen says good night.

export const INHALE_SECONDS = 4;
export const EXHALE_SECONDS = 6;
export const BREATHS = 3;

const WORDS = ['breathe in', 'breathe out'];
const ORDINALS = ['one', 'two', 'three'];

export function makeBreath(circleElement, wordElement, countElement, onDone) {
  let running = false;
  let elapsed = 0;
  let breathIndex = 0;
  let phase = 'in';
  let phaseElapsed = 0;

  function describe() {
    wordElement.textContent = WORDS[phase === 'in' ? 0 : 1];
    countElement.textContent = `breath ${ORDINALS[breathIndex]} of ${BREATHS}`;
  }

  return {
    get running() {
      return running;
    },
    start() {
      running = true;
      elapsed = 0;
      breathIndex = 0;
      phase = 'in';
      phaseElapsed = 0;
      describe();
    },
    /** Advance the cue by `dt` seconds; returns true when it finishes. */
    step(dt) {
      if (!running) return false;
      elapsed += dt;
      phaseElapsed += dt;
      const phaseLength = phase === 'in' ? INHALE_SECONDS : EXHALE_SECONDS;
      // The circle swells as the breath comes in and eases back as it leaves.
      const progress = Math.min(1, phaseElapsed / phaseLength);
      const eased = phase === 'in' ? 0.62 + 0.38 * progress : 1 - 0.38 * progress;
      circleElement.style.transform = `scale(${eased.toFixed(3)})`;
      if (phaseElapsed >= phaseLength) {
        phaseElapsed = 0;
        if (phase === 'in') {
          phase = 'out';
        } else {
          phase = 'in';
          breathIndex += 1;
          if (breathIndex >= BREATHS) {
            running = false;
            onDone();
            return true;
          }
        }
        describe();
      }
      return false;
    },
    reset() {
      running = false;
      elapsed = 0;
      breathIndex = 0;
      phase = 'in';
      phaseElapsed = 0;
      circleElement.style.transform = 'scale(0.62)';
      describe();
    },
  };
}
