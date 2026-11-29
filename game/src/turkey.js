// turkey.js — Turkey Saffron: movement state + shaded drawing.
// Style: stylized shaded (not realistic, not flat) — egg-shaped body with
// 2 tones + ember highlight, tail of 5 gradient feathers, orange legs with
// 3 toes, eyes facing right (running direction), yellow beak + red wattle.
// Run animation: 8 frames (alternating legs + 2 px body bob); jump stretches
// the body and tucks the legs; dash elongates the body; hide crouches low.
import { PALETTE, vgrad } from './palette.js';

// Fase animation run from time game (8 frame per second run).
export function runPhase(t) {
  return (t * 8) % (Math.PI * 2);
}

// Jump height (px, parabola) from remaining air time: airLeft 0..0.6 s.
export function jumpLiftPx(airLeft) {
  const u = Math.max(0, Math.min(1, airLeft / 0.6)); // 1 when new jump
  return Math.sin(u * Math.PI) * 46;
}

// Saffron drawing. ctx: canvas; sx: screen position (px, body centre);
// groundY: ground y; s: scale; opts: {t, state, airLeft, dashing, hiding, phase}
export function drawTurkey(ctx, sx, groundY, s, opts) {
  const { t, state, airLeft = 0, dashing = false, hiding = false } = opts;
  const phase = runPhase(t);
  const bob = state === 'RUN' ? Math.sin(phase * 2) * 2 * s : 0;
  const lift = airLeft > 0 ? jumpLiftPx(airLeft) : 0;
  const stretch = dashing ? 1.18 : airLeft > 0 ? 1.08 : 1.0;
  const squash = dashing ? 0.88 : hiding ? 0.72 : 1.0;
  const cx = sx;
  const cy = groundY - 34 * s * squash - lift;

  // E10 — ground shadow (dark blob + soft edge), width at least 60% of the character width.
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,5,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 4 * s, 34 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(stretch, squash);

  // Tail: 5 feather gradient orange-brown, spread to upper-left.
  for (let i = 0; i < 5; i++) {
    const ang = -0.5 - i * 0.32; // fan to upper-left
    const len = (30 + (i === 2 ? 8 : 0)) * s;
    ctx.save();
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, -len, 0);
    g.addColorStop(0, PALETTE.tailLight);
    g.addColorStop(0.6, PALETTE.tailDark);
    g.addColorStop(1, PALETTE.tailHi);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(-len / 2, 0, len / 2, 7 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,5,0.5)';
    ctx.lineWidth = 1 * s;
    ctx.beginPath();
    ctx.moveTo(-4 * s, 0);
    ctx.lineTo(-len + 4 * s, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Body: round egg, gradient bright-top → dark-bottom + highlight ember.
  const bodyG = ctx.createLinearGradient(0, -26 * s, 0, 22 * s);
  bodyG.addColorStop(0, PALETTE.turkeyHi);
  bodyG.addColorStop(0.45, PALETTE.turkeyLight);
  bodyG.addColorStop(1, PALETTE.turkeyDark);
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26 * s, 24 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ember highlight on the right side (oven light from the lower right).
  ctx.fillStyle = 'rgba(255,150,60,0.35)';
  ctx.beginPath();
  ctx.ellipse(10 * s, 2 * s, 12 * s, 15 * s, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Wing: darker ellipse + bright edge.
  const wingG = ctx.createLinearGradient(-14 * s, -10 * s, 6 * s, 10 * s);
  wingG.addColorStop(0, PALETTE.turkeyLight);
  wingG.addColorStop(1, PALETTE.turkeyDark);
  ctx.fillStyle = wingG;
  ctx.beginPath();
  ctx.ellipse(-4 * s, 2 * s, 14 * s, 10 * s, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.turkeyHi;
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.ellipse(-4 * s, 2 * s, 14 * s, 10 * s, -0.35, 0.3, Math.PI - 0.6);
  ctx.stroke();

  // Legs: orange, 3 toes; alternating run animation; folded while jumping.
  ctx.strokeStyle = PALETTE.legOrange;
  ctx.lineWidth = 3 * s;
  ctx.lineCap = 'round';
  const legSwing = state === 'RUN' ? Math.sin(phase) * 8 * s : 0;
  const legSwing2 = state === 'RUN' ? Math.sin(phase + Math.PI) * 8 * s : 0;
  const legLen = airLeft > 0 ? 8 * s : 16 * s;
  for (const [dx, sw] of [[-6, legSwing], [6, legSwing2]]) {
    ctx.beginPath();
    ctx.moveTo(dx * s, 16 * s);
    ctx.lineTo((dx + sw / s) * s, 16 * s + legLen);
    ctx.stroke();
    // 3 toe
    const fx = (dx + sw / s) * s;
    const fy = 16 * s + legLen;
    ctx.lineWidth = 2 * s;
    for (const toe of [-4, 0, 4]) {
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + toe * s, fy + 4 * s);
      ctx.stroke();
    }
    ctx.lineWidth = 3 * s;
  }

  // Neck + head (upper right), facing right.
  const neckG = ctx.createLinearGradient(14 * s, -20 * s, 22 * s, -34 * s);
  neckG.addColorStop(0, PALETTE.turkeyLight);
  neckG.addColorStop(1, PALETTE.turkeyHi);
  ctx.fillStyle = neckG;
  ctx.beginPath();
  ctx.ellipse(16 * s, -24 * s, 7 * s, 12 * s, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Head
  const headG = ctx.createRadialGradient(20 * s, -36 * s, 2 * s, 20 * s, -36 * s, 11 * s);
  headG.addColorStop(0, PALETTE.skinLight);
  headG.addColorStop(1, PALETTE.skinDark);
  ctx.fillStyle = headG;
  ctx.beginPath();
  ctx.arc(20 * s, -36 * s, 10 * s, 0, Math.PI * 2);
  ctx.fill();
  // Eye white + pupil black facing right.
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(23 * s, -38 * s, 3.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1A0E06';
  ctx.beginPath();
  ctx.arc(24.5 * s, -38 * s, 1.7 * s, 0, Math.PI * 2);
  ctx.fill();
  // Beak yellow + pial red.
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(28 * s, -37 * s);
  ctx.lineTo(38 * s, -34 * s);
  ctx.lineTo(28 * s, -31 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(27 * s, -29 * s, 3 * s, 5 * s, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
