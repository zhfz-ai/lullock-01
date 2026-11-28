// The sound of Lullock: a soft generative pad that never repeats a bar, and a
// single quiet chime each time a bead settles. Everything is synthesised with
// WebAudio at run time; there are no sound files. The pad's volume follows the
// session's dimming, so the room gets quieter as the night deepens.
import { CHIME_FREQUENCIES, VOLUME_END, VOLUME_START } from './config.js';

/** A slow chord that drifts: two low sines and a fifth that fades in and out. */
const PAD_FREQUENCIES = [110.0, 164.81, 220.0];

export function createAudio() {
  let context = null;
  let master = null;
  let padOscillators = [];
  let muted = false;
  let progress = 0;

  function ensure() {
    if (context) return true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.connect(master);
    padOscillators = PAD_FREQUENCIES.map((frequency, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = index === 2 ? 'triangle' : 'sine';
      oscillator.frequency.value = frequency;
      oscillator.detune.value = index === 1 ? 4 : -3;
      const gain = context.createGain();
      gain.gain.value = index === 2 ? 0.05 : 0.12;
      oscillator.connect(gain);
      gain.connect(filter);
      oscillator.start();
      return { oscillator, gain };
    });
    // A slow swell, so the pad breathes on its own over about a minute.
    const lfo = context.createOscillator();
    lfo.frequency.value = 1 / 47;
    const lfoGain = context.createGain();
    lfoGain.gain.value = 0.04;
    lfo.connect(lfoGain);
    lfoGain.connect(padOscillators[1].gain.gain);
    lfo.start();
    return true;
  }

  function targetVolume() {
    if (muted) return 0;
    return VOLUME_START + (VOLUME_END - VOLUME_START) * progress;
  }

  return {
    /** Start the pad. Call from a user gesture, so the browser allows sound. */
    start() {
      if (!ensure()) return;
      if (context.state === 'suspended') void context.resume();
      master.gain.setTargetAtTime(targetVolume(), context.currentTime, 1.5);
    },
    /** The session dimmed further: let the pad follow, over a few slow seconds. */
    setProgress(value) {
      progress = Math.max(0, Math.min(1, value));
      if (!context || !master) return;
      master.gain.setTargetAtTime(targetVolume(), context.currentTime, 2.0);
    },
    /** One soft chime for a settled bead; later beads chime a little quieter. */
    chime(noteIndex) {
      if (!ensure() || muted) return;
      const frequency = CHIME_FREQUENCIES[noteIndex % CHIME_FREQUENCIES.length];
      const now = context.currentTime;
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const gain = context.createGain();
      const peak = 0.16 * (1 - 0.3 * progress);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start(now);
      oscillator.stop(now + 3);
      // A faint octave shimmer, a breath later, so the note feels round.
      const shimmer = context.createOscillator();
      shimmer.type = 'sine';
      shimmer.frequency.value = frequency * 2;
      const shimmerGain = context.createGain();
      shimmerGain.gain.setValueAtTime(0, now + 0.12);
      shimmerGain.gain.linearRampToValueAtTime(peak * 0.25, now + 0.18);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(master);
      shimmer.start(now + 0.12);
      shimmer.stop(now + 2.4);
    },
    toggleMute() {
      muted = !muted;
      if (context && master) master.gain.setTargetAtTime(targetVolume(), context.currentTime, 0.4);
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
