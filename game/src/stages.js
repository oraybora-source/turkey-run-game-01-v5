// stages.js — Backgrounds per zone (Barnyard vs Kitchen) + transition.
// Barnyard (0–600 ft): gradient dusk sky, sun, hills, gradient wooden barn
// + dark red roof + smoking chimney (E9), wooden fence.
// Kitchen (600–1,000 ft): gradient cream tile wall (not flat grid lines —
// V3 lesson), dusk window + slanted window light on the floor (E11),
// wooden shelf + plates + copper pot. Transition at 600 ft: an open kitchen door.
import { PALETTE, vgrad } from './palette.js';

// Sky dusk (screen-space, always behind). The base colour fills the WHOLE
// canvas first: the gradient only reaches 0.62h, and any band below it that no
// later layer paints would otherwise keep stale pixels from earlier frames
// (a hit-frame border fossil showed as a red sliver at the edges — K4-11).
export function drawSky(ctx, w, h, s, t) {
  ctx.fillStyle = PALETTE.skyLow;
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.6, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h * 0.62);
  // Sun afternoon (upper-left) + glow.
  const sunG = ctx.createRadialGradient(w * 0.16, h * 0.2, 4 * s, w * 0.16, h * 0.2, 90 * s);
  sunG.addColorStop(0, PALETTE.sunCore);
  sunG.addColorStop(0.35, PALETTE.sunGlow);
  sunG.addColorStop(1, 'rgba(255,154,60,0)');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(w * 0.16, h * 0.2, 90 * s, 0, Math.PI * 2);
  ctx.fill();
}

