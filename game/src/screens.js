// screens.js — Title screen + end screens ESCAPED / CAUGHT (full English, D10).
// Title: big "EMBER ESCAPE" title; Saffron + Farmer Crisp in the dusk farmyard;
// "START RUN" button; one line of how to play; next-run seed line;
// oven warning ("Beware the oven — it cannot be jumped.").
// End screens: firm panel + final score + breakdown + "PLAY AGAIN" button.
import { PALETTE, vgrad } from './palette.js';
import { scoreBreakdown } from './score.js';

function panel(ctx, x, y, w, h, s) {
  ctx.fillStyle = 'rgba(46,30,18,0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12 * s);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudAccent;
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12 * s);
  ctx.stroke();
}

function bigButton(ctx, x, y, w, h, label, s) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#FFB83C');
  g.addColorStop(1, '#E89B0A');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10 * s);
  ctx.fill();
  ctx.fillStyle = '#2E1E12';
  ctx.font = `bold ${Math.round(26 * s)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1 * s);
  return { x, y, w, h };
}

export function drawTitle(ctx, w, h, s, seed) {
  // Title large with shadow.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(30,15,5,0.55)';
  ctx.font = `bold ${Math.round(84 * s)}px Arial, sans-serif`;
  ctx.fillText('EMBER ESCAPE', w / 2 + 4 * s, 148 * s + 4 * s);
  const titleG = ctx.createLinearGradient(0, 70 * s, 0, 150 * s);
  titleG.addColorStop(0, '#FFD23C');
  titleG.addColorStop(1, '#FF7A1E');
  ctx.fillStyle = titleG;
  ctx.fillText('EMBER ESCAPE', w / 2, 148 * s);

  ctx.fillStyle = '#FFF3D6';
  ctx.font = `${Math.round(24 * s)}px Arial, sans-serif`;
  ctx.fillText('A turkey Thanksgiving escape — outrun Farmer Crisp to the Pasture Gate!', w / 2, 196 * s);

  // How to play + warning oven.
  panel(ctx, w / 2 - 330 * s, 232 * s, 660 * s, 96 * s, s);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = `bold ${Math.round(21 * s)}px Arial, sans-serif`;
  ctx.fillText('SPACE — Jump  ·  DOWN — Hide  ·  SHIFT — Dash', w / 2, 268 * s);
  ctx.fillStyle = '#FFB83C';
  ctx.font = `${Math.round(19 * s)}px Arial, sans-serif`;
  ctx.fillText('Beware the oven — it cannot be jumped.', w / 2, 300 * s);

  // Button START RUN (middle).
  const btn = bigButton(ctx, w / 2 - 130 * s, 368 * s, 260 * s, 62 * s, 'START RUN', s);

  ctx.fillStyle = 'rgba(255,243,214,0.9)';
  ctx.font = `${Math.round(18 * s)}px Arial, sans-serif`;
  ctx.fillText(`SEED #${seed} — NEXT RUN`, w / 2, 622 * s);
  ctx.fillText('Run 1,000 ft from the barnyard to the Pasture Gate. Lose all 3 feathers and you are Thanksgiving dinner.', w / 2, 654 * s);
  return { startButton: btn };
}

function endPanel(ctx, w, h, s, run, title, subtitle) {
  const bd = scoreBreakdown(run);
  // Panel raised + shortened (y 70..370) so the scene behind it stays visible:
  // the Pasture Gate label (y ~420) and the oven / farmer / turkey at the
  // ground line are no longer covered by the panel (K4-8, K4-9). The PLAY AGAIN
  // button stays at y 516 — the established click spot.
  panel(ctx, w / 2 - 430 * s, 70 * s, 860 * s, 300 * s, s);
  ctx.textAlign = 'center';
  ctx.fillStyle = title.startsWith('ESCAPED') ? '#FFD23C' : '#FF7A5A';
  ctx.font = `bold ${Math.round(48 * s)}px Arial, sans-serif`;
  ctx.fillText(title, w / 2, 142 * s);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = `${Math.round(22 * s)}px Arial, sans-serif`;
  ctx.fillText(subtitle, w / 2, 182 * s);

  ctx.font = `bold ${Math.round(26 * s)}px Arial, sans-serif`;
  ctx.fillStyle = '#FFF3D6';
  ctx.fillText(`SCORE ${bd.total.toLocaleString('en-US')}  ·  DISTANCE ${bd.distance.toLocaleString('en-US')} FT  ·  ${run.feathers} ${run.feathers === 1 ? 'FEATHER' : 'FEATHERS'} LEFT`, w / 2, 238 * s);
  ctx.font = `${Math.round(19 * s)}px Arial, sans-serif`;
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  ctx.fillText(`Distance ${bd.distance} + Corn ${bd.corn} x 25 = ${bd.cornPts} + Hide ${bd.hides} x 50 = ${bd.hidePts}${bd.escapePts ? ` + Escape ${bd.escapePts}` : ''}`, w / 2, 272 * s);
  ctx.fillText(`Corn ${bd.corn} / 12  ·  Hides ${bd.hides}  ·  Time ${run.t.toFixed(2)} s`, w / 2, 304 * s);
  ctx.fillText('Gap at the end: ' + Math.max(0, run.gap).toFixed(1) + ' ft', w / 2, 334 * s);

  const btn = bigButton(ctx, w / 2 - 130 * s, 516 * s, 260 * s, 62 * s, 'PLAY AGAIN', s);
  return { playAgainButton: btn };
}

export function drawEscaped(ctx, w, h, s, run) {
  return endPanel(ctx, w, h, s, run, 'ESCAPED!', 'Saffron slipped past Farmer Crisp!');
}

export function drawCaught(ctx, w, h, s, run) {
  const reason = run.outcome ? run.outcome[1] : 'CAUGHT BY FARMER';
  const title = reason === 'OUT OF FEATHERS' ? 'OUT OF FEATHERS!' : reason === 'FOUND HIDING' ? 'FOUND HIDING!' : 'CAUGHT BY FARMER CRISP';
  return endPanel(ctx, w, h, s, run, title, 'Saffron became Thanksgiving dinner!');
}
