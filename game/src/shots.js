// shots.js — Screenshot staging from REAL gameplay.
// `?replay=sim1&seed=517&freeze=27` — the run is really played by the replay
// (input through the same handler as the keyboard), then the loop is FROZEN
// when run.t reaches exactly 27.00 seconds (Sim1 checkpoint: x=822.50 ft,
// gap=47.50 ft, score 1,147, state DASH). Numbers in the frame are game numbers,
// not hand-written ones. `freeze=escape|caught` freezes when the mode changes.
// This file ONLY freezes — it never writes state.
export function parseShotQuery(search) {
  const q = new URLSearchParams(search);
  return {
    seed: q.get('seed') ? Number(q.get('seed')) : null,
    replay: q.get('replay') || null,       // 'sim1' | 'sim2' | 'sim3' | null
    freeze: q.get('freeze') || null,       // seconds (e.g. '27') | 'escape' | 'caught'
    autostart: q.get('autostart') === '1',
  };
}

// Should the loop freeze now? Called every frame by main.js.
export function shouldFreeze(query, mode, run) {
  if (!query.freeze) return false;
  if (query.freeze === 'escape') return mode === 'ESCAPED';
  if (query.freeze === 'caught') return mode === 'CAUGHT';
  const ft = Number(query.freeze);
  if (Number.isFinite(ft) && run) return run.t >= ft;
  return false;
}
