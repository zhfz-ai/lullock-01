// The puzzle itself: one dial carrying eight star-beads, turned slowly by the
// player, each bead settling into its matching notch when the dial passes it
// gently. A bead that rushes past its notch slips by and waits for a slower
// pass. No score, no timer, no fail state: settling is the whole game, and
// each settled bead dims the scene and quiets the sound a little further.
import {
  BEAD_DIAL_ANGLES,
  BEADS,
  BREATHS,
  CONSTELLATION_PAUSE,
  DIAL_LIMIT,
  EXHALE_SECONDS,
  INHALE_SECONDS,
  NOTCH_ANGLES,
  SETTLE_ANIM_SECONDS,
  SETTLE_MAX_SPEED,
  SETTLE_ROTATIONS,
  SETTLE_WINDOW,
} from './config.js';

const DEG = Math.PI / 180;

export function wrapDegrees(value) {
  let wrapped = value % 360;
  if (wrapped > 180) wrapped -= 360;
  if (wrapped < -180) wrapped += 360;
  return wrapped;
}

export function createPuzzle() {
  const state = {
    /** Dial rotation in degrees, clamped to ±DIAL_LIMIT. */
    rotation: -DIAL_LIMIT,
    /** Smoothed turning speed in degrees per second, for the slip rule. */
    speed: 0,
    /** Per bead: 'dial' | 'settling' | 'settled'. */
    beadStates: BEADS.map(() => 'dial'),
    /** Per bead: 0..1 progress of the drift from dial to notch. */
    settleProgress: BEADS.map(() => 0),
    settledCount: 0,
    /** The last bead settled while the dial was moving too fast. */
    slipped: false,
    /** Seconds since the last bead settled. */
    sinceSettle: 0,
    /** 'play' | 'constellation' | 'breathe' | 'goodnight'. */
    phase: 'play',
    /** Breathing cue: which breath (0-based) and seconds into it. */
    breathIndex: 0,
    breathTime: 0,
    /** True once the player has turned the dial at all. */
    hasTurned: false,
  };

  function beadDialAngle(index) {
    return BEAD_DIAL_ANGLES[index];
  }

  /** Where bead `index` sits right now, as a world angle in degrees. */
  function beadAngle(index) {
    const settled = state.beadStates[index];
    if (settled === 'settled') return NOTCH_ANGLES[index];
    if (settled === 'settling') {
      const t = state.settleProgress[index];
      const eased = t * t * (3 - 2 * t);
      return beadDialAngle(index) + state.rotation + wrapDegrees(NOTCH_ANGLES[index] - (beadDialAngle(index) + state.rotation)) * eased;
    }
    return beadDialAngle(index) + state.rotation;
  }

  function settle(index) {
    state.beadStates[index] = 'settling';
    state.settleProgress[index] = 0;
  }

  function checkSettles(onSettle) {
    for (let index = 0; index < BEADS.length; index += 1) {
      if (state.beadStates[index] !== 'dial') continue;
      const gap = Math.abs(wrapDegrees(state.rotation - SETTLE_ROTATIONS[index]));
      if (gap > SETTLE_WINDOW) continue;
      if (Math.abs(state.speed) > SETTLE_MAX_SPEED) {
        state.slipped = true;
        continue;
      }
      settle(index);
      if (onSettle) onSettle(index);
    }
  }

  return {
    state,
    beadAngle,
    beadDialAngle,
    reset() {
      state.rotation = -DIAL_LIMIT;
      state.speed = 0;
      state.beadStates = BEADS.map(() => 'dial');
      state.settleProgress = BEADS.map(() => 0);
      state.settledCount = 0;
      state.slipped = false;
      state.sinceSettle = 0;
      state.phase = 'play';
      state.breathIndex = 0;
      state.breathTime = 0;
      state.hasTurned = false;
    },
    /** Turn the dial by `delta` degrees this frame; `dt` in seconds. */
    turn(delta, dt, onSettle) {
      if (state.phase !== 'play') return;
      if (delta !== 0) state.hasTurned = true;
      const target = Math.max(-DIAL_LIMIT, Math.min(DIAL_LIMIT, state.rotation + delta));
      const moved = target - state.rotation;
      state.rotation = target;
      const instant = dt > 0 ? moved / dt : 0;
      state.speed = state.speed * 0.8 + instant * 0.2;
      state.sinceSettle += dt;
      checkSettles(onSettle);
    },
    /** Advance settling animations and the closing phases. */
    step(dt, onAllSettled) {
      for (let index = 0; index < BEADS.length; index += 1) {
        if (state.beadStates[index] !== 'settling') continue;
        state.settleProgress[index] += dt / SETTLE_ANIM_SECONDS;
        if (state.settleProgress[index] >= 1) {
          state.settleProgress[index] = 1;
          state.beadStates[index] = 'settled';
          state.settledCount += 1;
          state.sinceSettle = 0;
          state.slipped = false;
        }
      }
      if (state.phase === 'play' && state.settledCount === BEADS.length) {
        state.phase = 'constellation';
        state.sinceSettle = 0;
        if (onAllSettled) onAllSettled();
      }
      if (state.phase === 'constellation') {
        state.sinceSettle += dt;
        if (state.sinceSettle >= CONSTELLATION_PAUSE) {
          state.phase = 'breathe';
          state.breathIndex = 0;
          state.breathTime = 0;
        }
      }
      if (state.phase === 'breathe') {
        state.breathTime += dt;
        const breathLength = INHALE_SECONDS + EXHALE_SECONDS;
        if (state.breathTime >= breathLength) {
          state.breathTime -= breathLength;
          state.breathIndex += 1;
          if (state.breathIndex >= BREATHS) {
            state.phase = 'goodnight';
          }
        }
      }
    },
    /** 0..1: how far the night has deepened. */
    progress() {
      return state.settledCount / BEADS.length;
    },
    /** 1..0: how much light is left. */
    light() {
      return 1 - 0.45 * this.progress();
    },
    /** Breathing cue: 'in' or 'out', and 0..1 through that half of the breath. */
    breath() {
      if (state.breathTime < INHALE_SECONDS) {
        return { direction: 'in', t: state.breathTime / INHALE_SECONDS };
      }
      return {
        direction: 'out',
        t: (state.breathTime - INHALE_SECONDS) / EXHALE_SECONDS,
      };
    },
    /** Stage a scene for a screenshot: settle `count` beads at once, no motion.
     *  Beads settle in dial-turn order (by their settle rotation), as in play. */
    stage(count, rotation) {
      this.reset();
      const order = BEADS.map((_, index) => index).sort(
        (a, b) => SETTLE_ROTATIONS[a] - SETTLE_ROTATIONS[b],
      );
      for (let rank = 0; rank < count && rank < BEADS.length; rank += 1) {
        const index = order[rank];
        state.beadStates[index] = 'settled';
        state.settleProgress[index] = 1;
      }
      state.settledCount = Math.min(count, BEADS.length);
      state.rotation = rotation;
      state.hasTurned = count > 0;
    },
  };
}
