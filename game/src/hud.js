// hud.js — Top HUD: score + distance + feathers + zone + dash cooldown.
// Format: "SCORE 1,147 · 822 FT · 1 FEATHER" — numbers from score.js / engine,
// not free text. Opaque HUD panel #2E1E12 with #FFF3D6 text (palette §0.4).
// The HUD panel gradient is one of the ≥8 gradients in the cover.
import { PALETTE, vgrad } from './palette.js';
import { runningScore } from './score.js';
import { zoneName } from './difficulty.js';

export function drawHud(ctx, run, w, s) {
  const h = 54 * s;
  // Panel: gradient dark + line bottom aksen.
  ctx.fillStyle = vgrad(ctx, 0, 0, h, '#3A2818', PALETTE.hudBg);
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.fillRect(0, h - 3 * s, w, 3 * s);

  const score = runningScore(run);
  const dist = Math.floor(run.tx);
  const feathers = run.feathers;
  const featherWord = feathers === 1 ? 'FEATHER' : 'FEATHERS';
  const zone = zoneName(run.tx);

  ctx.fillStyle = PALETTE.hudText;
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(24 * s)}px Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${score.toLocaleString('en-US')}`, 18 * s, h / 2);
  ctx.textAlign = 'center';
  ctx.fillText(`${dist.toLocaleString('en-US')} FT  ·  ${zone}`, w / 2, h / 2);
  ctx.textAlign = 'right';
  // Ikon feather small + jumlah.
  drawFeatherIcon(ctx, w - 150 * s, h / 2, 10 * s);
  ctx.fillText(`${feathers} ${featherWord}`, w - 18 * s, h / 2);

  // Dash cooldown: dark pill behind the bar + label, so the text reads on
  // the light Kitchen tiles as well as on the Barnyard sky (K4-7).
  ctx.fillStyle = 'rgba(46,30,18,0.92)';
  ctx.beginPath();
  ctx.roundRect(10 * s, h + 2 * s, 252 * s, 26 * s, 8 * s);
  ctx.fill();
  const cdFrac = Math.min(1, (run.t - (run.dashReadyAt - 4.0)) / 4.0);
  const ready = run.t >= run.dashReadyAt;
  ctx.fillStyle = 'rgba(255,243,214,0.25)';
  ctx.fillRect(18 * s, h + 11 * s, 110 * s, 6 * s);
  ctx.fillStyle = ready ? PALETTE.hudAccent : '#8A7A5A';
  ctx.fillRect(18 * s, h + 11 * s, 110 * s * cdFrac, 6 * s);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = `bold ${Math.round(13 * s)}px Arial, sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(ready ? 'DASH READY' : 'DASH...', 134 * s, h + 15 * s);
  ctx.textBaseline = 'alphabetic';
}

function drawFeatherIcon(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, PALETTE.tailLight);
  g.addColorStop(1, PALETTE.tailDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.55, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
