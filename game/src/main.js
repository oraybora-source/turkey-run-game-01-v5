// main.js — Main loop + state machine TITLE → RUN → ESCAPED / CAUGHT.
// Game "EMBER ESCAPE" (V5, built from scratch): turkey Saffron runs 1,000 ft
// from the Barnyard to the Pasture Gate, chased by Farmer Crisp, dodging
// carving knives and ovens.
// Fixed step dt = 0.002 s (same as sim/sim.py) — the browser logic and the
// Python simulation run THE SAME RULES (engine.js is a port of sim.py).
import { RULES } from './rules.js';
import { Run } from './engine.js';
import { createRng, freshSeed } from './random.js';
import { attachControls } from './controls.js';
import { buildHideSpots, buildProps } from './obstacles.js';
import { renderFrame, VIEW_W, VIEW_H } from './render.js';
import { parseShotQuery, shouldFreeze } from './shots.js';
import { createReplayPlayer, SIM1_ACTIONS, SIM2_ACTIONS, SIM3_ACTIONS } from './replay.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const query = parseShotQuery(window.location.search);
const seed = query.seed ?? freshSeed();

const scene = {
  mode: 'TITLE',
  run: null,          // Run (engine.js) when RUN/ESCAPED/CAUGHT; dummy when TITLE
  seed,
  hideSpots: buildHideSpots(seed),
  props: buildProps(seed),
  lastHitT: -99,
  frozen: false,
  buttons: {},
};

let replayPlayer = null;

function buildTitleRun() {
  const r = new Run();
  r.tx = 60; r.fx = 5; // Saffron + Crisp at farmyard dusk (title)
  return r;
}

function startRun(nextSeed) {
  const s = nextSeed ?? freshSeed();
  scene.seed = s;
  scene.hideSpots = buildHideSpots(s);
  scene.props = buildProps(s);
  scene.run = new Run();
  scene.lastHitT = -99;
  scene.frozen = false;
  scene.mode = 'RUN';
  replayPlayer = null;
  if (query.replay === 'sim1') replayPlayer = createReplayPlayer(SIM1_ACTIONS);
  else if (query.replay === 'sim2') replayPlayer = createReplayPlayer(SIM2_ACTIONS);
  else if (query.replay === 'sim3') replayPlayer = createReplayPlayer(SIM3_ACTIONS);
}

// --- Input (keyboard + click) — ONE path with replay: both call
// doJump/doHide/doDash, which are the same in the engine.
function doJump() {
  if (scene.mode !== 'RUN' || scene.frozen || !scene.run) return;
  if (scene.run.hiding) return; // no jump while hiding
  scene.run.doJump();
  scene.run.events.push([scene.run.t, 'action: JUMP']);
}
function doHide() {
  if (scene.mode !== 'RUN' || scene.frozen || !scene.run) return;
  const r = scene.run;
  if (r.hiding) {
    // Exit hide early: no bonus, no reset (see §1 of the design rules).
    r.hiding = false;
    r.hideUntil = -1;
    r.hideStartGap = null;
    r.events.push([r.t, 'action: EXIT HIDE early']);
    return;
  }
  r.doHide();
  r.events.push([r.t, `action: HIDE start (gap ${r.gap.toFixed(1)} ft)`]);
}
function doDash() {
  if (scene.mode !== 'RUN' || scene.frozen || !scene.run) return;
  const ok = scene.run.doDash();
  scene.run.events.push([scene.run.t, `action: DASH ${ok ? 'ok' : 'FAILED (cooldown/hide)'}`]);
}
function confirm() {
  if (scene.mode === 'TITLE') startRun(scene.seed);
  else if (scene.mode === 'ESCAPED' || scene.mode === 'CAUGHT') startRun();
}
function click(x, y) {
  const b = scene.buttons.startButton || scene.buttons.playAgainButton;
  if (b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) confirm();
}

attachControls(canvas, { jump: doJump, hide: doHide, dash: doDash, confirm, click });

// --- Loop: rAF → accumulate real dt → step the engine at dt=0.002.
let lastNow = performance.now();
let acc = 0;
function frame(now) {
  const dtMs = Math.min(100, now - lastNow);
  lastNow = now;
  if (scene.mode === 'RUN' && !scene.frozen) {
    acc += dtMs / 1000;
    let steps = 0;
    while (acc >= RULES.DT && steps < 400) {
      acc -= RULES.DT;
      steps += 1;
      const r = scene.run;
      const feathersBefore = r.feathers;
      if (replayPlayer) replayPlayer.apply(r);
      r.step();
      if (r.feathers < feathersBefore) scene.lastHitT = r.t;
      if (r.outcome) {
        scene.mode = r.outcome[0] === 'ESCAPED' ? 'ESCAPED' : 'CAUGHT';
        scene.lastHitT = -99; // clear the hit flash so no red edge survives onto the end screen (K4-11)
        break;
      }
      if (shouldFreeze(query, scene.mode, r)) {
        scene.frozen = true;
        break;
      }
    }
    if (steps >= 400) acc = 0; // avoid spiralling when the tab is inactive
  }
  renderFrame(ctx, scene);
  requestAnimationFrame(frame);
}

// --- Boot.
scene.run = buildTitleRun();
if (query.autostart || query.replay) startRun(seed);
requestAnimationFrame(frame);

// --- Expose for driver playtest (CDP): read state live + freeze + start restart.
// Not a cheat: every action still goes through the same engine.
window.__game = {
  get mode() { return scene.mode; },
  get run() { return scene.run; },
  get seed() { return scene.seed; },
  get frozen() { return scene.frozen; },
  get state() {
    const r = scene.run;
    return r ? {
      mode: scene.mode, t: r.t, x: r.tx, gap: r.gap, feathers: r.feathers,
      score: r.outcome ? r.finalScore() : r.runningScore, corn: r.corn.size, hides: r.hidesOk,
      state: r.stateName(), outcome: r.outcome, frozen: scene.frozen,
    } : { mode: scene.mode };
  },
  freeze() { scene.frozen = true; },
  unfreeze() { scene.frozen = false; },
  startRun: (s) => startRun(s),
};
