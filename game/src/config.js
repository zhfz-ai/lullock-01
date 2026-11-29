// Lullock's constants: the ring, its beads and notches, the dimming curve,
// the breathing cue, and the dusk palette that deepens into night.
export const TAU = Math.PI * 2;

export const STEP = 1 / 60;

/** The eight beads, in the order they settle as the dial turns. */
export const BEADS = [
  { name: 'ember', glyph: 'ember', hue: '#e8a87c', note: 0 },
  { name: 'pearl', glyph: 'pearl', hue: '#f2e8d5', note: 1 },
  { name: 'rose', glyph: 'rose', hue: '#e59aa8', note: 2 },
  { name: 'lilac', glyph: 'lilac', hue: '#b9a7e8', note: 3 },
  { name: 'sky', glyph: 'sky', hue: '#9ec4e8', note: 4 },
  { name: 'aqua', glyph: 'aqua', hue: '#8fd0c2', note: 5 },
  { name: 'mint', glyph: 'mint', hue: '#a8d8a0', note: 6 },
  { name: 'gold', glyph: 'gold', hue: '#e8cf8a', note: 7 },
];

/** World angle (degrees, clockwise from east) of each bead's matching notch. */
export const NOTCH_ANGLES = [8, 57, 101, 152, 196, 247, 293, 338];

/** Angle (degrees) of each bead on the dial itself. The beads sit in a
 *  scrambled order around the dial, so each one meets its notch at a different
 *  turn of the dial — a slow sweep settles them one by one, never all at once. */
export const BEAD_DIAL_ANGLES = [83, 0, 131, 307, 38, 161, 266, 213];

/** Dial rotation (degrees) at which each bead meets its notch: notch minus
 *  dial angle. Spread from -155 to 158, at least 29 degrees apart, so the
 *  beads settle in turn as the player sweeps the dial from end to end. */
export const SETTLE_ROTATIONS = [-75, 57, -30, -155, 158, 86, 27, 125];

/** How far the dial turns, each way, in degrees. */
export const DIAL_LIMIT = 165;
/** Turn slower than this (deg/s) to let a bead settle; faster and it slips past. */
export const SETTLE_MAX_SPEED = 30;
/** Within this many degrees of its notch, a bead can settle. */
export const SETTLE_WINDOW = 5;
/** Keyboard turning speed, degrees per second: deliberately unhurried. */
export const KEY_TURN_SPEED = 14;
/** Drag is damped: the dial follows the hand at a third of its speed. */
export const DRAG_FOLLOW = 0.35;
/** Seconds a settling bead takes to drift from the dial into its notch. */
export const SETTLE_ANIM_SECONDS = 0.9;
/** Seconds of stillness after the last bead settles before the breathing cue. */
export const CONSTELLATION_PAUSE = 2.5;

/** Breathing cue: four slow breaths, in for 4 s, out for 6 s. */
export const BREATHS = 4;
export const INHALE_SECONDS = 4;
export const EXHALE_SECONDS = 6;

/** Pentatonic chime notes, one per settled bead, low to high. */
export const CHIME_FREQUENCIES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/** How much of the light is left when every bead has settled. */
export const DIM_END = 0.55;
/** Ambient volume at the start and at the end of the session. */
export const VOLUME_START = 0.5;
export const VOLUME_END = 0.12;

export const PALETTE = {
  duskTop: [58, 48, 96],
  duskBottom: [122, 82, 110],
  nightTop: [16, 16, 38],
  nightBottom: [30, 24, 58],
  horizon: [232, 168, 124],
  moon: '#f5e9c8',
  text: '#f0e6d2',
  textDim: '#c9bda6',
  hint: '#b8a98f',
  hillsFar: [74, 58, 102],
  hillsFarNight: [22, 20, 44],
  hillsNear: [58, 44, 84],
  hillsNearNight: [16, 14, 34],
  house: [46, 36, 70],
  houseNight: [14, 12, 30],
};
