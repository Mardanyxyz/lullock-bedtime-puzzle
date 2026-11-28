// main.js — Lullock's session: one slow moon dial, three moons to rest.
// Each resting moon dims the scene and quiets the sound a little more;
// when the third rests, a short breathing cue closes the session.
// No score, no timer, no fail state — the session ends when the player
// is ready, and the night is already dark.

import { makePuzzle } from './puzzle.js';
import { makeDim } from './dim.js';
import { makeSound } from './sound.js';
import { makeBreath } from './breath.js';
import { makeRenderer } from './render.js';
import { makeInput } from './input.js';
import { stageShot } from './shots.js';

const WHISPERS = [
  'Turn the dial slowly. Rest each moon at the top, and the night will dim around you.',
  'The first moon rests. The room grows a little darker, a little quieter.',
  'Two moons rest now. Almost there — let the last one come when it comes.',
  'The third moon rests. The dial is still. Now, just breathe.',
];

const canvas = document.getElementById('dial');
const stage = document.getElementById('stage');
const whisper = document.getElementById('whisper');
const moonsList = document.getElementById('moons');
const statusLine = document.getElementById('status');
const breathBox = document.getElementById('breath');
const breathCircle = document.getElementById('breath-circle');
const breathWord = document.getElementById('breath-word');
const breathCount = document.getElementById('breath-count');
const goodnight = document.getElementById('goodnight');
const againButton = document.getElementById('again');
const soundButton = document.getElementById('sound');

const puzzle = makePuzzle();
const dim = makeDim(document.getElementById('veil'));
const sound = makeSound();
const renderer = makeRenderer(canvas);

let phase = 'play'; // 'play' | 'breath' | 'done'
let lastTime = performance.now();

const breath = makeBreath(breathCircle, breathWord, breathCount, () => {
  phase = 'done';
  breathBox.hidden = true;
  goodnight.hidden = false;
  againButton.hidden = false;
  whisper.textContent = 'The session is done. Sleep well.';
  statusLine.textContent = 'Good night. The session is done.';
});

function refreshPanel() {
  const settled = puzzle.settledCount();
  whisper.textContent = WHISPERS[settled];
  [...moonsList.children].forEach((item, index) => {
    item.classList.toggle('resting', puzzle.rings[index].settled);
  });
  stage.classList.toggle('dimmed', settled >= 2);
}

/** After any turn: settle moons that rest, dim and quiet for each one. */
function onTurned() {
  if (phase !== 'play') return;
  const newlySettled = puzzle.settleResting();
  if (newlySettled.length > 0) {
    const settled = puzzle.settledCount();
    dim.aimAt(settled);
    sound.aimAt(settled);
    sound.chime();
    refreshPanel();
    statusLine.textContent =
      settled === 3
        ? 'The third moon rests. The breathing cue begins.'
        : `A moon rests. ${3 - settled} to go.`;
    if (puzzle.done()) {
      phase = 'breath';
      setTimeout(() => {
        breathBox.hidden = false;
        breath.start();
        sound.hush();
      }, 1400);
    }
  }
}

makeInput(canvas, renderer, puzzle, onTurned);

soundButton.addEventListener('click', () => {
  const on = !sound.enabled;
  sound.setEnabled(on);
  soundButton.textContent = on ? 'sound: on' : 'sound: off';
  soundButton.setAttribute('aria-pressed', String(on));
});

againButton.addEventListener('click', () => {
  puzzle.reset();
  dim.reset();
  sound.reset();
  breath.reset();
  breathBox.hidden = true;
  goodnight.hidden = true;
  againButton.hidden = true;
  phase = 'play';
  refreshPanel();
  statusLine.textContent = 'A new session begins. Turn the dial slowly.';
});

window.addEventListener('resize', () => renderer.resize());

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  dim.step(dt);
  if (breath.running) breath.step(dt);
  renderer.draw(puzzle, dim.level, now / 1000);
  requestAnimationFrame(frame);
}

// A screenshot scene (?shot=start|play|dim|breath) stages the real puzzle
// at a moment of the session and lets the veil settle, so the frame shows
// the dimming exactly as play shows it.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  const staged = stageShot(shot, puzzle, dim, sound);
  phase = staged.phase;
  for (let i = 0; i < 400; i += 1) dim.step(0.05);
  refreshPanel();
  if (staged.phase === 'breath') {
    breathBox.hidden = false;
    breath.start();
    breath.step(2.0); // halfway through the first slow inhale
  }
  renderer.resize();
  renderer.draw(puzzle, dim.level, 2.0);
  // Keep the frame alive (stars twinkle, the breath circle breathes).
  requestAnimationFrame(frame);
} else {
  refreshPanel();
  renderer.resize();
  requestAnimationFrame(frame);
}
