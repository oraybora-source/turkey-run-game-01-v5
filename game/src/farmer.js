// farmer.js — Farmer Farmer Crisp: behavior + shaded drawing.
// Behavior (decision rules, design-rules.md §2):
//  1. Turkey visible and not hiding → CHASE: run 46 ft/s toward the turkey.
//  2. Turkey hiding → SEARCH: creep 10 ft/s toward the hiding spot; arrive
//     while the turkey is still hiding → catch; 3.0 s pass without arriving →
//     give up, gap resets to 90 ft, back to CHASE.
//  3. The farmer never stops, never walks backward, never waits.
//  4. No lunge / sprint / ranged attack — the only way he wins is closing the
//     gap to 0, or the turkey running out of feathers on hazards.
//  5. The farmer wins when the player plays badly (numbers in design-rules §4/§6).
// Drawing: deliberate human proportions (head : body = 1:5.5) — woven straw
// hat with texture, blue denim overalls with fold shading, white apron with
// sauce stains, brown boots, big reaching hands. No blocky humans / plain
// circle heads (GV-5.1).
import { PALETTE } from './palette.js';

// Mode farmer from state run: 'CHASE' | 'SEARCH'.
export function farmerMode(run) {
  return run.hiding ? 'SEARCH' : 'CHASE';
}

export function runPhase(t) {
  return (t * 7) % (Math.PI * 2);
}

// Farmer Crisp drawing. sx: screen position; groundY: ground y; s: scale;
// opts: {t, mode, gapFt} — gap used for pose hand reaching (more near,
// more reaching) and mark "!" drawn at feedback.js, not at here.
export function drawFarmer(ctx, sx, groundY, s, opts) {
  const { t, mode, gapFt } = opts;
  const phase = runPhase(t);
  const speed = mode === 'SEARCH' ? 0.35 : 1.0;
  const swing = Math.sin(phase * speed) * 9 * s;
  const bob = Math.sin(phase * speed * 2) * 2 * s;

  // E10 — shadow ground.
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,5,0.38)';
  ctx.beginPath();
  ctx.ellipse(sx, groundY + 4 * s, 30 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(sx, groundY - 52 * s - bob);

  // Legs: denim overalls, alternating; SEARCH = small creeping steps.
  ctx.strokeStyle = PALETTE.denimDark;
  ctx.lineWidth = 7 * s;
  ctx.lineCap = 'round';
  const step = mode === 'SEARCH' ? swing * 0.4 : swing;
  for (const [dx, sw] of [[-7, step], [7, -step]]) {
    ctx.beginPath();
    ctx.moveTo(dx * s, 6 * s);
    ctx.lineTo((dx + sw / s) * s, 50 * s);
    ctx.stroke();
    // Brown boots.
    ctx.fillStyle = PALETTE.boot;
    ctx.beginPath();
    ctx.ellipse((dx + sw / s + 4) * s, 50 * s, 8 * s, 4.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Body: overall denim gradient + fold shading.
  const bodyG = ctx.createLinearGradient(-16 * s, -44 * s, 16 * s, 8 * s);
  bodyG.addColorStop(0, PALETTE.denimHi);
  bodyG.addColorStop(0.5, PALETTE.denimLight);
  bodyG.addColorStop(1, PALETTE.denimDark);
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.roundRect(-16 * s, -46 * s, 32 * s, 54 * s, 8 * s);
  ctx.fill();
  // Denim folds (dark vertical lines).
  ctx.strokeStyle = 'rgba(30,45,60,0.45)';
  ctx.lineWidth = 1.5 * s;
  for (const lx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(lx * s, -40 * s);
    ctx.lineTo(lx * s, 2 * s);
    ctx.stroke();
  }
  // White apron, sauce-stained (front of the body).
  ctx.fillStyle = PALETTE.apron;
  ctx.beginPath();
  ctx.roundRect(-11 * s, -34 * s, 22 * s, 40 * s, 5 * s);
  ctx.fill();
  ctx.fillStyle = PALETTE.apronStain;
  ctx.beginPath();
  ctx.ellipse(-3 * s, -12 * s, 4 * s, 6 * s, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6 * s, 0 * s, 3 * s, 4 * s, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Arms: swinging while running; the right hand reaches forward when the gap is small.
  const reach = Math.max(0, Math.min(1, (60 - gapFt) / 60)); // 0 far, 1 near
  ctx.strokeStyle = PALETTE.denimLight;
  ctx.lineWidth = 6 * s;
  // Left arm (swinging behind).
  ctx.beginPath();
  ctx.moveTo(-14 * s, -36 * s);
  ctx.lineTo((-20 - swing / s * 0.6) * s, -12 * s);
  ctx.stroke();
  // Right arm reaching toward the turkey (right).
  ctx.beginPath();
  ctx.moveTo(14 * s, -36 * s);
  ctx.lineTo((20 + reach * 14 + swing / s * 0.4) * s, (-22 + reach * 6) * s);
  ctx.stroke();
  // Large hand (skin).
  ctx.fillStyle = PALETTE.skinLight;
  ctx.beginPath();
  ctx.arc((22 + reach * 14 + swing / s * 0.4) * s, (-22 + reach * 6) * s, 5 * s, 0, Math.PI * 2);
  ctx.fill();

  // Head: skin gradient.
  const headG = ctx.createRadialGradient(4 * s, -58 * s, 2 * s, 2 * s, -56 * s, 13 * s);
  headG.addColorStop(0, PALETTE.skinLight);
  headG.addColorStop(1, PALETTE.skinDark);
  ctx.fillStyle = headG;
  ctx.beginPath();
  ctx.arc(2 * s, -56 * s, 12 * s, 0, Math.PI * 2);
  ctx.fill();
  // Eye + angry brow, facing right.
  ctx.fillStyle = '#1A0E06';
  ctx.beginPath();
  ctx.arc(7 * s, -58 * s, 1.8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5A3A1E';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(3 * s, -63 * s);
  ctx.lineTo(10 * s, -61 * s);
  ctx.stroke();
  // Nose + growling mouth.
  ctx.fillStyle = PALETTE.skinDark;
  ctx.beginPath();
  ctx.moveTo(13 * s, -56 * s);
  ctx.lineTo(17 * s, -53 * s);
  ctx.lineTo(13 * s, -51 * s);
  ctx.closePath();
  ctx.fill();

  // Woven straw hat: wide brim + dome + woven lines.
  const hatG = ctx.createLinearGradient(-20 * s, -72 * s, 20 * s, -62 * s);
  hatG.addColorStop(0, PALETTE.hatStraw);
  hatG.addColorStop(1, PALETTE.hatDark);
  ctx.fillStyle = hatG;
  ctx.beginPath();
  ctx.ellipse(2 * s, -66 * s, 20 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2 * s, -66 * s, 10 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,95,30,0.7)';
  ctx.lineWidth = 1 * s;
  for (const hx of [-14, -7, 0, 7, 14]) {
    ctx.beginPath();
    ctx.ellipse(2 * s, -66 * s, Math.abs(hx) * s + 2, 5 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}
