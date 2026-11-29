// random.js — Seeded RNG (mulberry32) for VISUAL props only.
// Knife/oven/corn positions are FIXED in every run (design-rules.md §1); the
// seed only shuffles haystacks, fences, pumpkins, leaves — variation between
// runs comes from player decisions, not from randomized hazards.
export function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fresh seed from the time (used on the live path); replays use an explicit seed.
export function freshSeed() {
  return (Math.floor(Math.random() * 900) + 100);
}
