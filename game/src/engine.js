// engine.js — Simulation engine for turkey-run-game-01 V5.
// LINE-BY-LINE PORT of sim/sim.py (K2, dt = 0.002 s, integer step counter,
// 6-decimal rounding each step). Gap is NEVER stored: it is always derived
// as turkey_x - farmer_x, so oven knockback, hide gap reset, dash, and slow
// automatically affect the gap (V4 lesson N1).
// No Bell Surge: every effect ends on its own timer (V4 lesson N2).
import { RULES, computeScore } from './rules.js';

const R6 = (x) => Math.round(x * 1e6) / 1e6;

export class Run {
  constructor() {
    this.n = 0;                 // counter step (integer round; t = n*DT)
    this.t = 0.0;
    this.tx = 0.0;              // position turkey (ft)
    this.fx = -RULES.GAP_START; // position farmer (ft)
    this.feathers = RULES.FEATHERS_START;
    this.corn = new Set();
    this.hidesOk = 0;
    this.slowUntil = -1.0;
    this.dashUntil = -1.0;
    this.dashReadyAt = 0.0;
    this.airUntil = -1.0;
    this.hiding = false;
    this.hideUntil = -1.0;
    this.hideStartGap = null;
    this.ovenDone = new Set();
    this.knifeDone = new Set();
    this.outcome = null;        // ['ESCAPED', ...] | ['CAUGHT', reason]
    this.events = [];           // [t, text] event log
    this.dashesUsed = 0;
    this.hidesTried = 0;
  }

  get gap() { return this.tx - this.fx; } // ALWAYS derived from position

  get runningScore() {
    return computeScore(this.tx, this.corn.size, this.hidesOk, false);
  }

  farmerSpeed() {
    if (this.hiding) return RULES.FARMER_SEARCH;
    return RULES.FARMER_CHASE;
  }

  turkeySpeed() {
    if (this.hiding) return 0.0;
    if (this.t < this.dashUntil) return RULES.DASH_SPEED;
    if (this.t < this.slowUntil) return RULES.SLOW_SPEED;
    return RULES.TURKEY_RUN;
  }

  stateName() {
    if (this.hiding) return 'HIDE';
    if (this.t < this.dashUntil) return 'DASH';
    if (this.t < this.slowUntil) return 'SLOW';
    return 'RUN';
  }

  doJump() {
    this.airUntil = this.t + RULES.JUMP_DUR;
  }

  doDash() {
    if (this.t >= this.dashReadyAt && !this.hiding) {
      this.dashUntil = this.t + RULES.DASH_DUR;
      this.dashReadyAt = this.t + RULES.DASH_CD;
      this.dashesUsed += 1;
      return true;
    }
    return false;
  }

  doHide() {
    if (!this.hiding) {
      this.hiding = true;
      this.hideUntil = this.t + RULES.HIDE_SEARCH;
      this.hideStartGap = this.gap;
      this.hidesTried += 1;
      return true;
    }
    return false;
  }

