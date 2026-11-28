// render.js — drawing the dial: a night sky, three softly glowing rings
// and a moon on each. The stars grow brighter as the veil falls, so the
// darkening scene stays readable and calm.

const RING_RADII = [0.42, 0.31, 0.2];
const RING_WIDTHS = [34, 28, 22];
const RING_COLOURS = ['#e6c98a', '#9db8d9', '#c9a3b8'];

/** A tiny seeded random, so the stars are the same every session. */
function seededRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

const STARS = (() => {
  const rand = seededRandom(20261128);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: rand(), y: rand(), r: 0.6 + rand() * 1.4, twinkle: rand() * Math.PI * 2 });
  }
  return stars;
})();

export function makeRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let scale = 1;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(width, height) / 2;
  }

  /** Draw one frame of `puzzle` at dim `level` (0 bright, 1 near dark). */
  function draw(puzzle, level, timeSeconds) {
    if (width === 0) resize();
    ctx.clearRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height / 2;

    // Stars: faint at the bright opening, clearer as the night deepens.
    const starAlpha = 0.12 + level * 0.75;
    for (const star of STARS) {
      const twinkle = 0.75 + 0.25 * Math.sin(timeSeconds * 0.6 + star.twinkle);
      ctx.globalAlpha = starAlpha * twinkle;
      ctx.fillStyle = '#e8e2d4';
      ctx.beginPath();
      ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // The notch at the top: where each moon comes to rest.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#e6c98a';
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(-7, -scale * 0.485);
    ctx.lineTo(7, -scale * 0.485);
    ctx.lineTo(0, -scale * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // A soft glow behind the dial, dimming with the scene.
    const glow = ctx.createRadialGradient(0, 0, scale * 0.1, 0, 0, scale * 0.52);
    glow.addColorStop(0, `rgba(230, 201, 138, ${0.14 - level * 0.08})`);
    glow.addColorStop(1, 'rgba(230, 201, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, scale * 0.52, 0, Math.PI * 2);
    ctx.fill();

    puzzle.rings.forEach((ring, index) => {
      const radius = RING_RADII[index] * scale;
      const lineWidth = RING_WIDTHS[index];
      const colour = RING_COLOURS[index];
      const ringAlpha = 1 - level * 0.25;

      // The ring itself, softly glowing: a broad faint band and a thin line.
      ctx.save();
      ctx.globalAlpha = ringAlpha;
      ctx.strokeStyle = colour;
      ctx.lineWidth = lineWidth;
      ctx.globalAlpha = ringAlpha * 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = ringAlpha * 0.95;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      // The moon on the ring, turned with it.
      ctx.save();
      ctx.rotate(ring.angle);
      ctx.translate(radius, 0);
      drawMoon(ctx, ring.settled ? 13 : 11, colour, ring.settled);
      ctx.restore();

      // A settled ring holds a thin gold line to the notch.
      if (ring.settled) {
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = '#e6c98a';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 6]);
        ctx.beginPath();
        ctx.moveTo(0, -radius);
        ctx.lineTo(0, -scale * 0.46);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    });

    // The still centre: a small sleeping moon.
    ctx.save();
    ctx.globalAlpha = 0.9 - level * 0.2;
    drawMoon(ctx, 16, '#e8e2d4', true);
    ctx.restore();

    ctx.restore();

    // Caption under the dial, readable at a glance in a screenshot.
    // It shrinks to fit the canvas, so it is never cut off at the edges.
    ctx.fillStyle = `rgba(232, 226, 212, ${0.9 - level * 0.25})`;
    ctx.textAlign = 'center';
    const resting = puzzle.settledCount();
    const caption = puzzle.done()
      ? 'the dial is still'
      : resting === 0
        ? 'three moons to rest'
        : resting === 1
          ? 'one moon rests'
          : 'two moons rest';
    let captionSize = 14;
    ctx.font = `italic ${captionSize}px Georgia, serif`;
    while (ctx.measureText(caption).width > width - 24 && captionSize > 10) {
      captionSize -= 1;
      ctx.font = `italic ${captionSize}px Georgia, serif`;
    }
    ctx.fillText(caption, cx, height - 14);
  }

  /** A small crescent moon, drawn by hand. */
  function drawMoon(context, radius, colour, glowing) {
    if (glowing) {
      context.shadowColor = colour;
      context.shadowBlur = 14;
    }
    context.fillStyle = colour;
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = 'rgba(13, 18, 32, 0.85)';
    context.beginPath();
    context.arc(radius * 0.45, -radius * 0.25, radius * 0.85, 0, Math.PI * 2);
    context.fill();
  }

  return {
    resize,
    draw,
    /** The dial's centre in page pixels, for pointer math. */
    centre() {
      const rect = canvas.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, scale };
    },
    radii() {
      return RING_RADII.map((r) => r * scale);
    },
  };
}
