// input.js — turning the dial by hand: drag a ring, or nudge it with the
// arrow keys. The ring follows the hand at a gentle pace — a fast flick
// never spins it; the drag is eased, so the piece always turns slowly.

import { angleDistance } from './puzzle.js';

/** The fastest a ring may turn while dragged, in radians per second. */
const MAX_TURN_RATE = 1.1;
/** How far from a ring's circle a pointer may grab it, in pixels. */
const GRAB_TOLERANCE = 42;

export function makeInput(canvas, renderer, puzzle, onTurned) {
  let dragging = null; // { ring, lastAngle }
  let selectedRing = 0;

  function pointerAngle(event) {
    const centre = renderer.centre();
    return Math.atan2(event.clientY - centre.y, event.clientX - centre.x);
  }

  function nearestRing(event) {
    const centre = renderer.centre();
    const dx = event.clientX - centre.x;
    const dy = event.clientY - centre.y;
    const distance = Math.hypot(dx, dy);
    const radii = renderer.radii();
    let best = -1;
    let bestGap = Infinity;
    radii.forEach((radius, index) => {
      const gap = Math.abs(distance - radius);
      if (gap < bestGap) {
        bestGap = gap;
        best = index;
      }
    });
    return bestGap <= GRAB_TOLERANCE ? best : -1;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const ring = nearestRing(event);
    if (ring === -1) return;
    selectedRing = ring;
    dragging = { ring, lastAngle: pointerAngle(event) };
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const now = pointerAngle(event);
    let delta = angleDistance(dragging.lastAngle, now);
    // Cap the turn rate: the ring eases after the hand, never whirls.
    const maxDelta = MAX_TURN_RATE / 60;
    delta = Math.max(-maxDelta, Math.min(maxDelta, delta));
    dragging.lastAngle = now;
    puzzle.turn(dragging.ring, delta);
    onTurned();
  });

  function endDrag() {
    dragging = null;
    onTurned();
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      puzzle.turn(selectedRing, direction * 0.06);
      onTurned();
    } else if (event.key === '1' || event.key === '2' || event.key === '3') {
      selectedRing = Number(event.key) - 1;
    } else if (event.key === 'Tab') {
      selectedRing = (selectedRing + 1) % 3;
    }
  });

  return {
    get selectedRing() {
      return selectedRing;
    },
  };
}
