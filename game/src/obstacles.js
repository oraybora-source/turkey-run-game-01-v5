// obstacles.js — Carving knives + corn + hiding-spot placement.
// FIXED positions (design-rules.md §1): knives 300/650/900 ft, ovens 500/800 ft,
// corn 12 pieces. Hide spots: haystacks in the Barnyard, flour sacks / crates
// in the Kitchen — spread about every ~150 ft (seed places ±1), so there is
// always a hide spot near any hide point. K2 requires hide spots at 320 ft and
// 520 ft for seed #517 runs (the Sim1 hides happen at both points).
import { RULES } from './rules.js';
import { createRng } from './random.js';

// Hide spot: {x, kind: 'hay'|'sack'|'crate', zone}. Spots at 320 + 520 ft MUST exist
// (Sim1 hide points); the rest come from the seed (visuals + player choice).
export function buildHideSpots(seed) {
  const rng = createRng(seed * 7919 + 13);
  const spots = [
    { x: 170, kind: 'hay', zone: 'BARNYARD' },
    { x: 320, kind: 'hay', zone: 'BARNYARD' },
    { x: 470, kind: 'hay', zone: 'BARNYARD' },
    { x: 520, kind: 'hay', zone: 'BARNYARD' },
    { x: 640, kind: 'sack', zone: 'KITCHEN' },
    { x: 730, kind: 'crate', zone: 'KITCHEN' },
    { x: 860, kind: 'sack', zone: 'KITCHEN' },
    { x: 950, kind: 'crate', zone: 'KITCHEN' },
  ];
  // Small visual jitter from the seed (±6 ft) — does not change mechanics (hiding is
  // allowed anywhere; a spot is only a visual marker for a hiding place).
  for (const s of spots) {
    if (s.x !== 320 && s.x !== 520) s.x += Math.round((rng() - 0.5) * 12);
  }
  return spots;
}

// Props background from seed: fence, pumpkin, leaf, jars — position visual only.
export function buildProps(seed) {
  const rng = createRng(seed * 104729 + 7);
  const props = [];
  for (let x = 40; x < 1000; x += 55 + Math.floor(rng() * 70)) {
    const kind = rng();
    props.push({
      x,
      kind: kind < 0.4 ? 'fence' : kind < 0.65 ? 'pumpkin' : kind < 0.85 ? 'leaves' : 'pot',
      j: rng(),
    });
  }
  return props;
}

export function knifeAt(xFt) {
  return RULES.KNIVES_FT.includes(xFt);
}

export function cornAt(xFt) {
  return RULES.CORN_FT.includes(xFt);
}
