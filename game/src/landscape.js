// The quiet land below the ring: two rolling hills and one small house with
// a single lit window, drawn in the dusk palette and darkening with the
// night — the window's warmth is the last light to fade, so the scene keeps
// one warm anchor even at the dimmest hour. All shapes are fixed fractions
// of the canvas, so the land is the same at any window size.
import { PALETTE } from './config.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixColor(from, to, t) {
  return `rgb(${Math.round(lerp(from[0], to[0], t))}, ${Math.round(lerp(from[1], to[1], t))}, ${Math.round(lerp(from[2], to[2], t))})`;
}

/** The hills and the house, painted over the sky and under the dial. */
export function drawLandscape(ctx, width, height, progress) {
  const dim = Math.pow(progress, 1.5);
  const far = mixColor(PALETTE.hillsFar, PALETTE.hillsFarNight, dim);
  const near = mixColor(PALETTE.hillsNear, PALETTE.hillsNearNight, dim);

  // Far hill: a long low rise from the left edge to the right.
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.985);
  ctx.lineTo(0, height * 0.955);
  ctx.quadraticCurveTo(width * 0.28, height * 0.905, width * 0.55, height * 0.945);
  ctx.quadraticCurveTo(width * 0.78, height * 0.975, width, height * 0.94);
  ctx.lineTo(width, height * 0.985);
  ctx.closePath();
  ctx.fill();

  // Near hill: a gentler rise, higher on the right where the house stands.
  ctx.fillStyle = near;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.99);
  ctx.lineTo(0, height * 0.972);
  ctx.quadraticCurveTo(width * 0.35, height * 0.94, width * 0.62, height * 0.968);
  ctx.quadraticCurveTo(width * 0.8, height * 0.99, width, height * 0.962);
  ctx.lineTo(width, height * 0.99);
  ctx.closePath();
  ctx.fill();

  // The house: a small gable on the near hill, right of centre, with one
  // window still lit. Its light dims last, from 1.0 down to 0.55.
  const houseX = width * 0.79;
  const houseY = height * 0.972;
  const houseW = Math.min(width, height) * 0.052;
  const houseH = houseW * 0.72;
  const roofH = houseW * 0.42;
  ctx.fillStyle = mixColor(PALETTE.house, PALETTE.houseNight, dim);
  ctx.fillRect(houseX - houseW / 2, houseY - houseH, houseW, houseH);
  ctx.beginPath();
  ctx.moveTo(houseX - houseW * 0.58, houseY - houseH);
  ctx.lineTo(houseX, houseY - houseH - roofH);
  ctx.lineTo(houseX + houseW * 0.58, houseY - houseH);
  ctx.closePath();
  ctx.fill();
  const windowGlow = 1 - 0.45 * dim;
  const windowX = houseX;
  const windowY = houseY - houseH * 0.55;
  const windowR = houseW * 0.13;
  const glow = ctx.createRadialGradient(windowX, windowY, 0, windowX, windowY, windowR * 4);
  glow.addColorStop(0, `rgba(255, 205, 130, ${0.5 * windowGlow})`);
  glow.addColorStop(1, 'rgba(255, 205, 130, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(windowX, windowY, windowR * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 214, 150, ${0.95 * windowGlow})`;
  ctx.beginPath();
  ctx.arc(windowX, windowY, windowR, 0, Math.PI * 2);
  ctx.fill();
}
