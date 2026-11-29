// Everything the eye sees: a dusk sky that deepens into night as beads settle,
// a soft moon, quiet hills with one lit window, the turning dial with its
// star-beads, the notches they settle into, the finished constellation, and
// the closing breathing cue. All art is drawn with canvas paths at run time;
// there are no image files.
import { BEADS, BREATHS, NOTCH_ANGLES, PALETTE } from './config.js';
import { drawLandscape } from './landscape.js';
import { wrapDegrees } from './puzzle.js';

const DEG = Math.PI / 180;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mixColor(from, to, t) {
  return `rgb(${Math.round(lerp(from[0], to[0], t))}, ${Math.round(lerp(from[1], to[1], t))}, ${Math.round(lerp(from[2], to[2], t))})`;
}

function hexToRgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function softGlow(ctx, x, y, radius, color, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** One bead's small mark, drawn in `color` at (x, y), sized `s`. */
export function drawGlyph(ctx, glyph, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, s * 0.09);
  ctx.lineCap = 'round';
  if (glyph === 'ember') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.quadraticCurveTo(s * 0.42, -s * 0.05, s * 0.18, s * 0.32);
    ctx.quadraticCurveTo(s * 0.05, s * 0.52, 0, s * 0.38);
    ctx.quadraticCurveTo(-s * 0.2, s * 0.5, -s * 0.18, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.4, -s * 0.05, 0, -s * 0.5);
    ctx.fill();
  } else if (glyph === 'pearl') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(-s * 0.1, -s * 0.12, s * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (glyph === 'rose') {
    for (let petal = 0; petal < 5; petal += 1) {
      const angle = (petal / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * s * 0.2, Math.sin(angle) * s * 0.2, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (glyph === 'lilac' || glyph === 'gold') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.quadraticCurveTo(s * 0.1, -s * 0.1, s * 0.5, 0);
    ctx.quadraticCurveTo(s * 0.1, s * 0.1, 0, s * 0.5);
    ctx.quadraticCurveTo(-s * 0.1, s * 0.1, -s * 0.5, 0);
    ctx.quadraticCurveTo(-s * 0.1, -s * 0.1, 0, -s * 0.5);
    ctx.fill();
  } else if (glyph === 'sky') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.38, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(s * 0.1, -s * 0.1, s * 0.34, -s * 0.3);
    ctx.quadraticCurveTo(s * 0.05, s * 0.28, -s * 0.3, s * 0.28);
    ctx.closePath();
    ctx.fill();
  } else if (glyph === 'aqua') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.quadraticCurveTo(s * 0.36, s * 0.05, s * 0.26, s * 0.32);
    ctx.quadraticCurveTo(s * 0.1, s * 0.48, 0, s * 0.42);
    ctx.quadraticCurveTo(-s * 0.12, s * 0.48, -s * 0.26, s * 0.32);
    ctx.quadraticCurveTo(-s * 0.36, s * 0.05, 0, -s * 0.5);
    ctx.fill();
  } else if (glyph === 'mint') {
    ctx.rotate(-Math.PI / 4);
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.2, s * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, s * 0.4);
    ctx.lineTo(0, -s * 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';
export const SCREEN_GOODNIGHT = 'goodnight';

export function createRenderer(canvas, stars) {
  const ctx = canvas.getContext('2d');

  function resize(width, height, ratio) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function geometry(width, height) {
    const centreX = width / 2;
    const centreY = height * 0.49;
    const radius = Math.min(width * 0.34, height * 0.31);
    return { centreX, centreY, radius };
  }

  function pointOnCircle(centreX, centreY, radius, degrees) {
    const angle = degrees * DEG;
    return { x: centreX + Math.cos(angle) * radius, y: centreY + Math.sin(angle) * radius };
  }

  function drawSky(width, height, progress, time) {
    // The night deepens on an eased curve: halfway through the puzzle the
    // sky is still clearly dusk, and only the last beads bring deep night,
    // so the dimming reads as a slow arc across the screenshots, not a
    // single step from dusk to dark.
    const dim = Math.pow(progress, 1.5);
    const top = mixColor(PALETTE.duskTop, PALETTE.nightTop, dim);
    const bottom = mixColor(PALETTE.duskBottom, PALETTE.nightBottom, dim);
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    // The last warmth of the horizon, fading as the night deepens.
    const horizonAlpha = 0.42 * (1 - dim);
    if (horizonAlpha > 0.01) {
      const horizon = ctx.createRadialGradient(width / 2, height * 0.98, 0, width / 2, height * 0.98, width * 0.55);
      const rgb = PALETTE.horizon;
      horizon.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${horizonAlpha})`);
      horizon.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = horizon;
      ctx.fillRect(0, 0, width, height);
    }
    // Stars wake up late, as the sky darkens: few and faint at dusk, a full
    // field by deep night.
    const starAlpha = 0.1 + 0.85 * Math.pow(progress, 1.6);
    for (const star of stars) {
      const twinkle = 0.75 + 0.25 * Math.sin(time * star.twinkle + star.phase);
      ctx.globalAlpha = starAlpha * twinkle * star.brightness;
      ctx.fillStyle = '#f5efdd';
      ctx.beginPath();
      ctx.arc(star.x * width, star.y * height, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMoon(width, height, progress, time) {
    const x = width * 0.82;
    const y = height * 0.16;
    const radius = Math.min(width, height) * 0.045;
    const breathe = 1 + 0.02 * Math.sin(time * 0.5);
    softGlow(ctx, x, y, radius * 4.2, 'rgba(245, 233, 200, 0.20)', 0.55 + 0.3 * (1 - progress));
    ctx.fillStyle = PALETTE.moon;
    ctx.globalAlpha = 0.92 - 0.18 * progress;
    ctx.beginPath();
    ctx.arc(x, y, radius * breathe, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#c9b48a';
    ctx.beginPath();
    ctx.arc(x - radius * 0.3, y - radius * 0.2, radius * 0.22, 0, Math.PI * 2);
    ctx.arc(x + radius * 0.25, y + radius * 0.3, radius * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawNotches(geo, puzzle, progress, time) {
    const { centreX, centreY, radius } = geo;
    const beadRadius = radius * 0.11;
    for (let index = 0; index < BEADS.length; index += 1) {
      const angle = NOTCH_ANGLES[index];
      const point = pointOnCircle(centreX, centreY, radius, angle);
      const settled = puzzle.state.beadStates[index] === 'settled';
      // The notch itself: a pale ring the bead will rest in, so the match
      // the puzzle asks for is visible in a still frame, not only in play.
      ctx.strokeStyle = settled
        ? 'rgba(245, 240, 220, 0.55)'
        : `rgba(240, 230, 210, ${0.34 - 0.1 * progress})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(point.x, point.y, beadRadius * 1.45, 0, Math.PI * 2);
      ctx.stroke();
      // The faint glyph each notch is waiting for.
      ctx.globalAlpha = settled ? 0.25 : 0.55 - 0.15 * progress;
      drawGlyph(ctx, BEADS[index].glyph, point.x, point.y, radius * 0.16, '#e8ddc2');
      ctx.globalAlpha = 1;
      // The next notch to meet its bead glimmers as the bead draws near, a
      // quiet hint that the turn is working.
      if (puzzle.state.beadStates[index] === 'dial') {
        const gap = Math.abs(wrapDegrees(puzzle.beadAngle(index) - angle));
        if (gap < 30) {
          const near = 1 - gap / 30;
          const shimmer = 0.5 + 0.5 * Math.sin(time * 2);
          softGlow(ctx, point.x, point.y, beadRadius * 2.6, 'rgba(240, 228, 200, 0.5)', near * (0.25 + 0.25 * shimmer));
        }
      }
    }
  }

  function drawBead(geo, angleDegrees, index, settled, pulse) {
    const { centreX, centreY, radius } = geo;
    const point = pointOnCircle(centreX, centreY, radius, angleDegrees);
    const beadRadius = radius * 0.11;
    const rgb = hexToRgb(BEADS[index].hue);
    const glowAlpha = settled ? 0.5 : 0.3;
    softGlow(ctx, point.x, point.y, beadRadius * 3.1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.45)`, glowAlpha + pulse * 0.15);
    ctx.fillStyle = BEADS[index].hue;
    ctx.globalAlpha = settled ? 1 : 0.92;
    ctx.beginPath();
    ctx.arc(point.x, point.y, beadRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#fff8e8';
    ctx.beginPath();
    ctx.arc(point.x - beadRadius * 0.3, point.y - beadRadius * 0.35, beadRadius * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (settled) {
      ctx.strokeStyle = 'rgba(245, 240, 220, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(point.x, point.y, beadRadius * 1.45, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawGlyph(ctx, BEADS[index].glyph, point.x, point.y, beadRadius * 1.5, 'rgba(40, 28, 52, 0.75)');
  }

  function drawDial(geo, puzzle, time) {
    const { centreX, centreY, radius } = geo;
    ctx.strokeStyle = 'rgba(240, 230, 210, 0.20)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centreX, centreY, radius, 0, Math.PI * 2);
    ctx.stroke();
    for (let index = 0; index < BEADS.length; index += 1) {
      const beadState = puzzle.state.beadStates[index];
      if (beadState === 'settled') continue;
      const angle = puzzle.beadAngle(index);
      const pulse = beadState === 'settling' ? Math.sin(time * 3) * 0.5 + 0.5 : 0;
      drawBead(geo, angle, index, false, pulse);
    }
    for (let index = 0; index < BEADS.length; index += 1) {
      if (puzzle.state.beadStates[index] !== 'settled') continue;
      drawBead(geo, NOTCH_ANGLES[index], index, true, 0.2 + 0.1 * Math.sin(time * 1.2 + index));
    }
  }

  function drawConstellation(geo, time) {
    const { centreX, centreY, radius } = geo;
    ctx.strokeStyle = 'rgba(240, 230, 210, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let index = 0; index < BEADS.length; index += 1) {
      const point = pointOnCircle(centreX, centreY, radius, NOTCH_ANGLES[index]);
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    }
    ctx.closePath();
    ctx.stroke();
    const shimmer = 0.5 + 0.5 * Math.sin(time * 0.8);
    softGlow(ctx, centreX, centreY, radius * 1.15, 'rgba(240, 228, 200, 0.18)', 0.4 + 0.3 * shimmer);
  }

  // While the puzzle is still turning, the settled beads already join up:
  // each pair of neighbours that have both settled draws its side of the
  // star-polygon, faintly, so the constellation grows bead by bead and the
  // mid-session frames already show the shape taking form.
  function drawPartialConstellation(geo, puzzle) {
    const { centreX, centreY, radius } = geo;
    const settled = puzzle.state.settledCount;
    if (settled < 2) return;
    ctx.strokeStyle = `rgba(240, 230, 210, ${0.1 + 0.22 * puzzle.progress()})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    let started = false;
    for (let step = 0; step < BEADS.length; step += 1) {
      const index = step;
      const next = (step + 1) % BEADS.length;
      if (puzzle.state.beadStates[index] !== 'settled') continue;
      if (puzzle.state.beadStates[next] !== 'settled') continue;
      const a = pointOnCircle(centreX, centreY, radius, NOTCH_ANGLES[index]);
      const b = pointOnCircle(centreX, centreY, radius, NOTCH_ANGLES[next]);
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      started = true;
    }
    if (started) ctx.stroke();
  }

  function drawBreath(geo, breath, width, height, time) {
    const { centreX, centreY, radius } = geo;
    const ease = breath.t * breath.t * (3 - 2 * breath.t);
    const ringRadius = breath.direction === 'in'
      ? radius * (0.62 + 0.38 * ease)
      : radius * (1.0 - 0.38 * ease);
    // A soft filled disc that swells and shrinks with the breath, so the
    // cue reads at a glance even in a shrunken screenshot, plus the ring
    // itself and the full-size outline it grows toward.
    const fill = ctx.createRadialGradient(centreX, centreY, 0, centreX, centreY, ringRadius);
    fill.addColorStop(0, 'rgba(240, 228, 200, 0.14)');
    fill.addColorStop(0.8, 'rgba(240, 228, 200, 0.06)');
    fill.addColorStop(1, 'rgba(240, 228, 200, 0)');
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(centreX, centreY, ringRadius, 0, Math.PI * 2);
    ctx.fill();
    softGlow(ctx, centreX, centreY, ringRadius * 1.25, 'rgba(240, 228, 200, 0.20)', 0.5);
    ctx.strokeStyle = 'rgba(240, 230, 210, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(centreX, centreY, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240, 230, 210, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centreX, centreY, radius * 1.0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240, 230, 210, 0.18)';
    ctx.beginPath();
    ctx.arc(centreX, centreY, radius * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.font = `300 ${Math.round(Math.min(width, height) * 0.05)}px Georgia, serif`;
    ctx.globalAlpha = 0.95;
    const words = breath.direction === 'in' ? 'breathe in…' : 'breathe out…';
    ctx.fillText(words, centreX, centreY - radius * 1.28);
    ctx.globalAlpha = 1;
    void time;
  }

  // Four breath dots: filled for breaths done, a bright ring for the one
  // in progress, dim for the ones still to come.
  function drawBreathDots(width, height, puzzle) {
    const dotY = height - 58;
    const gap = 26;
    const startX = width / 2 - ((BREATHS - 1) * gap) / 2;
    for (let index = 0; index < BREATHS; index += 1) {
      const done = index < puzzle.state.breathIndex;
      const current = index === puzzle.state.breathIndex;
      ctx.beginPath();
      ctx.arc(startX + index * gap, dotY, current ? 6 : 5, 0, Math.PI * 2);
      if (done) {
        ctx.fillStyle = '#f0e6d2';
        ctx.fill();
      } else if (current) {
        ctx.strokeStyle = 'rgba(240, 230, 210, 0.9)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = 'rgba(240, 230, 210, 0.35)';
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(240, 230, 210, 0.25)';
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(240, 230, 210, 0.6)';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`breath ${Math.min(puzzle.state.breathIndex + 1, BREATHS)} of ${BREATHS}`, width / 2, dotY + 24);
  }

  function drawHud(width, height, puzzle) {
    const dotY = height - 34;
    const gap = 28;
    const startX = width / 2 - ((BEADS.length - 1) * gap) / 2;
    for (let index = 0; index < BEADS.length; index += 1) {
      const settled = index < puzzle.state.settledCount;
      ctx.fillStyle = settled ? BEADS[index].hue : 'rgba(240, 230, 210, 0.3)';
      ctx.beginPath();
      ctx.arc(startX + index * gap, dotY, settled ? 6 : 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(240, 230, 210, 0.65)';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('each settled star dims the night a little', width / 2, dotY + 22);
  }

  function drawTitle(width, height, time) {
    const shimmer = 0.75 + 0.25 * Math.sin(time * 0.7);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.globalAlpha = 0.95;
    ctx.font = `300 ${Math.round(Math.min(width, height) * 0.085)}px Georgia, serif`;
    ctx.fillText('Lullock', width / 2, height * 0.12);
    ctx.globalAlpha = 0.8;
    ctx.font = `italic 300 ${Math.round(Math.min(width, height) * 0.028)}px Georgia, serif`;
    ctx.fillText('a bedtime puzzle that dims you to sleep', width / 2, height * 0.12 + 38);
    ctx.globalAlpha = 0.75 * shimmer;
    ctx.font = `${Math.round(Math.min(width, height) * 0.024)}px Georgia, serif`;
    ctx.fillText('turn the ring slowly · settle each star into its matching notch', width / 2, height * 0.86);
    ctx.fillText('drag, or use ← → · no score, no timer, nothing to lose', width / 2, height * 0.86 + 26);
    ctx.globalAlpha = 0.9;
    ctx.font = `${Math.round(Math.min(width, height) * 0.026)}px Georgia, serif`;
    ctx.fillText('— press Space or click to begin —', width / 2, height * 0.93);
    ctx.globalAlpha = 1;
  }

  function drawGoodnight(width, height, time) {
    const shimmer = 0.7 + 0.3 * Math.sin(time * 0.6);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.globalAlpha = 0.9 * shimmer;
    ctx.font = `300 ${Math.round(Math.min(width, height) * 0.055)}px Georgia, serif`;
    ctx.fillText('goodnight', width / 2, height * 0.11);
    ctx.globalAlpha = 0.75;
    ctx.font = `italic 300 ${Math.round(Math.min(width, height) * 0.026)}px Georgia, serif`;
    ctx.fillText('the stars are settled, the room is quiet — sleep well', width / 2, height * 0.11 + 36);
    ctx.globalAlpha = 0.85;
    ctx.font = `${Math.round(Math.min(width, height) * 0.024)}px Georgia, serif`;
    ctx.fillText('press R or click to begin again, whenever you like', width / 2, height * 0.9);
    ctx.globalAlpha = 1;
  }

  return {
    resize,
    geometry,
    draw(puzzle, screen, width, height, time) {
      const progress = puzzle.progress();
      const geo = geometry(width, height);
      drawSky(width, height, progress, time);
      drawMoon(width, height, progress, time);
      drawLandscape(ctx, width, height, progress);
      if (screen === SCREEN_TITLE) {
        drawNotches(geo, puzzle, 0, time);
        drawDial(geo, puzzle, time);
        drawTitle(width, height, time);
        return;
      }
      drawNotches(geo, puzzle, progress, time);
      if (puzzle.state.phase === 'constellation' || puzzle.state.phase === 'breathe' || puzzle.state.phase === 'goodnight') {
        drawConstellation(geo, time);
      } else {
        drawPartialConstellation(geo, puzzle);
      }
      if (screen === SCREEN_BREATHE) {
        for (let index = 0; index < BEADS.length; index += 1) {
          drawBead(geo, NOTCH_ANGLES[index], index, true, 0.2);
        }
        drawBreath(geo, puzzle.breath(), width, height, time);
        drawBreathDots(width, height, puzzle);
        return;
      }
      if (screen === SCREEN_GOODNIGHT) {
        for (let index = 0; index < BEADS.length; index += 1) {
          drawBead(geo, NOTCH_ANGLES[index], index, true, 0.15);
        }
        drawGoodnight(width, height, time);
        return;
      }
      drawDial(geo, puzzle, time);
      if (puzzle.state.slipped) {
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.hint;
        ctx.font = `italic ${Math.round(Math.min(width, height) * 0.026)}px Georgia, serif`;
        ctx.globalAlpha = 0.85;
        ctx.fillText('too fast — slower, and the star will settle', width / 2, height * 0.86);
        ctx.globalAlpha = 1;
      } else if (!puzzle.state.hasTurned) {
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.hint;
        ctx.font = `italic ${Math.round(Math.min(width, height) * 0.024)}px Georgia, serif`;
        ctx.globalAlpha = 0.8;
        ctx.fillText('drag the ring, or hold ← → — slowly', width / 2, height * 0.86);
        ctx.globalAlpha = 1;
      }
      drawHud(width, height, puzzle);
    },
  };
}

export function makeStars(random, count) {
  const stars = [];
  for (let index = 0; index < count; index += 1) {
    stars.push({
      x: random.next(),
      y: random.next() * 0.62,
      size: random.range(0.6, 1.9),
      brightness: random.range(0.4, 1),
      twinkle: random.range(0.4, 1.6),
      phase: random.range(0, Math.PI * 2),
    });
  }
  return stars;
}

export { wrapDegrees };
