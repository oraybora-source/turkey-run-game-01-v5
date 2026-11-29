// difficulty.js — Zone Barnyard 0–600 ft → Kitchen 600–1,000 ft.
// Kitchen escalation is NOT farmer speed (46 ft/s in both zones), but HAZARD
// DENSITY: Barnyard 1 knife + 1 oven, Kitchen 2 knives + 1 oven.
// Zone transition at 600 ft: an open kitchen door (not a line on the floor).
import { RULES } from './rules.js';

export function zoneAt(xFt) {
  return xFt >= RULES.KITCHEN_START_FT ? 'KITCHEN' : 'BARNYARD';
}

export function zoneName(xFt) {
  return zoneAt(xFt) === 'KITCHEN' ? 'KITCHEN' : 'BARNYARD';
}

// Hazard per zone (for HUD + render): Barnyard knife 300 + oven 500;
// Kitchen knife 650 + oven 800 + knife 900.
export function hazardsInZone(zone) {
  if (zone === 'KITCHEN') return { knives: [650, 900], ovens: [800] };
  return { knives: [300], ovens: [500] };
}

// Distance to gate (ft) — used HUD + screen end.
export function distanceToGate(xFt) {
  return Math.max(0, RULES.TRACK_FT - xFt);
}
