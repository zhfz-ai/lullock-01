// Input: drag the ring with the mouse or a finger, or turn it with the arrow
// keys. Dragging is deliberately damped, so the dial always turns gently.
// Every action the game takes is named here, so the loop can read it plainly.
import { DRAG_FOLLOW, KEY_TURN_SPEED } from './config.js';
import { wrapDegrees } from './puzzle.js';

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas, geometry) {
  let keys = new Set();
  let actions = 0;
  let dragging = false;
  let lastPointerAngle = 0;
  let dragDelta = 0;

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const geo = geometry();
    const x = event.clientX - rect.left - geo.centreX;
    const y = event.clientY - rect.top - geo.centreY;
    return Math.atan2(y, x) * (180 / Math.PI);
  }

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastPointerAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    const delta = wrapDegrees(angle - lastPointerAngle);
    lastPointerAngle = angle;
    dragDelta += delta * DRAG_FOLLOW;
  });
  function endDrag() {
    dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener('click', () => {
    actions |= ACTION_CONFIRM;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') keys.add(event.key);
      return;
    }
    keys.add(event.key);
    if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'r' || event.key === 'R') {
      actions |= ACTION_RESTART;
    } else if (event.key === 'm' || event.key === 'M') {
      actions |= ACTION_MUTE;
    }
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key);
  });
  window.addEventListener('blur', () => {
    keys.clear();
    dragging = false;
  });

  return {
    /** Degrees the dial should turn this frame (drag + keys), at `dt` seconds. */
    turnDelta(dt) {
      let delta = dragDelta;
      dragDelta = 0;
      if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) delta -= KEY_TURN_SPEED * dt;
      if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) delta += KEY_TURN_SPEED * dt;
      return delta;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
