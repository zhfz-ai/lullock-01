// The screenshot scenes behind ?shot=start|settling|night|breathe. Each one
// stages the real puzzle state — settled beads, dial rotation, breathing phase —
// and paints it at a fixed moment, so the frame is what the session really
// looks like at that point and the same seed always gives the same frame.
import { SCREEN_BREATHE, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Fixed clock for screenshots, so star twinkle and the breath ring hold still. */
const SHOT_TIME = 6.0;

export function stageShot(name, puzzle) {
  if (name === 'settling') {
    puzzle.stage(4, 40);
    puzzle.state.phase = 'play';
    return { screen: SCREEN_PLAY, time: SHOT_TIME };
  }
  if (name === 'night') {
    puzzle.stage(7, 140);
    puzzle.state.phase = 'play';
    return { screen: SCREEN_PLAY, time: SHOT_TIME };
  }
  if (name === 'breathe') {
    puzzle.stage(8, 152);
    puzzle.state.phase = 'breathe';
    puzzle.state.breathIndex = 0;
    puzzle.state.breathTime = 2.0;
    return { screen: SCREEN_BREATHE, time: SHOT_TIME };
  }
  if (name === 'goodnight') {
    puzzle.stage(8, 152);
    puzzle.state.phase = 'goodnight';
    return { screen: SCREEN_GOODNIGHT, time: SHOT_TIME };
  }
  puzzle.stage(0, -165);
  puzzle.state.phase = 'play';
  return { screen: SCREEN_TITLE, time: SHOT_TIME };
}