// Hill far (parallax 0.3) + barn + fence — world-space, x in px screen.
export function drawBarnyardFar(ctx, camPx, viewW, groundY, s, barnPx) {
  // Hill.
  ctx.fillStyle = '#5A2E1A';
  ctx.beginPath();
  ctx.moveTo(0, groundY - 60 * s);
  ctx.quadraticCurveTo(viewW * 0.3, groundY - 150 * s, viewW * 0.6, groundY - 70 * s);
  ctx.quadraticCurveTo(viewW * 0.85, groundY - 130 * s, viewW, groundY - 60 * s);
  ctx.lineTo(viewW, groundY);
  ctx.lineTo(0, groundY);
  ctx.closePath();
  ctx.fill();

  // Barn wood (at barnPx, world-space): wall gradient + roof + door.
  const bw = 190 * s, bh = 150 * s;
  const bx = barnPx - bw / 2, by = groundY - bh;
  const woodG = ctx.createLinearGradient(bx, by, bx, by + bh);
  woodG.addColorStop(0, '#A65A30');
  woodG.addColorStop(1, '#6A3416');
  ctx.fillStyle = woodG;
  ctx.fillRect(bx, by + 40 * s, bw, bh - 40 * s);
  // Board horizontal.
  ctx.strokeStyle = 'rgba(60,25,8,0.5)';
  ctx.lineWidth = 1.5 * s;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(bx, by + 40 * s + i * 18 * s);
    ctx.lineTo(bx + bw, by + 40 * s + i * 18 * s);
    ctx.stroke();
  }
  // Dark red roof gradient.
  const roofG = ctx.createLinearGradient(bx, by, bx, by + 44 * s);
  roofG.addColorStop(0, '#8A2E1E');
  roofG.addColorStop(1, '#5A1A10');
  ctx.fillStyle = roofG;
  ctx.beginPath();
  ctx.moveTo(bx - 12 * s, by + 44 * s);
  ctx.lineTo(bx + bw / 2, by);
  ctx.lineTo(bx + bw + 12 * s, by + 44 * s);
  ctx.closePath();
  ctx.fill();
  // Sliding door + small glowing window.
  ctx.fillStyle = '#4A2410';
  ctx.fillRect(bx + bw / 2 - 28 * s, by + 78 * s, 56 * s, bh - 78 * s);
  ctx.fillStyle = '#FFD23C';
  ctx.fillRect(bx + 22 * s, by + 58 * s, 20 * s, 20 * s);
  // Chimney + E9 chimney smoke (at least 20 grey pixels above the chimney).
  ctx.fillStyle = '#3A2A22';
  ctx.fillRect(bx + bw - 42 * s, by - 22 * s, 16 * s, 26 * s);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = `rgba(200,200,200,${(0.5 - i * 0.06).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(bx + bw - 34 * s + Math.sin(i * 1.3) * 8 * s, by - 30 * s - i * 12 * s, (6 + i * 2) * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Wall tile Kitchen (world-space, covers the full view width).
export function drawKitchenWall(ctx, viewW, groundY, s) {
  const wallTop = 0;
  const g = ctx.createLinearGradient(0, wallTop, 0, groundY);
  g.addColorStop(0, PALETTE.tileLight);
  g.addColorStop(1, PALETTE.tileDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, wallTop, viewW, groundY - wallTop);
  // Tiles with strong per-tile tone variation + sparse accent tiles, so the
  // wall reads as a tiled kitchen wall, not one repeating grid (K4-1).
  const tile = 64 * s;
  ctx.strokeStyle = PALETTE.tileLine;
  ctx.lineWidth = 2 * s;
  for (let y = wallTop; y < groundY; y += tile) {
    for (let x = 0; x < viewW; x += tile) {
      const cx = Math.floor(x / tile), cy = Math.floor(y / tile);
      const h = (cx * 7 + cy * 13) % 5;
      let shade;
      if ((cx * 3 + cy * 7) % 17 === 0) shade = 'rgba(190,100,55,0.30)'; // terracotta accent
      else if (h === 0) shade = 'rgba(255,255,255,0.10)';
      else if (h === 1) shade = 'rgba(120,80,30,0.10)';
      else if (h === 2) shade = 'rgba(180,120,60,0.12)';
      else if (h === 3) shade = 'rgba(120,140,160,0.10)';
      else shade = 'rgba(90,60,20,0.07)';
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, tile, tile);
    }
  }
  for (let y = wallTop; y < groundY; y += tile) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(viewW, y); ctx.stroke();
  }
  for (let x = 0; x < viewW; x += tile) {
    ctx.beginPath(); ctx.moveTo(x, wallTop); ctx.lineTo(x, groundY); ctx.stroke();
  }
  // Stains + cracks: a few dark marks breaking the grid (deterministic spots).
  ctx.fillStyle = 'rgba(90,60,25,0.16)';
  for (const [sx, sy, rx, ry] of [[180, 130, 26, 12], [520, 90, 18, 9], [980, 150, 30, 13], [1150, 90, 16, 8], [60, 300, 20, 10], [760, 330, 24, 11]]) {
    ctx.beginPath(); ctx.ellipse(sx * s, sy * s, rx * s, ry * s, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(70,45,20,0.35)';
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath(); ctx.moveTo(320 * s, 210 * s); ctx.lineTo(336 * s, 246 * s); ctx.lineTo(328 * s, 272 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1050 * s, 240 * s); ctx.lineTo(1064 * s, 268 * s); ctx.stroke();
}

// Window dusk Kitchen (world-space px) + shelf wood + pot tembaga.
// winPx: window position; shelfPx: shelf position (separate — so the window can
// stay visible on the cover without shifting the shelf out of frame).
export function drawKitchenProps(ctx, winPx, shelfPx, groundY, s) {
  // Window: frame + dusk sky inside it (gradient).
  const ww = 130 * s, wh = 150 * s;
  const wx = winPx - ww / 2, wy = 110 * s;
  const skyG = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  skyG.addColorStop(0, PALETTE.skyTop);
  skyG.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = skyG;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeStyle = '#4A2C12';
  ctx.lineWidth = 6 * s;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();
  // Shelf wood + plates + copper pot (reflection).
  const rx = shelfPx;
  ctx.fillStyle = '#6A4423';
  ctx.fillRect(rx, 190 * s, 150 * s, 10 * s);
  ctx.fillStyle = '#F4EAD6';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(rx + 22 * s + i * 44 * s, 178 * s, 14 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  const potG = ctx.createLinearGradient(rx, 120 * s, rx + 60 * s, 150 * s);
  potG.addColorStop(0, '#E8A85A');
  potG.addColorStop(1, '#8A5A1E');
  ctx.fillStyle = potG;
  ctx.beginPath();
  ctx.roundRect(rx + 100 * s, 132 * s, 52 * s, 34 * s, 6 * s);
  ctx.fill();
  // Second shelf (lower, left of the window) + jars, and hanging copper pans
  // beside the window — more wall furniture so the wall is not one bare grid.
  const rx2 = winPx - 250 * s;
  ctx.fillStyle = '#6A4423';
  ctx.fillRect(rx2, 300 * s, 130 * s, 9 * s);
  ctx.fillStyle = '#C8A85A';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.roundRect(rx2 + 10 * s + i * 42 * s, 268 * s, 26 * s, 32 * s, 4 * s);
    ctx.fill();
  }
  ctx.fillStyle = '#8A5A1E';
  for (let i = 0; i < 3; i++) {
    const px = winPx + 110 * s + i * 46 * s;
    ctx.beginPath();
    ctx.arc(px, 330 * s, 17 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E8A85A';
    ctx.beginPath();
    ctx.arc(px - 3 * s, 327 * s, 12 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8A5A1E';
    ctx.fillRect(px - 2 * s, 306 * s, 4 * s, 10 * s);
  }
  // Wall clock above the shelf (round face + hands).
  ctx.fillStyle = '#F4EAD6';
  ctx.beginPath();
  ctx.arc(rx + 75 * s, 120 * s, 18 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4A2C12';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(rx + 75 * s, 120 * s); ctx.lineTo(rx + 75 * s, 106 * s);
  ctx.moveTo(rx + 75 * s, 120 * s); ctx.lineTo(rx + 85 * s, 124 * s);
  ctx.stroke();
}

// E11 — window light: bright slanted patch on the floor (drawn AFTER the
// floor fill, so the floor cannot paint over it — K4-4). Two layers: a wide
// warm wash plus a brighter core, both clearly lighter than the wood floor.
export function drawWindowLight(ctx, winPx, groundY, s) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,205,110,0.50)';
  ctx.beginPath();
  ctx.moveTo(winPx - 40 * s, groundY - 4 * s);
  ctx.lineTo(winPx + 90 * s, groundY - 4 * s);
  ctx.lineTo(winPx + 230 * s, groundY + 160 * s);
  ctx.lineTo(winPx + 100 * s, groundY + 160 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,232,160,0.65)';
  ctx.beginPath();
  ctx.moveTo(winPx - 10 * s, groundY - 4 * s);
  ctx.lineTo(winPx + 55 * s, groundY - 4 * s);
  ctx.lineTo(winPx + 165 * s, groundY + 160 * s);
  ctx.lineTo(winPx + 100 * s, groundY + 160 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Door kitchen open at 600 ft (transition zone) — world-space px.
export function drawKitchenDoor(ctx, doorPx, groundY, s) {
  ctx.fillStyle = '#3A2412';
  ctx.fillRect(doorPx - 8 * s, 120 * s, 16 * s, groundY - 120 * s);
  ctx.fillStyle = 'rgba(255,180,90,0.35)';
  ctx.fillRect(doorPx - 46 * s, 130 * s, 38 * s, groundY - 130 * s);
  ctx.fillStyle = '#2E1E12';
  ctx.font = `bold ${Math.round(15 * s)}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  // Clamp the label inside the frame: the door sits at the right edge in the
  // caught shot, and the old centred label was cut off (K4-11).
  const labelX = Math.max(55 * s, Math.min(1225 * s, doorPx - 27 * s));
  ctx.fillText('KITCHEN', labelX, 150 * s);
}
