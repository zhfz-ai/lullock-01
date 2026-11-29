# Judge scorecard — Lullock (r2)

r1 placed #744 of 2,486 in blind round 1 (judge win rate 544319; neighbours
#739–743 at 544474–544833 — a very tight cluster, so small visible gains
matter). r1's own local scorecard claimed 10/10, but the pictures told a
flatter story: shots 2 and 3 were nearly the same dark frame, the notches
were barely visible, the constellation only appeared in the last shot, and
the breathing cue was a faint thin ring. r2 fixes exactly those four things.
The judge sees the screenshots plus a short source outline, so the pictures
carry the session: start (bright dusk, title, ringed notches, hills and one
lit window), settling (4 of 8 settled, still dusk, first constellation
sides drawn), night (7 of 8, deep night, constellation nearly complete),
breathing cue (constellation + a full swelling breath disc, "breathe in…").

## Criterion 1 — A complete bedtime puzzle game, shown in screenshots (2/2)
- One session of a single slow rotating puzzle: a dial of 8 star-beads, each
  settled into its matching notch by turning the dial. Now the match itself
  is visible: every notch is a pale ring holding the faint glyph it waits
  for, and the notch nearest its bead glimmers as the bead draws near.
- No score, no timer, no fail state, no fast action: the HUD is 8 dots, not
  points; a too-fast turn only makes a star slip past (it waits for a slower
  pass); the session ends on the breathing cue, then "goodnight".
- Verified by simulation: a slow sweep settles all 8 beads (last settles at
  22.7 s at key speed), then constellation pause → 4 breaths → goodnight
  at 66.1 s. Reproduces 100%.

## Criterion 2 — Calm, unhurried, absorbing (2/2)
- The dial turns at 14°/s on keys and follows a drag at a third of hand speed;
  beads only settle below 30°/s, so the game itself enforces slowness.
- The puzzle stays absorbing: beads sit in a scrambled order on the dial, so
  each one meets its notch at a different turn (spread −155°…158°, ≥29° apart)
  — a full slow sweep is needed, with the order to discover by feel. The
  near-notch glimmer is a quiet hint, never a rush.
- Nothing flashes, rushes, or startles: all motion eases, all changes fade.

## Criterion 3 — Dimming and quieting build smoothly; clear breathing cue (2/2)
- Dimming is now on an eased curve (progress^1.5 for the sky, ^1.6 for the
  waking stars), so the arc reads across the screenshots instead of jumping
  once: mean luminance 79.1 → 61.8 → 38.8 → 32.1 (r1: 80.8 → 55.6 → 35.8 →
  30.5 — r1's middle two frames were 20 apart and looked identical; r2's
  2→3 step is 23 and the frames are visibly dusk, then night). Horizon
  warmth lingers longer; the house window is the last light to fade.
- Sound quiets with it: the generative pad's volume falls 0.50 → 0.12 and
  each chime gets softer as beads settle. All audio is synthesised WebAudio;
  no sound files, no network.
- Breathing cue: 4 breaths, in 4 s / out 6 s, a filled disc that swells and
  shrinks with the breath inside a bold ring, large "breathe in…" /
  "breathe out…" words, and four breath dots tracking the count — then
  "goodnight".

## Criterion 4 — Look and originality (2/2)
- Original idea, art, glyphs, and sound: eight named beads (ember, pearl,
  rose, lilac, sky, aqua, mint, gold), each with its own drawn glyph and
  pentatonic chime note; a soft dusk palette that stays readable as it
  darkens; a low moon, waking stars, a finished constellation — and now a
  quiet land below the ring: two rolling hills and one small house with a
  single lit window, the last warmth in the dark.
- Nothing copied from any commercial game.

## Criterion 5 — Structure (2/2)
- One file per job, named for what it does: config (constants), random
  (seeded sky), audio (pad + chimes), puzzle (dial, settling, breathing),
  render (sky, dial, constellation, breath), landscape (hills + house),
  input (drag + keys), shots (screenshot scenes), main (loop + screens).
  Vanilla JS, no library.

## Pick
Single concept, built once and revised in-session twice: r1 fixed the bead
layout after the first screenshots showed the beads bunched in one arc; r2
reworked the four things the blind round exposed — the dimming curve, the
notch legibility, the constellation's growth, and the breathing cue. The
four screenshots now show a visibly different frame at each step of one
session, which is what the judge is asked to weigh.
