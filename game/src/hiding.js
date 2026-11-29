// hiding.js — Hide (take cover).
// The turkey stops (speed 0). The farmer stops chasing and creeps toward the
// hiding spot at 10 ft/s while searching. If the turkey stays hidden for a full
// 3.0 seconds → hide SUCCEEDS: +50 points, the farmer loses the trail, gap
// resets to 90 ft. Hide can only succeed if the gap at hide start is ≥ 30 ft
// (the farmer needs 30 ft ÷ 10 ft/s = 3.0 s to arrive — same as the search time).
// If the farmer arrives while the turkey is still hiding (gap ≤ 0) → CAUGHT
// ("FOUND HIDING"). Leaving hide before 3.0 s: no bonus, no reset. Jump is
// impossible while hiding. Step logic lives in engine.js; this file holds the
// decisions + labels + status for render/HUD.
import { RULES } from './rules.js';

// Can this hide succeed? (starting gap ≥ 30 ft — a rule, not a hint.)
export function hideCanSucceed(startGapFt) {
  return startGapFt >= RULES.HIDE_MIN_GAP;
}

// Time left until hide ends (seconds) — for the HUD indicator.
export function hideTimeLeft(run) {
  if (!run.hiding) return 0;
  return Math.max(0, run.hideUntil - run.t);
}

// Label spot hide according to zone (generic — hay none at kitchen;
// label "Hide in hay" FORBIDDEN, lesson kritik-K2 M6).
export function hideSpotLabel(zone) {
  return zone === 'KITCHEN' ? 'Hide behind the sacks' : 'Hide in the haystack';
}
