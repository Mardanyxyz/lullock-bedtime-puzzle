// sound.js — soft tones only, made by WebAudio, no audio files.
// A low pad hums underneath the session; each resting moon answers with a
// single gentle chime. The volume follows the dimming: quieter as the night
// deepens, never a sudden cut.

/** Pad volume at the bright opening, and after each moon rests. */
export const VOLUME_STOPS = [0.16, 0.12, 0.08, 0.045];

export function makeSound() {
  let context = null;
  let padGain = null;
  let padOscillators = [];
  let enabled = false;
  let volume = VOLUME_STOPS[0];
  let volumeGoal = VOLUME_STOPS[0];

  function ensureContext() {
    if (context) return context;
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    padGain = context.createGain();
    padGain.gain.value = 0;
    padGain.connect(context.destination);
    // Two slow sines a fifth apart, through a soft low-pass: the night's hum.
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(padGain);
    for (const freq of [110, 164.81]) {
      const osc = context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start();
      padOscillators.push(osc);
    }
    return context;
  }

  return {
    get enabled() {
      return enabled;
    },
    /** Turn the sound on (from a user gesture) or off. */
    setEnabled(on) {
      enabled = on;
      if (!on) {
        if (padGain && context) padGain.gain.setTargetAtTime(0, context.currentTime, 0.8);
        return;
      }
      const ctx = ensureContext();
      if (!ctx) return;
      void ctx.resume();
      padGain.gain.setTargetAtTime(volume, ctx.currentTime, 1.2);
    },
    /** Aim the pad at the volume for `settledCount` resting moons. */
    aimAt(settledCount) {
      volumeGoal = VOLUME_STOPS[Math.min(settledCount, VOLUME_STOPS.length - 1)];
      if (enabled && padGain && context) {
        padGain.gain.setTargetAtTime(volumeGoal, context.currentTime, 2.0);
      }
      volume = volumeGoal;
    },
    /** One soft chime when a moon rests: a low E, then its fifth, fading out. */
    chime() {
      if (!enabled) return;
      const ctx = ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [329.63, 493.88].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, now + i * 0.35);
        gain.gain.linearRampToValueAtTime(0.14, now + i * 0.35 + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.35 + 2.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.35);
        osc.stop(now + i * 0.35 + 2.8);
      });
    },
    /** A breath of air for the breathing cue: filtered noise, barely there. */
    hush() {
      if (!enabled) return;
      const ctx = ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * 0.12;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 500;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 1.5);
      gain.gain.linearRampToValueAtTime(0.0001, now + 9.5);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + 10);
    },
    reset() {
      volume = VOLUME_STOPS[0];
      volumeGoal = VOLUME_STOPS[0];
      if (enabled && padGain && context) {
        padGain.gain.setTargetAtTime(volume, context.currentTime, 1.0);
      }
    },
  };
}
