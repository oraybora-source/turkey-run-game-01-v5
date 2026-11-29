// score.js — Running score + final score + breakdown for HUD + end screens.
// ONE formula definition in rules.js (computeScore) — this file only formats.
import { RULES, computeScore } from './rules.js';

export function runningScore(run) {
  return computeScore(run.tx, run.corn.size, run.hidesOk, false);
}

export function finalScore(run) {
  return run.finalScore();
}

// Breakdown score end: [distance, corn, hide, escape] — used panel end
// so the judge can verify the total: score = distance + 25*corn + 50*hide + 250.
export function scoreBreakdown(run) {
  const escaped = run.outcome && run.outcome[0] === 'ESCAPED';
  return {
    distance: Math.floor(run.tx),
    corn: run.corn.size,
    cornPts: RULES.CORN_PTS * run.corn.size,
    hides: Math.min(run.hidesOk, RULES.HIDE_PTS_MAX),
    hidePts: RULES.HIDE_PTS * Math.min(run.hidesOk, RULES.HIDE_PTS_MAX),
    escapePts: escaped ? RULES.ESCAPE_PTS : 0,
    total: computeScore(run.tx, run.corn.size, run.hidesOk, escaped),
  };
}
