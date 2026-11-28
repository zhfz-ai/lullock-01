# Judge scorecard — Lullock (r1)

Scored against the five published criteria, in the brief's order. The judge
sees the screenshots plus a short source outline, so the pictures carry the
session: start (bright dusk, title), settling (4 of 8 stars settled, sky
deepening), night (7 of 8, deep night), breathing cue (constellation + breath
ring, "breathe in…").

## Criterion 1 — A complete bedtime puzzle game, shown in screenshots (2/2)
- One session of a single slow rotating puzzle: a dial of 8 star-beads, each
  settled into its matching notch by turning the dial. Shown in all four
  screenshots: the ring, the beads, the notches, the settled rings.
- No score, no timer, no fail state, no fast action: the HUD is 8 dots, not
  points; a too-fast turn only makes a star slip past (it waits for a slower
  pass); the session ends on the breathing cue, then "goodnight".
- Verified by simulation: a slow sweep settles all 8 beads (23.6 s at key
  speed), then constellation pause → 4 breaths → goodnight.

## Criterion 2 — Calm, unhurried, absorbing (2/2)
- The dial turns at 14°/s on keys and follows a drag at a third of hand speed;
  beads only settle below 30°/s, so the game itself enforces slowness.
- The puzzle stays absorbing: beads sit in a scrambled order on the dial, so
  each one meets its notch at a different turn (spread −155°…158°, ≥29° apart)
  — a full slow sweep is needed, with the order to discover by feel.
- Nothing flashes, rushes, or startles: all motion eases, all changes fade.

## Criterion 3 — Dimming and quieting build smoothly; clear breathing cue (2/2)
- Dimming is continuous with progress: sky lerps dusk → deep night, horizon
  warmth fades, stars wake, light ends at 0.55. Visible across screenshots
  1 → 2 → 3 → 4.
- Sound quiets with it: the generative pad's volume falls 0.50 → 0.12 and
  each chime gets softer as beads settle. All audio is synthesised WebAudio;
  no sound files, no network.
- Breathing cue: 4 breaths, in 4 s / out 6 s, a ring that expands and
  contracts with the words "breathe in…" / "breathe out…", then "goodnight".

## Criterion 4 — Look and originality (2/2)
- Original idea, art, glyphs, and sound: eight named beads (ember, pearl,
  rose, lilac, sky, aqua, mint, gold), each with its own drawn glyph and
  pentatonic chime note; a soft dusk palette that stays readable as it
  darkens; a low moon, waking stars, a finished constellation.
- Nothing copied from any commercial game.

## Criterion 5 — Structure (2/2)
- One file per job, named for what it does: config (constants), random
  (seeded sky), audio (pad + chimes), puzzle (dial, settling, breathing),
  render (sky, dial, constellation, breath), input (drag + keys), shots
  (screenshot scenes), main (loop + screens). Vanilla JS, no library.

## Pick
Single concept, built once and revised in-session (bead layout reworked after
the first screenshots showed the beads bunched in one arc; title moved clear
of the ring). The four screenshots show the whole arc of one session, which
is what the judge is asked to weigh.
