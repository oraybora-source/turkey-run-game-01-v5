// render.js — Scene renderer: side-view camera, 3 layers of depth, 12 effects E1–E12.
// The camera follows the turkey; ~200 ft view window so the farmer (gap 22–90 ft)
// is always visible at the left of the frame while threatening. Turkey at the
// right third, farmer at the left third, oven between them (cover framing §0.6).
// SHADED: ≥8 gradients in the cover (sky, wall, floor, turkey body, farmer body,
// oven, flour sack, HUD panel). NO flat assets — everything is drawn in code
// with Canvas 2D; zero image assets in game code.
import { RULES } from './rules.js';
import { PALETTE, vgrad } from './palette.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer, farmerMode } from './farmer.js';
import { drawOven, ovenStatus, timeSinceBlast } from './oven-blast.js';
import { drawRunDust, drawDashLines, drawSpotted, shakeOffset, drawHitFrame, drawLeafConfetti } from './feedback.js';
import { drawHud } from './hud.js';
import { drawTitle, drawEscaped, drawCaught } from './screens.js';
import { drawSky, drawBarnyardFar, drawKitchenWall, drawKitchenProps, drawWindowLight, drawKitchenDoor } from './stages.js';
import { zoneAt } from './difficulty.js';
import { hideSpotLabel } from './hiding.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 560;
export const PX_PER_FT = 6;
const TURKEY_SCREEN_X = 760; // turkey at third right
// Characters drawn 1.35x larger than in the first V5 build (K4-2: the turkey
// was only ~9% of the frame height). The camera window (~200 ft) and all
// positions in feet are unchanged — only the drawn size grows.
const CHAR_S = 1.35;
// On end screens the turkey + gate / oven sit at screen x 920 instead of 760,
// so they clear the centred PLAY AGAIN button (x 510..770) and the raised
// panel (K4-8, K4-9). The button position itself is unchanged.

export function worldToScreen(xFt, camX) {
  return (xFt - camX) * PX_PER_FT;
}

