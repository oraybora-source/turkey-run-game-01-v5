// rules.js — ONE definition of all game constants for turkey-run-game-01 V5.
// Source: design-rules.md §1 + sim/sim.py (K2, Revision 1). Numbers here COPY
// sim.py; on conflict, sim.py wins and this file must be fixed.
export const RULES = {
  TRACK_FT: 1000.0,
  KITCHEN_START_FT: 600.0,
  TURKEY_RUN: 40.0,       // ft/second, turkey run
  FARMER_CHASE: 46.0,     // ft/second, farmer chase (Barnyard = Kitchen)
  FARMER_SEARCH: 10.0,    // ft/second, farmer creeping while the turkey hides
  GAP_START: 100.0,
  DASH_SPEED: 70.0,
  DASH_DUR: 0.8,           // second
  DASH_CD: 4.0,            // second, from early dash
  SLOW_SPEED: 25.0,
  SLOW_DUR: 1.5,           // seconds after a knife hit
  JUMP_DUR: 0.6,           // second airborne
  HIDE_SEARCH: 3.0,        // seconds: the turkey must stay hidden for this long
  HIDE_RESET_GAP: 90.0,    // ft: gap after a successful hide
  HIDE_MIN_GAP: 30.0,      // ft: starting-gap requirement for a successful hide (30 / 10 = 3.0 s)
  KNIVES_FT: [300.0, 650.0, 900.0],
  OVENS_FT: [500.0, 800.0],
  CORN_FT: [100.0, 180.0, 260.0, 340.0, 420.0, 560.0, 620.0, 700.0, 760.0, 840.0, 920.0, 960.0],
  FEATHERS_START: 3,
  OVEN_KNOCKBACK_FT: 20.0,
  CORN_PTS: 25,
  HIDE_PTS: 50,
  HIDE_PTS_MAX: 3,         // hide 4+ still resets the gap, without points
  ESCAPE_PTS: 250,
  DT: 0.002,               // simulation step, seconds (same as sim.py)
};

// SCORE = floor(distance) + 25*corn + 50*successful hides (max 3) + 250 if ESCAPED.
// ONE definition — used HUD, screen end, and engine. Without bonus zone.
export function computeScore(distanceFt, corn, hidesOk, escaped) {
  return Math.floor(distanceFt) + RULES.CORN_PTS * corn
    + RULES.HIDE_PTS * Math.min(hidesOk, RULES.HIDE_PTS_MAX)
    + (escaped ? RULES.ESCAPE_PTS : 0);
}

export function maxScore() {
  return computeScore(RULES.TRACK_FT, RULES.CORN_FT.length, RULES.HIDE_PTS_MAX, true);
}
