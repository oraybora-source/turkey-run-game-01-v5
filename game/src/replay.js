// replay.js — Sim1/Sim2 schedules + Monte Carlo policy (Stage 8 calibration).
// Schedules COPY sim/sim.py (K2, Revision 1): Sim1 = seed #517 run (ESCAPED,
// score 1,650); Sim2 = seed #823 run (CAUGHT, score 638). Actions are injected
// through the same input handler as the keyboard — the state machine runs in
// full, NOT a stubbed state. MC policy matches sim.py (seed=7, p_jump=0.65;
// dash when gap<45 and ready; hide when gap 40–65, max 1× per zone).
import { RULES } from './rules.js';
import { Run } from './engine.js';
import { createRng } from './random.js';

export const SIM1_ACTIONS = [
  ['jump_before', 300.0], [8.0, 'hide'],
  ['jump_before', 650.0], [16.5, 'hide'],
  ['jump_before', 900.0], ['dash_at', 790.0],
];

export const SIM2_ACTIONS = [
  ['jump_before', 300.0],
];

export const SIM3_ACTIONS = [
  [8.0, 'hide'],
];

// Replay player for the live loop: call apply(run) BEFORE each engine step.
// Returns true when all triggers are spent (does not affect the result).
export function createReplayPlayer(actions) {
  const timed = actions.filter((a) => typeof a[0] === 'number').sort((a, b) => a[0] - b[0]);
  const triggers = actions.filter((a) => a[0] === 'jump_before' || a[0] === 'dash_at').slice();
  let ai = 0;
  return {
    apply(run) {
      while (ai < timed.length && timed[ai][0] <= run.t) {
        const [, a] = timed[ai];
        if (a === 'jump') { run.doJump(); run.events.push([run.t, 'action: JUMP']); }
        else if (a === 'dash') { const ok = run.doDash(); run.events.push([run.t, `action: DASH ${ok ? 'ok' : 'FAILED (cooldown/hide)'}`]); }
        else if (a === 'hide') { run.doHide(); run.events.push([run.t, `action: HIDE start (gap ${run.gap.toFixed(1)} ft)`]); }
        ai += 1;
      }
      for (const [kind, kx] of triggers.slice()) {
        if (kind === 'jump_before' && !run.knifeDone.has(kx) && run.tx >= kx - 12.0 && run.t >= run.airUntil) {
          run.doJump();
          run.events.push([run.t, `action: JUMP 12 ft before knife ${kx.toFixed(0)} ft`]);
          triggers.splice(triggers.findIndex((x) => x[0] === kind && x[1] === kx), 1);
        } else if (kind === 'dash_at' && run.tx >= kx) {
          if (run.doDash()) run.events.push([run.t, `action: DASH at ${kx.toFixed(0)} ft (gap ${run.gap.toFixed(1)} ft)`]);
          triggers.splice(triggers.findIndex((x) => x[0] === kind && x[1] === kx), 1);
        }
      }
    },
  };
}

// Monte Carlo, 10 runs — policy SAME as sim.py; the JS RNG (mulberry32) is NOT
// Python's Mersenne Twister, so the draw order differs: this result is a
// policy cross-check on the JS engine, NOT a reproduction of the sim.py numbers.
// The official calibration numbers are still sim/output.txt (farmer wins 6/10, seed 7, Python).
export function monteCarloJs(seed = 7, n = 10, pJump = 0.65) {
  const rng = createRng(seed);
  const results = [];
  for (let i = 0; i < n; i++) {
    const r = new Run();
    const jumpOk = {};
    for (const k of RULES.KNIVES_FT) jumpOk[k] = rng() < pJump;
    const hideZones = { barn: false, kitchen: false };
    let nextDecisionStep = 0;
    while (r.outcome === null && r.t < 120.0) {
      if (r.n >= nextDecisionStep) {
        nextDecisionStep = r.n + 50; // decision each 0,1 dtk = 50 step
        const zone = r.tx >= RULES.KITCHEN_START_FT ? 'kitchen' : 'barn';
        if (!r.hiding && r.gap >= 40.0 && r.gap <= 65.0 && !hideZones[zone]) {
          r.doHide();
          hideZones[zone] = true;
          r.events.push([r.t, `MC: HIDE start (gap ${r.gap.toFixed(1)} ft, zone ${zone})`]);
        } else if (!r.hiding && r.gap < 45.0 && r.t >= r.dashReadyAt) {
          r.doDash();
          r.events.push([r.t, `MC: DASH (gap ${r.gap.toFixed(1)} ft)`]);
        }
        for (const k of RULES.KNIVES_FT) {
          if (!r.knifeDone.has(k) && jumpOk[k]) {
            const tCross = r.tx < k ? r.t + (k - r.tx) / Math.max(r.turkeySpeed(), 1.0) : -1;
            if (tCross - r.t >= 0.0 && tCross - r.t <= 0.3 && r.t >= r.airUntil) {
              r.doJump();
              r.events.push([r.t, `MC: JUMP for knife ${k.toFixed(0)} ft`]);
              break;
            }
          }
        }
      }
      r.step();
    }
    results.push({ run: i + 1, outcome: r.outcome, t: r.t, x: r.tx, corn: r.corn.size, hides: r.hidesOk, feathers: r.feathers, score: r.finalScore() });
  }
  return results;
}
