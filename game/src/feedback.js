// feedback.js — Feedback VISIBLE in the frame (criterion 3, visual side).
// E2 run dust (≥15 light-brown pixels behind the turkey's feet while RUN),
// E3 dash motion lines (≥3 lines behind the turkey while DASH),
// E6 "!" SPOTTED mark, red, ≥24 px above the farmer while gap < 20 ft,
// E7 screen shake on knife/oven hit (frame shifts ≥2 px + red edge),
// E8 autumn leaf confetti on the escaped shot (≥20 orange/red leaves in the air).
import { PALETTE } from './palette.js';

// Run dust (E2): particles behind the turkey's feet — position from game time.
export function runDust(t, sx, groundY, s) {
  const puffs = [];
  for (let i = 0; i < 6; i++) {
    const ph = (t * 2 + i * 0.33) % 1;
    puffs.push({
      x: sx - (18 + ph * 26) * s,
      y: groundY - 2 * s - ph * 10 * s,
      r: (3 + ph * 4) * s,
      a: 0.65 * (1 - ph),
    });
  }
  return puffs;
}

export function drawRunDust(ctx, t, sx, groundY, s) {
  for (const p of runDust(t, sx, groundY, s)) {
    ctx.fillStyle = `rgba(216,178,110,${p.a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Dash motion lines (E3): at least 3 lines behind the turkey while DASHING.
export function drawDashLines(ctx, sx, cy, s) {
  ctx.strokeStyle = 'rgba(255,243,214,0.85)';
  ctx.lineWidth = 2.5 * s;
  for (let i = 0; i < 4; i++) {
    const y = cy - 18 * s + i * 12 * s;
    ctx.beginPath();
    ctx.moveTo(sx - 34 * s, y);
    ctx.lineTo(sx - 78 * s - (i % 2) * 14 * s, y);
    ctx.stroke();
  }
}

// SPOTTED mark (E6): gap < 20 ft — red "!" glyph, at least 24 px tall, above
// the farmer. Drawn large (48 px font) with a dark outline so it reads as an
// exclamation mark, not a thin red line (K4-10: measured 23x5 px before).
export function drawSpotted(ctx, sx, topY, s) {
  ctx.save();
  ctx.font = `bold ${Math.round(48 * s)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 6 * s;
  ctx.strokeStyle = 'rgba(46,30,18,0.9)';
  ctx.strokeText('!', sx, topY);
  ctx.fillStyle = PALETTE.dangerRed;
  ctx.fillText('!', sx, topY);
  ctx.restore();
}

// Screen shake (E7): frame offset when newly hit (0.25 seconds) + red edge.
export function shakeOffset(t, lastHitT) {
  const dt = t - lastHitT;
  if (dt < 0 || dt > 0.25) return { x: 0, y: 0 };
  const m = 1 - dt / 0.25;
  return { x: Math.sin(t * 90) * 4 * m, y: Math.cos(t * 77) * 3 * m };
}

export function drawHitFrame(ctx, w, h, t, lastHitT) {
  const dt = t - lastHitT;
  if (dt < 0 || dt > 0.4) return;
  ctx.save();
  ctx.strokeStyle = `rgba(232,50,30,${(0.9 * (1 - dt / 0.4)).toFixed(2)})`;
  ctx.lineWidth = 14;
  ctx.strokeRect(0, 0, w, h);
  ctx.restore();
}

// Autumn leaf confetti (E8): at least 20 orange/red leaves in the air — ESCAPED screen.
export function drawLeafConfetti(ctx, w, h, t, s) {
  const leaves = [PALETTE.leafOrange, PALETTE.leafRed, PALETTE.leafGold];
  for (let i = 0; i < 26; i++) {
    const x = ((i * 97.3 + t * 22) % (w + 40)) - 20;
    const y = ((i * 53.7 + t * 46) % (h * 0.75)) + 30;
    const rot = t * 1.5 + i;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = leaves[i % 3];
    ctx.beginPath();
    ctx.ellipse(0, 0, 7 * s, 4.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