// Image corn Ember Corn: yellow cob gradient + green leaf.
function drawCorn(ctx, sx, groundY, s, t, i) {
  const sway = Math.sin(t * 1.4 + i) * 2 * s;
  ctx.save();
  ctx.translate(sx + sway, groundY - 14 * s);
  const g = ctx.createLinearGradient(0, -22 * s, 0, 0);
  g.addColorStop(0, PALETTE.cornLight);
  g.addColorStop(1, PALETTE.cornDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -11 * s, 7 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,100,0,0.5)';
  ctx.lineWidth = 1 * s;
  for (const ky of [-16, -11, -6]) {
    ctx.beginPath(); ctx.moveTo(-5 * s, ky * s); ctx.lineTo(5 * s, ky * s); ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cornLeaf;
  ctx.beginPath();
  ctx.moveTo(-6 * s, 0);
  ctx.lineTo(-14 * s, -8 * s);
  ctx.lineTo(-4 * s, -2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6 * s, 0);
  ctx.lineTo(14 * s, -8 * s);
  ctx.lineTo(4 * s, -2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Knife carving (E5): DARK steel blade + 1 bright white-yellow glint line, so
// the glint reads against the blade (K4-5: a white line on a white blade was
// invisible). The blade is dark grey; the glint is near-white and thick.
function drawKnife(ctx, sx, groundY, s) {
  ctx.save();
  ctx.translate(sx, groundY);
  ctx.rotate(-0.5);
  const g = ctx.createLinearGradient(-6 * s, 0, 6 * s, 0);
  g.addColorStop(0, '#3A3A44');
  g.addColorStop(0.5, '#55555F');
  g.addColorStop(1, '#23232A');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-6 * s, 0);
  ctx.lineTo(-6 * s, -52 * s);
  ctx.lineTo(0, -64 * s);
  ctx.lineTo(6 * s, -52 * s);
  ctx.lineTo(6 * s, 0);
  ctx.closePath();
  ctx.fill();
  // E5 — knife glint: thick bright line, diagonal across the dark blade.
  ctx.strokeStyle = 'rgba(255,255,240,0.98)';
  ctx.lineWidth = 3.5 * s;
  ctx.beginPath();
  ctx.moveTo(-3 * s, -14 * s);
  ctx.lineTo(3 * s, -50 * s);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,60,0.85)';
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.moveTo(-1 * s, -16 * s);
  ctx.lineTo(4.5 * s, -46 * s);
  ctx.stroke();
  // Handle wood.
  ctx.fillStyle = '#5A3416';
  ctx.fillRect(-7 * s, 0, 14 * s, 10 * s);
  ctx.restore();
  // Shadow knife at ground.
  ctx.fillStyle = 'rgba(20,10,5,0.3)';
  ctx.beginPath();
  ctx.ellipse(sx + 8 * s, groundY + 3 * s, 16 * s, 3.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Hide spot: hay (Barnyard) / sack flour / crate (Kitchen) — gradient.
function drawHideSpot(ctx, spot, sx, groundY, s) {
  if (spot.kind === 'hay') {
    const g = ctx.createLinearGradient(sx - 34 * s, groundY - 64 * s, sx + 34 * s, groundY);
    g.addColorStop(0, PALETTE.hayLight);
    g.addColorStop(1, PALETTE.hayDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sx - 36 * s, groundY);
    ctx.quadraticCurveTo(sx - 30 * s, groundY - 58 * s, sx, groundY - 64 * s);
    ctx.quadraticCurveTo(sx + 30 * s, groundY - 58 * s, sx + 36 * s, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,20,0.6)';
    ctx.lineWidth = 1.5 * s;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(sx + i * 12 * s, groundY - 8 * s);
      ctx.lineTo(sx + i * 14 * s, groundY - 52 * s);
      ctx.stroke();
    }
  } else if (spot.kind === 'sack') {
    // Sack flour — one of the ≥8 cover gradients.
    const g = ctx.createLinearGradient(sx - 26 * s, groundY - 56 * s, sx + 26 * s, groundY);
    g.addColorStop(0, PALETTE.sackLight);
    g.addColorStop(1, PALETTE.sackDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(sx - 26 * s, groundY - 56 * s, 52 * s, 56 * s, 10 * s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.6)';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(sx - 14 * s, groundY - 56 * s);
    ctx.lineTo(sx - 10 * s, groundY - 44 * s);
    ctx.lineTo(sx + 10 * s, groundY - 44 * s);
    ctx.lineTo(sx + 14 * s, groundY - 56 * s);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(sx, groundY - 30 * s, 12 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Crate wood.
    const g = ctx.createLinearGradient(sx - 26 * s, groundY - 48 * s, sx + 26 * s, groundY);
    g.addColorStop(0, '#A67A42');
    g.addColorStop(1, '#6A4423');
    ctx.fillStyle = g;
    ctx.fillRect(sx - 26 * s, groundY - 48 * s, 52 * s, 48 * s);
    ctx.strokeStyle = 'rgba(60,35,10,0.7)';
    ctx.lineWidth = 2 * s;
    ctx.strokeRect(sx - 26 * s, groundY - 48 * s, 52 * s, 48 * s);
    ctx.beginPath();
    ctx.moveTo(sx - 26 * s, groundY - 24 * s);
    ctx.lineTo(sx + 26 * s, groundY - 24 * s);
    ctx.stroke();
  }
}

// Pasture Gate at 1,000 ft: two posts + arch + open gate.
function drawGate(ctx, sx, groundY, s) {
  ctx.fillStyle = '#5A3A1E';
  ctx.fillRect(sx - 70 * s, groundY - 130 * s, 12 * s, 130 * s);
  ctx.fillRect(sx + 58 * s, groundY - 130 * s, 12 * s, 130 * s);
  ctx.beginPath();
  ctx.moveTo(sx - 76 * s, groundY - 128 * s);
  ctx.quadraticCurveTo(sx, groundY - 168 * s, sx + 76 * s, groundY - 128 * s);
  ctx.lineWidth = 10 * s;
  ctx.strokeStyle = '#6A4423';
  ctx.stroke();
  // Gate open (tilted to right).
  ctx.save();
  ctx.translate(sx + 58 * s, groundY - 10 * s);
  ctx.rotate(0.5);
  ctx.fillStyle = '#7A5228';
  ctx.fillRect(0, -90 * s, 8 * s, 90 * s);
  ctx.fillRect(0, -90 * s, 56 * s, 8 * s);
  ctx.fillRect(0, -50 * s, 56 * s, 8 * s);
  ctx.restore();
  ctx.fillStyle = '#2E1E12';
  ctx.font = `bold ${Math.round(18 * s)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('PASTURE GATE', sx, groundY - 140 * s);
}

// Foreground layer: grass / kitchen utensils at the bottom edge of the frame
// (dark, slightly blurred silhouettes with a warm rim). Real objects, not just
// a dark strip — K4-1 found zero foreground in the cover.
function drawForeground(ctx, w, h, s, zone, t) {
  ctx.fillStyle = zone === 'KITCHEN' ? 'rgba(30,18,8,0.45)' : 'rgba(40,25,8,0.40)';
  ctx.fillRect(0, h - 64 * s, w, 64 * s);
  if (zone === 'KITCHEN') {
    // Big copper pot (bottom-left) + cutting board and plate stack (right).
    ctx.fillStyle = 'rgba(20,12,6,0.78)';
    ctx.beginPath();
    ctx.roundRect(28 * s, h - 58 * s, 96 * s, 58 * s, 8 * s);
    ctx.fill();
    ctx.fillStyle = 'rgba(232,168,90,0.85)';
    ctx.fillRect(28 * s, h - 58 * s, 96 * s, 4 * s);
    ctx.fillStyle = 'rgba(20,12,6,0.78)';
    ctx.beginPath();
    ctx.roundRect(w - 210 * s, h - 44 * s, 110 * s, 44 * s, 6 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w - 70 * s, h - 52 * s, 42 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(244,234,214,0.85)';
    ctx.beginPath();
    ctx.ellipse(w - 70 * s, h - 54 * s, 40 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hanging herb bunch, top of the foreground strip, right side.
    ctx.strokeStyle = 'rgba(20,12,6,0.7)';
    ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(w - 260 * s, h - 64 * s); ctx.lineTo(w - 260 * s, h - 40 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(60,110,40,0.8)';
    ctx.beginPath(); ctx.ellipse(w - 260 * s, h - 34 * s, 12 * s, 14 * s, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    // Tall swaying grass tufts + a hay-bale corner at the bottom edge.
    ctx.strokeStyle = 'rgba(30,40,10,0.65)';
    ctx.lineWidth = 3 * s;
    for (let x = 10; x < w; x += 42) {
      const sway = Math.sin(t * 1.2 + x) * 5 * s;
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.quadraticCurveTo(x + sway, h - 34 * s, x + sway * 2, h - 52 * s);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(40,25,8,0.6)';
    ctx.beginPath();
    ctx.ellipse(w - 60 * s, h - 6 * s, 90 * s, 34 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,200,106,0.5)';
    ctx.lineWidth = 2 * s;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(w - 60 * s + i * 22 * s, h - 30 * s);
      ctx.lineTo(w - 60 * s + i * 26 * s, h - 4 * s);
      ctx.stroke();
    }
  }
}

// Render one frame. scene: {mode, run, seed, hideSpots, props, lastHitT, frozen}
export function renderFrame(ctx, scene) {
  const s = 1;
  const { mode, run } = scene;
  const w = VIEW_W, h = VIEW_H;
  const t = run ? run.t : 0;

  // Camera: follow turkey; turkey at third right (760 px), or 920 px on the
  // end screens so the scene clears the button (see CHAR_S note above).
  const turkeyX = run ? run.tx : 60;
  const farmerX = run ? run.fx : 5;
  const turkeyScreenX = (mode === 'ESCAPED' || mode === 'CAUGHT') ? 920 : TURKEY_SCREEN_X;
  const camX = turkeyX - turkeyScreenX / PX_PER_FT;
  const toScreen = (xFt) => worldToScreen(xFt, camX);
  const zone = zoneAt(Math.max(0, turkeyX));

  // E7 — shake screen.
  const shake = shakeOffset(t, scene.lastHitT ?? -99);
  ctx.save();
  ctx.translate(shake.x, shake.y);

  // --- Background: sky dusk always; wall/floor split at 600 ft.
  // NOTE: the window light (E11) is NOT drawn here — it is drawn after the
  // floor fill below, or the floor would paint over it (K4-4).
  drawSky(ctx, w, h, s, t);
  const doorSX = toScreen(RULES.KITCHEN_START_FT);
  if (doorSX <= 0) {
    // Whole frame Kitchen.
    drawKitchenWall(ctx, w, GROUND_Y, s);
    drawKitchenProps(ctx, toScreen(770), toScreen(890), GROUND_Y, s);
  } else if (doorSX >= w) {
    // Whole frame Barnyard.
    drawBarnyardFar(ctx, camX * PX_PER_FT, w, GROUND_Y, s, toScreen(120));
  } else {
    // Split: Barnyard left, Kitchen right.
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, doorSX, h); ctx.clip();
    drawBarnyardFar(ctx, camX * PX_PER_FT, w, GROUND_Y, s, toScreen(120));
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.rect(doorSX, 0, w - doorSX, h); ctx.clip();
    drawKitchenWall(ctx, w, GROUND_Y, s);
    drawKitchenProps(ctx, toScreen(770), toScreen(890), GROUND_Y, s);
    ctx.restore();
    drawKitchenDoor(ctx, doorSX, GROUND_Y, s);
  }

  // --- Floor / ground (split at 600 ft also).
  const floorG = ctx.createLinearGradient(0, GROUND_Y, 0, h);
  if (zone === 'KITCHEN') {
    floorG.addColorStop(0, PALETTE.floorTop);
    floorG.addColorStop(1, PALETTE.floorLow);
  } else {
    floorG.addColorStop(0, PALETTE.groundTop);
    floorG.addColorStop(1, PALETTE.groundLow);
  }
  ctx.fillStyle = floorG;
  ctx.fillRect(0, GROUND_Y, w, h - GROUND_Y);
  // E11 — window light AFTER the floor fill (see note above). The light patch
  // falls on the floor from the window at 770 ft; in the cover it lands in
  // the middle third of the floor, clearly brighter than the bare wood.
  if (doorSX < w) drawWindowLight(ctx, toScreen(770), GROUND_Y, s);
  // Fiber wood / grass dry: lines.
  ctx.strokeStyle = 'rgba(40,20,5,0.25)';
  ctx.lineWidth = 1.5 * s;
  for (let y = GROUND_Y + 18; y < h; y += 22) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // --- Props background (fence, pumpkin, leaf, pot).
  for (const p of scene.props) {
    const px = toScreen(p.x);
    if (px < -60 || px > w + 60) continue;
    if (p.kind === 'fence') {
      ctx.fillStyle = '#7A5228';
      ctx.fillRect(px - 3 * s, GROUND_Y - 52 * s, 6 * s, 52 * s);
      ctx.fillRect(px - 3 * s, GROUND_Y - 46 * s, 6 * s, 52 * s);
      ctx.fillRect(px - 24 * s, GROUND_Y - 40 * s, 48 * s, 5 * s);
      ctx.fillRect(px - 24 * s, GROUND_Y - 22 * s, 48 * s, 5 * s);
    } else if (p.kind === 'pumpkin') {
      const pg = ctx.createRadialGradient(px - 4 * s, GROUND_Y - 14 * s, 2 * s, px, GROUND_Y - 10 * s, 16 * s);
      pg.addColorStop(0, '#FF9A3C');
      pg.addColorStop(1, '#C85A10');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(px, GROUND_Y - 10 * s, 14 * s, 11 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3D7A1E';
      ctx.fillRect(px - 2 * s, GROUND_Y - 24 * s, 4 * s, 8 * s);
    } else if (p.kind === 'leaves') {
      ctx.fillStyle = PALETTE.leafGold;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(px + (i - 1.5) * 10 * s, GROUND_Y - 2 * s - (i % 2) * 3 * s, 5 * s, 3 * s, 0.4 * i, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // --- Corn (not yet collected).
  if (run) {
    RULES.CORN_FT.forEach((c, i) => {
      if (run.corn.has(c)) return;
      const px = toScreen(c);
      if (px < -40 || px > w + 40) return;
      drawCorn(ctx, px, GROUND_Y, CHAR_S, t, i);
    });
    // --- Knife carving.
    for (const k of RULES.KNIVES_FT) {
      const px = toScreen(k);
      if (px < -60 || px > w + 60) continue;
      drawKnife(ctx, px, GROUND_Y, CHAR_S);
    }
    // --- Oven (hook).
    for (const o of RULES.OVENS_FT) {
      const px = toScreen(o);
      if (px < -120 || px > w + 120) continue;
      drawOven(ctx, px, GROUND_Y, CHAR_S, ovenStatus(run, o), timeSinceBlast(run, o));
    }
    // --- Pasture Gate at 1.000 ft. Drawn at 1.1x (not the 1.35x character
    // scale) so the arch top (y ~375) stays below the raised end panel
    // (bottom y 370) on the escaped shot — the gate must read whole (K4-8).
    const gateSX = toScreen(RULES.TRACK_FT);
    if (gateSX > -100 && gateSX < w + 100) drawGate(ctx, gateSX, GROUND_Y, 1.1);
  }

  // --- Hide spots: drawn BEFORE the characters, so a haystack / sack never
  // hides the turkey the farmer is holding on the caught shot (K4-9) or
  // Saffron at the gate on the escaped shot. The one exception is an active
  // hide: the spot the turkey hides in is re-drawn over her below.
  for (const spot of scene.hideSpots) {
    const px = toScreen(spot.x);
    if (px < -80 || px > w + 80) continue;
    drawHideSpot(ctx, spot, px, GROUND_Y, CHAR_S);
  }

  // --- E2 dust run (behind leg turkey, before turkey drawn).
  const turkeySX = toScreen(turkeyX);
  const turkeyState = run ? run.stateName() : 'RUN';
  const airLeft = run ? Math.max(0, run.airUntil - run.t) : 0;
  const dashing = run ? run.t < run.dashUntil : false;
  if (run && mode === 'RUN' && turkeyState === 'RUN') {
    drawRunDust(ctx, t, turkeySX, GROUND_Y, s);
  }

  // --- Farmer (left frame).
  const farmerSX = toScreen(farmerX);
  if (farmerSX > -120 && farmerSX < w + 120) {
    drawFarmer(ctx, farmerSX, GROUND_Y, CHAR_S, { t, mode: run ? farmerMode(run) : 'CHASE', gapFt: run ? run.gap : 100 });
    // E12 — floor reflection under the farmer (Kitchen only): a bright line
    // on the wood below him, matching the oven reflection.
    if (zone === 'KITCHEN') {
      ctx.fillStyle = 'rgba(255,190,90,0.55)';
      ctx.fillRect(farmerSX - 36 * CHAR_S, GROUND_Y + 2 * s, 72 * CHAR_S, 4 * s);
    }
  }

  // --- Turkey Saffron.
  const caughtByFarmer = mode === 'CAUGHT' && run && run.outcome && run.outcome[1] === 'CAUGHT BY FARMER';
  if (caughtByFarmer) {
    // Saffron lying tilted at Crisp's leg.
    ctx.save();
    ctx.translate(farmerSX + 30 * s, GROUND_Y - 12 * s);
    ctx.rotate(-0.6);
    drawTurkey(ctx, 0, 12 * s, CHAR_S * 0.85, { t, state: 'RUN', airLeft: 0, dashing: false, hiding: false });
    ctx.restore();
  } else if (!(run && run.hiding)) {
    drawTurkey(ctx, turkeySX, GROUND_Y, CHAR_S, { t, state: turkeyState, airLeft, dashing, hiding: false });
  } else {
    // Hide: Saffron crouched — drawn small, then the spot covers her.
    drawTurkey(ctx, turkeySX, GROUND_Y, CHAR_S, { t, state: 'HIDE', airLeft: 0, dashing: false, hiding: true });
  }

  // --- E3 line motion dash.
  if (run && dashing && mode === 'RUN') {
    drawDashLines(ctx, turkeySX, GROUND_Y - 34 * s, s);
  }

  // --- Hide spot re-draw: while hiding, the spot Saffron hides in is drawn
  // over her (it was drawn before the characters above).
  if (run && run.hiding) {
    for (const spot of scene.hideSpots) {
      const px = toScreen(spot.x);
      if (Math.abs(px - turkeySX) < 70 * CHAR_S) drawHideSpot(ctx, spot, px, GROUND_Y, CHAR_S);
    }
  }

  // --- E6 mark "!" SPOTTED (gap < 20 ft, mode RUN).
  if (run && mode === 'RUN' && run.gap < 20 && run.gap > 0) {
    drawSpotted(ctx, farmerSX, GROUND_Y - 128 * s, s);
  }

  // --- Layer front (foreground).
  drawForeground(ctx, w, h, s, zone, t);

  // --- E8 confetti leaf (screen ESCAPED).
  if (mode === 'ESCAPED') {
    drawLeafConfetti(ctx, w, h, t, s);
  }

  ctx.restore(); // end shake

  // --- E7 red edge on a hit — RUN mode only. Drawing it on the end screens
  // left a systematic red sliver at the frame edges (K4-11): the last hit
  // (oven 500 ft) happened ~0.4 s before the caught shot was taken.
  if (mode === 'RUN') drawHitFrame(ctx, w, h, t, scene.lastHitT ?? -99);

  // --- HUD / screen.
  if (mode === 'RUN' && run) {
    drawHud(ctx, run, w, s);
    if (run.hiding) {
      // Indicator hide: label spot hide + progress.
      ctx.fillStyle = 'rgba(46,30,18,0.92)';
      ctx.beginPath();
      ctx.roundRect(w / 2 - 170 * s, 74 * s, 340 * s, 44 * s, 8 * s);
      ctx.fill();
      ctx.fillStyle = PALETTE.hudText;
      ctx.font = `bold ${Math.round(19 * s)}px Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const left = Math.max(0, run.hideUntil - run.t);
      ctx.fillText(`${hideSpotLabel(zoneAt(run.tx))} — ${left.toFixed(1)}s`, w / 2, 96 * s);
      ctx.textBaseline = 'alphabetic';
    }
  } else if (mode === 'TITLE') {
    const btns = drawTitle(ctx, w, h, s, scene.seed);
    scene.buttons = btns;
  } else if (mode === 'ESCAPED' && run) {
    const btns = drawEscaped(ctx, w, h, s, run);
    scene.buttons = btns;
  } else if (mode === 'CAUGHT' && run) {
    const btns = drawCaught(ctx, w, h, s, run);
    scene.buttons = btns;
  }
}
