// Boot and the one loop: input is read every frame, the puzzle advances in
// fixed 1/60 s steps, and the renderer paints what is there. The session moves
// through four screens — title, play, breathing cue, goodnight — and never
// hurries: the dial turns slowly, the sky dims bead by bead, and the sound
// quiets with it.
//
// ?seed=N fixes the sky. ?shot=start|settling|night|breathe (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createPuzzle } from './puzzle.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_RESTART, createInput } from './input.js';
import { createRenderer, makeStars, SCREEN_BREATHE, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const puzzle = createPuzzle();
const audio = createAudio();
const stars = makeStars(createRandom(seed), 90);
const renderer = createRenderer(canvas, stars);

let width = window.innerWidth;
let height = window.innerHeight;
let ratio = window.devicePixelRatio || 1;

function fit() {
  width = window.innerWidth;
  height = window.innerHeight;
  ratio = window.devicePixelRatio || 1;
  renderer.resize(width, height, ratio);
}
window.addEventListener('resize', fit);
fit();

function geometry() {
  return renderer.geometry(width, height);
}

function runShot(name) {
  const scene = stageShot(name, puzzle);
  let painted = 0;
  function paint() {
    renderer.draw(puzzle, scene.screen, width, height, scene.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, geometry);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();
  let elapsed = 0;
  let announcedSettled = 0;

  // Screen readers (and anyone watching the page's text) hear the screen
  // changes and each settled star.
  function announce(message) {
    status.textContent = message;
  }

  function begin() {
    puzzle.reset();
    announcedSettled = 0;
    screen = SCREEN_PLAY;
    audio.start();
    announce('Lullock. Turn the ring slowly and settle each star into its matching notch.');
  }

  function onSettle(index) {
    audio.chime(index);
    announce(`A star settles, ${puzzle.state.settledCount + 1} of 8. The night deepens a little.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_RESTART && screen !== SCREEN_TITLE) {
      begin();
      return;
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) begin();
      else if (screen === SCREEN_GOODNIGHT) begin();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    elapsed += dt;
    handleActions();
    if (screen === SCREEN_PLAY || screen === SCREEN_BREATHE || screen === SCREEN_GOODNIGHT) {
      accumulator += dt;
      while (accumulator >= STEP) {
        if (screen === SCREEN_PLAY) {
          puzzle.turn(input.turnDelta(STEP), STEP, onSettle);
          if (puzzle.state.settledCount !== announcedSettled) {
            announcedSettled = puzzle.state.settledCount;
            audio.setProgress(puzzle.progress());
          }
        }
        puzzle.step(STEP);
        accumulator -= STEP;
        if (puzzle.state.phase === 'breathe' && screen === SCREEN_PLAY) {
          screen = SCREEN_BREATHE;
          announce('All eight stars are settled. Breathe with the ring — in, and out.');
        } else if (puzzle.state.phase === 'goodnight' && screen === SCREEN_BREATHE) {
          screen = SCREEN_GOODNIGHT;
          announce('Goodnight. The stars are settled and the room is quiet.');
        }
      }
    }
    renderer.draw(puzzle, screen, width, height, elapsed);
  }

  // Leaving the tab never punishes the player: there is nothing to lose, so
  // the session simply waits, dimmed as it was.
  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