  // One step of dt = 0.002 seconds. Order exactly as in sim.py:
  // 1 motion, 2 corn, 3 knife, 4 oven, 5 hide end, 6 farmer meets the turkey at the hiding spot,
  // 7 ESCAPED takes precedence, 8 sentuhan farmer.
  step() {
    const prevTx = this.tx;
    this.fx = R6(this.fx + this.farmerSpeed() * RULES.DT);
    this.tx = R6(this.tx + this.turkeySpeed() * RULES.DT);
    this.n += 1;
    this.t = R6(this.n * RULES.DT);
    // 2. corn: collected when passed
    for (const c of RULES.CORN_FT) {
      if (!this.corn.has(c) && prevTx < c && c <= this.tx) this.corn.add(c);
    }
    // 3. knife: hit when crossing the knife x while NOT airborne
    for (const k of RULES.KNIVES_FT) {
      if (!this.knifeDone.has(k) && prevTx < k && k <= this.tx) {
        this.knifeDone.add(k);
        if (this.t < this.airUntil) {
          this.events.push([this.t, `knife ${k.toFixed(0)} ft: jumped clean -> safe`]);
        } else {
          this.feathers -= 1;
          this.slowUntil = this.t + RULES.SLOW_DUR;
          this.events.push([this.t, `knife ${k.toFixed(0)} ft: HIT -> feathers ${this.feathers}, SLOW ${RULES.SLOW_SPEED} ft/s ${RULES.SLOW_DUR} s`]);
          if (this.feathers <= 0) { this.outcome = ['CAUGHT', 'OUT OF FEATHERS']; return; }
        }
      }
    }
    // 4. oven (once per oven): -1 feather + knockback tx -= 20 ft
    for (const o of RULES.OVENS_FT) {
      if (!this.ovenDone.has(o) && prevTx < o && o <= this.tx) {
        this.ovenDone.add(o);
        this.feathers -= 1;
        this.tx = R6(this.tx - RULES.OVEN_KNOCKBACK_FT);
        this.events.push([this.t, `oven ${o.toFixed(0)} ft: BLAST -> feathers ${this.feathers}, knockback -${RULES.OVEN_KNOCKBACK_FT.toFixed(0)} ft, tx ${this.tx.toFixed(1)} ft, gap ${this.gap.toFixed(1)} ft`]);
        if (this.feathers <= 0) { this.outcome = ['CAUGHT', 'OUT OF FEATHERS']; return; }
      }
    }
    // 5. hide end: succeeds after a full 3.0 s; gap resets to 90 ft
    if (this.hiding && this.t >= this.hideUntil) {
      this.hiding = false;
      this.hidesOk += 1;
      this.fx = this.tx - RULES.HIDE_RESET_GAP;
      this.events.push([this.t, `hide SUCCESS (start gap ${this.hideStartGap.toFixed(1)} ft) -> +${RULES.HIDE_PTS}, gap reset ${RULES.HIDE_RESET_GAP.toFixed(0)} ft`]);
    }
    // 6. farmer reaches the hiding spot while the turkey is still hiding -> caught
    if (this.hiding && this.gap <= 0) { this.outcome = ['CAUGHT', 'FOUND HIDING']; return; }
    // 7. ESCAPED takes precedence over CAUGHT if both happen on the same step
    if (this.tx >= RULES.TRACK_FT) { this.outcome = ['ESCAPED', 'PASTURE GATE']; return; }
    // 8. farmer touch
    if (this.gap <= 0) { this.outcome = ['CAUGHT', 'CAUGHT BY FARMER']; return; }
  }

  finalScore() {
    const esc = this.outcome && this.outcome[0] === 'ESCAPED';
    return computeScore(this.tx, this.corn.size, this.hidesOk, esc);
  }
}

// Run one run with schedule action; return Run.
// actions: [[time, 'jump'|'dash'|'hide'], ...] or ['jump_before', xKnife]
// or ['dash_at', xFt] — exactly as simulate() in sim.py.
export function simulate(actions, maxT = 120.0) {
  const r = new Run();
  let ai = 0;
  const timed = actions.filter((a) => typeof a[0] === 'number').sort((a, b) => a[0] - b[0]);
  const triggers = actions.filter((a) => a[0] === 'jump_before' || a[0] === 'dash_at').slice();
  while (r.outcome === null && r.t < maxT) {
    while (ai < timed.length && timed[ai][0] <= r.t) {
      const [, a] = timed[ai];
      if (a === 'jump') { r.doJump(); r.events.push([r.t, 'action: JUMP']); }
      else if (a === 'dash') { const ok = r.doDash(); r.events.push([r.t, `action: DASH ${ok ? 'ok' : 'FAILED (cooldown/hide)'}`]); }
      else if (a === 'hide') { r.doHide(); r.events.push([r.t, `action: HIDE start (gap ${r.gap.toFixed(1)} ft)`]); }
      ai += 1;
    }
    for (const [kind, kx] of triggers.slice()) {
      if (kind === 'jump_before' && !r.knifeDone.has(kx) && r.tx >= kx - 12.0 && r.t >= r.airUntil) {
        r.doJump();
        r.events.push([r.t, `action: JUMP 12 ft before knife ${kx.toFixed(0)} ft`]);
        triggers.splice(triggers.indexOf(triggers.find((x) => x[0] === kind && x[1] === kx)), 1);
      } else if (kind === 'dash_at' && r.tx >= kx) {
        if (r.doDash()) r.events.push([r.t, `action: DASH at ${kx.toFixed(0)} ft (gap ${r.gap.toFixed(1)} ft)`]);
        triggers.splice(triggers.indexOf(triggers.find((x) => x[0] === kind && x[1] === kx)), 1);
      }
    }
    r.step();
  }
  return r;
}
