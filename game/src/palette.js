// palette.js — Palette from art direction §0.4 of concept.md (winner C "Ember Escape").
// SHADED: every element has a bright tone + a shadow tone (differ ≥25 points
// in ≥1 RGB channel). Dusk sky, Kitchen tile wall, wooden floor, turkey,
// farmer, oven, corn, hay, HUD. All render colors come from this palette.
export const PALETTE = {
  // Sky dusk (Barnyard) + dusk via window (Kitchen)
  skyTop: '#E88A3C', skyMid: '#C85A28', skyLow: '#7A2E1D',
  sunCore: '#FFD23C', sunGlow: '#FF9A3C',
  // Wall Kitchen (tile krem gradient)
  tileLight: '#E8D9B8', tileDark: '#B89B6A', tileLine: '#A68A5A',
  // Floor wood Kitchen + ground Barnyard
  floorTop: '#8A5A2E', floorLow: '#4A2C12', floorShine: '#C89A5A',
  groundTop: '#B87A3A', groundLow: '#6A3A14',
  // Turkey Saffron
  turkeyLight: '#7A4A22', turkeyDark: '#3D2410', turkeyHi: '#A86A32',
  tailLight: '#C86A1E', tailDark: '#8A3D0A', tailHi: '#E89A3C',
  beak: '#FFC83C', wattle: '#C8321E', legOrange: '#E89A1E',
  // Farmer Farmer Crisp
  denimLight: '#5A6E8A', denimDark: '#2E3A4A', denimHi: '#7A90AA',
  skinLight: '#E8B88A', skinDark: '#B07A4A',
  apron: '#F4EAD6', apronStain: '#8A5A2A', hatStraw: '#D8B85A', hatDark: '#A68A32',
  boot: '#5A3A1E',
  // Iron oven + embers
  ironLight: '#4A4A52', ironDark: '#1E1E26', ironHi: '#6A6A78',
  emberHot: '#FF7A1E', emberCore: '#FFD23C', emberDeep: '#C8320A',
  // Corn, hay, sack
  cornLight: '#FFD23C', cornDark: '#E89B0A', cornLeaf: '#5A8A2E',
  hayLight: '#E8C86A', hayDark: '#B89B3A',
  sackLight: '#D8C8A8', sackDark: '#A68A62',
  // HUD + text
  hudBg: '#2E1E12', hudText: '#FFF3D6', hudAccent: '#FFB83C',
  // Effect
  steam: 'rgba(235,235,235,0.55)', dust: 'rgba(216,178,110,0.65)',
  leafOrange: '#E86A1E', leafRed: '#C8321E', leafGold: '#E8B83C',
  dangerRed: '#E8321E',
};

// Helper: vertical 2-tone gradient from the palette (used by the renderer in many places).
export function vgrad(ctx, x, y, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}
