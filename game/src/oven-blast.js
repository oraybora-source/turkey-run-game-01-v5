// oven-blast.js — HOOK: Oven Blast Rhythm.
// The oven explodes on a visible rhythm: embers glow bright → the oven door
// gapes → blast + flying embers + knockback −20 ft. The blast is this game's
// signature moment: the only hazard that cannot be jumped, and the only one
// that pushes the turkey TOWARD the farmer. The hook has its own file (this
// one) and shows in the hero image as an ember blast (shot 1: oven 800 ft
// exploded 0.61 s earlier — embers still flying, effect E4).
// Knockback mechanics live in engine.js; this file: visual warning, blast,
// embers, steam, and the iron oven drawing.
import { RULES } from './rules.js';
import { PALETTE } from './palette.js';

// Oven status at a given t, from the run state:
//  'idle' (not yet passed) | 'warning' (turkey < 60 ft before the oven — embers swell)
//  | 'blown' (already exploded; embers flying 0–2 seconds afterward).
export function ovenStatus(run, ovenX) {
  if (run.ovenDone.has(ovenX)) return 'blown';
  if (run.tx > ovenX - 60 && run.tx < ovenX) return 'warning';
  return 'idle';
}

// Time since that oven's blast (seconds) — from the engine event log.
export function timeSinceBlast(run, ovenX) {
  for (let i = run.events.length - 1; i >= 0; i--) {
    const [t, msg] = run.events[i];
    if (msg.startsWith(`oven ${ovenX.toFixed(0)} ft: BLAST`)) return run.t - t;
  }
  return Infinity;
}

// Flying embers (E4): deterministic particles from the oven seed — at least 10 pixels
// orange-red at around oven 0–2 second after blast.
export function blastEmbers(ovenX, sinceBlast) {
  const embers = [];
  if (sinceBlast < 0 || sinceBlast > 2) return embers;
  for (let i = 0; i < 14; i++) {
    const a = (i * 2.39996) % (Math.PI * 2); // golden angle — spread even
    const r = 12 + sinceBlast * 55 + (i % 5) * 7;
    embers.push({
      dx: Math.cos(a) * r,
      dy: -Math.abs(Math.sin(a)) * r * 0.9 - sinceBlast * 18,
      r: 2.5 + (i % 3),
      hot: i % 3 === 0,
    });
  }
  return embers;
}

// Large iron oven drawing. sx: screen position; groundY: ground y; s: scale;
// status: 'idle'|'warning'|'blown'; sinceBlast: second since blast.
export function drawOven(ctx, sx, groundY, s, status, sinceBlast) {
  const w = 92 * s, h = 104 * s;
  const x0 = sx - w / 2, y0 = groundY - h;

  // E12 — floor reflection: a bright line below the oven, plus a soft warm
  // glow pool on the wood. Must read clearly brighter than the floor (K4-4).
  ctx.fillStyle = 'rgba(255,140,50,0.30)';
  ctx.beginPath();
  ctx.ellipse(sx, groundY + 8 * s, (w / 2 + 34) * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,190,90,0.85)';
  ctx.fillRect(x0 - 10 * s, groundY + 2 * s, w + 20 * s, 5 * s);

  // Iron body: dark gradient + highlight.
  const ironG = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h);
  ironG.addColorStop(0, PALETTE.ironHi);
  ironG.addColorStop(0.35, PALETTE.ironLight);
  ironG.addColorStop(1, PALETTE.ironDark);
  ctx.fillStyle = ironG;
  ctx.beginPath();
  ctx.roundRect(x0, y0, w, h, 6 * s);
  ctx.fill();
  // Dark side right (shadow).
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(x0 + w - 14 * s, y0, 14 * s, h);

  // Door oven: window ember — swell + gape when warning/blast.
  const glow = status === 'warning' ? 1.0 : status === 'blown' && sinceBlast < 0.5 ? 1.0 : 0.55;
  const doorW = (status === 'warning' ? 58 : 46) * s;
  const doorH = (status === 'warning' ? 40 : 30) * s;
  const dx = sx - doorW / 2, dy = groundY - 62 * s;
  const fireG = ctx.createRadialGradient(sx, dy + doorH / 2, 2 * s, sx, dy + doorH / 2, doorW / 2);
  fireG.addColorStop(0, PALETTE.emberCore);
  fireG.addColorStop(0.55, PALETTE.emberHot);
  fireG.addColorStop(1, PALETTE.emberDeep);
  ctx.globalAlpha = glow;
  ctx.fillStyle = fireG;
  ctx.beginPath();
  ctx.roundRect(dx, dy, doorW, doorH, 4 * s);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Frame door.
  ctx.strokeStyle = PALETTE.ironHi;
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.roundRect(dx - 3 * s, dy - 3 * s, doorW + 6 * s, doorH + 6 * s, 5 * s);
  ctx.stroke();

  // Chimney + knob + leg oven.
  ctx.fillStyle = PALETTE.ironDark;
  ctx.fillRect(sx + 22 * s, y0 - 16 * s, 12 * s, 16 * s);
  ctx.fillStyle = PALETTE.ironHi;
  ctx.beginPath();
  ctx.arc(sx - 26 * s, y0 + 14 * s, 4 * s, 0, Math.PI * 2);
  ctx.arc(sx - 12 * s, y0 + 14 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();

  // E4 — ember flying after blast.
  if (status === 'blown' && sinceBlast <= 2) {
    for (const e of blastEmbers(0, sinceBlast)) {
      ctx.fillStyle = e.hot ? PALETTE.emberCore : PALETTE.emberHot;
      ctx.globalAlpha = Math.max(0, 1 - sinceBlast / 2);
      ctx.beginPath();
      ctx.arc(sx + e.dx * s, groundY - 70 * s + e.dy * s, e.r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // E1 — oven steam: semi-transparent white-grey puffs above the oven.
  // Steam is always present (the oven is hot), thicker 0–2 seconds after a blast.
  const steamN = status === 'blown' && sinceBlast <= 2 ? 7 : 4;
  for (let i = 0; i < steamN; i++) {
    const px = sx + (i * 13 - 26) * s + Math.sin(i * 2.1) * 6 * s;
    const py = y0 - 18 * s - i * 9 * s - (status === 'blown' ? sinceBlast * 10 * s : 0);
    ctx.fillStyle = PALETTE.steam;
    ctx.beginPath();
    ctx.arc(px, py, (7 + (i % 3) * 2.5) * s, 0, Math.PI * 2);
    ctx.fill();
  }
}
