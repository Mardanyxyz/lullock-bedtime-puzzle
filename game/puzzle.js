// puzzle.js — the slow moon dial: three rings, one moon each.
// A ring turns only as fast as the hand moves it, and it settles when its
// moon rests at the top. Nothing here is timed, scored or failed.

export const RING_COUNT = 3;
/** How close, in degrees, a moon must be to the top before it settles. */
export const SETTLE_WINDOW_DEG = 7;
/** The top of the dial, in radians, where a moon comes to rest. */
export const TOP_ANGLE = -Math.PI / 2;

/** Where each ring begins, in degrees away from the top. Fixed, so every
    session opens the same and a tired player always knows the shape of it. */
const START_OFFSETS_DEG = [138, -96, 74];

/** One ring: its angle, its target, whether it has settled. */
export function makeRing(index) {
  return {
    index,
    angle: (START_OFFSETS_DEG[index] * Math.PI) / 180,
    target: TOP_ANGLE,
    settled: false,
    /** How far, in radians, the ring still has to travel. */
    remaining() {
      return angleDistance(this.angle, this.target);
    },
  };
}

/** The whole puzzle: three rings and how many moons have come to rest. */
export function makePuzzle() {
  const rings = [makeRing(0), makeRing(1), makeRing(2)];
  return {
    rings,
    settledCount() {
      return rings.filter((ring) => ring.settled).length;
    },
    done() {
      return rings.every((ring) => ring.settled);
    },
    /** Turn one ring by `delta` radians, gently: a settled ring never moves. */
    turn(index, delta) {
      const ring = rings[index];
      if (ring.settled) return;
      ring.angle = wrapAngle(ring.angle + delta);
    },
    /**
     * Set a ring's angle outright (used by the screenshot scenes, which show
     * the real puzzle at a chosen moment, never a faked frame).
     */
    place(index, angleDeg) {
      rings[index].angle = (angleDeg * Math.PI) / 180;
    },
    /**
     * Settle any ring whose moon now rests at the top. Returns the rings
     * that settled on this call, so the caller can chime and dim for each.
     */
    settleResting() {
      const settled = [];
      for (const ring of rings) {
        if (!ring.settled && Math.abs(ring.remaining()) <= (SETTLE_WINDOW_DEG * Math.PI) / 180) {
          ring.settled = true;
          ring.angle = ring.target;
          settled.push(ring);
        }
      }
      return settled;
    },
    reset() {
      for (const ring of rings) {
        ring.angle = (START_OFFSETS_DEG[ring.index] * Math.PI) / 180;
        ring.settled = false;
      }
    },
  };
}

/** Shortest signed distance between two angles, in radians. */
export function angleDistance(from, to) {
  let d = wrapAngle(to - from);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

/** Wrap an angle into [0, 2π). */
export function wrapAngle(angle) {
  const twoPi = 2 * Math.PI;
  return ((angle % twoPi) + twoPi) % twoPi;
}
