// Painting the night forest: terrain you can read at a glance, cloaked units
// with distinct silhouettes and weapons, range overlays that never hide the
// board, and floating combat feedback.
import { BOARD_X, BOARD_Y, COLS, ROWS, TILE, attackTiles, key, reachableTiles, tileCenter } from './board.js';
import { drawBottomHint, drawEndPanel, drawSidePanel, drawTopBar, roundRect } from './ui.js';

// Deterministic speckle so every render of a tile looks the same.
function speckle(x, y, n) {
  let s = (x * 73856093) ^ (y * 19349663) ^ (n * 83492791);
  s = (s ^ (s >> 13)) * 1274126177;
  return ((s ^ (s >> 16)) >>> 0) / 4294967295;
}

function drawTerrainTile(ctx, state, x, y, time) {
  const px = BOARD_X + x * TILE, py = BOARD_Y + y * TILE;
  const ch = state.map.rows[y][x];
  const base = (x + y) % 2 === 0 ? '#173d3a' : '#143632';
  ctx.fillStyle = ch === '~' ? '#14486e' : ch === 'M' ? '#2c4630' : base;
  ctx.fillRect(px, py, TILE, TILE);
  // Moonlit grass flecks.
  ctx.fillStyle = 'rgba(160,230,190,0.20)';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(px + 6 + speckle(x, y, i) * (TILE - 14), py + 6 + speckle(y, x, i + 9) * (TILE - 14), 3, 6);
  }
  if (ch === 'F') {
    for (const [ox, oy, s] of [[18, 46, 1], [42, 40, 1.25], [30, 58, 0.8]]) {
      ctx.fillStyle = '#4a2f16';
      ctx.fillRect(px + ox - 3, py + oy, 6, 12);
      ctx.fillStyle = '#1d6b45';
      ctx.beginPath();
      ctx.moveTo(px + ox, py + oy - 34 * s);
      ctx.lineTo(px + ox - 16 * s, py + oy + 4);
      ctx.lineTo(px + ox + 16 * s, py + oy + 4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2b8a5c';
      ctx.beginPath();
      ctx.moveTo(px + ox, py + oy - 34 * s);
      ctx.lineTo(px + ox - 9 * s, py + oy - 8);
      ctx.lineTo(px + ox + 9 * s, py + oy - 8);
      ctx.closePath(); ctx.fill();
    }
  } else if (ch === 'H') {
    ctx.fillStyle = '#5c5a3a';
    ctx.beginPath(); ctx.ellipse(px + 36, py + 48, 30, 16, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#7a7648';
    ctx.beginPath(); ctx.ellipse(px + 36, py + 44, 20, 11, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('▲ ATK+', px + 36, py + 20); ctx.textAlign = 'left';
  } else if (ch === '~') {
    ctx.strokeStyle = 'rgba(170,225,255,0.75)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const wy = py + 18 + i * 18 + Math.sin(time / 500 + x + i) * 2;
      ctx.beginPath();
      ctx.moveTo(px + 8, wy);
      ctx.quadraticCurveTo(px + 24, wy - 6, px + 38, wy);
      ctx.quadraticCurveTo(px + 52, wy + 6, px + 64, wy);
      ctx.stroke();
    }
  } else if (ch === 'M') {
    ctx.fillStyle = 'rgba(110,190,220,0.35)';
    ctx.beginPath(); ctx.ellipse(px + 36, py + 42, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7fae5a'; ctx.lineWidth = 3;
    for (const ox of [16, 30, 52]) {
      ctx.beginPath(); ctx.moveTo(px + ox, py + 58); ctx.lineTo(px + ox + 3, py + 30); ctx.stroke();
    }
    ctx.fillStyle = '#cfe8a8'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('SLOW', px + 36, py + 18); ctx.textAlign = 'left';
  } else if (ch === 'R') {
    ctx.fillStyle = '#5a6675';
    ctx.beginPath();
    ctx.moveTo(px + 14, py + 60); ctx.lineTo(px + 24, py + 22); ctx.lineTo(px + 44, py + 14);
    ctx.lineTo(px + 60, py + 34); ctx.lineTo(px + 58, py + 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7d8b9c';
    ctx.beginPath();
    ctx.moveTo(px + 24, py + 22); ctx.lineTo(px + 44, py + 14); ctx.lineTo(px + 40, py + 40);
    ctx.lineTo(px + 26, py + 44); ctx.closePath(); ctx.fill();
  } else if (ch === 'S') {
    const glow = ctx.createRadialGradient(px + 36, py + 34, 4, px + 36, py + 34, 40);
    glow.addColorStop(0, 'rgba(255,217,74,0.55)');
    glow.addColorStop(1, 'rgba(255,217,74,0)');
    ctx.fillStyle = glow; ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = '#4a2f16'; ctx.fillRect(px + 33, py + 30, 6, 30);
    ctx.fillStyle = '#ffbe3c'; roundRect(ctx, px + 24, py + 8, 24, 26, 6); ctx.fill();
    ctx.strokeStyle = '#8a5410'; ctx.lineWidth = 2; roundRect(ctx, px + 24, py + 8, 24, 26, 6); ctx.stroke();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(px + 36, py + 21, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94a'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('HEAL', px + 36, py + 68); ctx.textAlign = 'left';
  }
  ctx.strokeStyle = 'rgba(190,230,255,0.16)'; ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
}

function drawOverlays(ctx, state) {
  const sel = state.selected;
  if (sel && state.phase === 'player' && !sel.acted) {
    if (!sel.moved) {
      const reach = reachableTiles(state, sel);
      for (const k of reach.dist.keys()) {
        const [x, y] = k.split(',').map(Number);
        if (x === sel.x && y === sel.y) continue;
        ctx.fillStyle = 'rgba(64,156,255,0.33)';
        ctx.fillRect(BOARD_X + x * TILE + 3, BOARD_Y + y * TILE + 3, TILE - 6, TILE - 6);
        ctx.strokeStyle = 'rgba(160,210,255,0.9)'; ctx.lineWidth = 2;
        ctx.strokeRect(BOARD_X + x * TILE + 3, BOARD_Y + y * TILE + 3, TILE - 6, TILE - 6);
      }
    }
    // Weapon range from where the unit stands: red frame, board still visible.
    for (const t of attackTiles(state, sel)) {
      ctx.fillStyle = 'rgba(255,74,60,0.20)';
      ctx.fillRect(BOARD_X + t.x * TILE + 3, BOARD_Y + t.y * TILE + 3, TILE - 6, TILE - 6);
      ctx.strokeStyle = 'rgba(255,110,90,0.95)'; ctx.lineWidth = 3;
      ctx.strokeRect(BOARD_X + t.x * TILE + 4, BOARD_Y + t.y * TILE + 4, TILE - 8, TILE - 8);
    }
    // Path preview to the hovered move tile.
    if (state.pathPreview && state.pathPreview.length > 1) {
      ctx.strokeStyle = '#ffd94a'; ctx.lineWidth = 5; ctx.setLineDash([2, 9]); ctx.lineCap = 'round';
      ctx.beginPath();
      state.pathPreview.forEach((p, i) => {
        const c = tileCenter(p.x, p.y);
        if (i === 0) ctx.moveTo(c.px, c.py); else ctx.lineTo(c.px, c.py);
      });
      ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // Keyboard / mouse cursor.
  if (state.cursor) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.strokeRect(BOARD_X + state.cursor.x * TILE + 2, BOARD_Y + state.cursor.y * TILE + 2, TILE - 4, TILE - 4);
  }
}

function drawWeapon(ctx, unit, cx, cy) {
  ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const w = unit.weapon;
  if (w === 'shield') {
    ctx.fillStyle = '#c98a2e';
    ctx.beginPath();
    ctx.moveTo(cx + 12, cy - 16); ctx.lineTo(cx + 28, cy - 10); ctx.lineTo(cx + 28, cy + 10);
    ctx.lineTo(cx + 20, cy + 22); ctx.lineTo(cx + 12, cy + 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a4d0c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#ffd94a'; ctx.beginPath(); ctx.arc(cx + 20, cy, 5, 0, Math.PI * 2); ctx.fill();
  } else if (w === 'bow') {
    ctx.strokeStyle = '#a8722e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx + 16, cy - 2, 18, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = '#f2e3b3'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 16 + 18 * Math.cos(-1.2), cy - 2 + 18 * Math.sin(-1.2));
    ctx.lineTo(cx + 16 + 18 * Math.cos(1.2), cy - 2 + 18 * Math.sin(1.2));
    ctx.stroke();
    ctx.strokeStyle = '#e8eef5'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 2, cy - 2); ctx.lineTo(cx + 30, cy - 2); ctx.stroke();
  } else if (w === 'staff' || w === 'totem') {
    ctx.strokeStyle = '#8a5a24'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx + 18, cy + 20); ctx.lineTo(cx + 22, cy - 24); ctx.stroke();
    ctx.fillStyle = w === 'staff' ? '#ffd94a' : '#8e5bd6';
    ctx.beginPath(); ctx.arc(cx + 22, cy - 28, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.arc(cx + 22, cy - 28, 3.5, 0, Math.PI * 2); ctx.fill();
  } else if (w === 'orb') {
    const g = ctx.createRadialGradient(cx + 20, cy - 14, 2, cx + 20, cy - 14, 18);
    g.addColorStop(0, 'rgba(255,190,90,0.95)'); g.addColorStop(1, 'rgba(224,100,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + 20, cy - 14, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb35c'; ctx.beginPath(); ctx.arc(cx + 20, cy - 14, 7, 0, Math.PI * 2); ctx.fill();
  } else if (w === 'club') {
    ctx.strokeStyle = '#6e4520'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(cx + 14, cy + 14); ctx.lineTo(cx + 30, cy - 18); ctx.stroke();
    ctx.fillStyle = '#8a5a2e'; ctx.beginPath(); ctx.arc(cx + 31, cy - 20, 9, 0, Math.PI * 2); ctx.fill();
  } else if (w === 'dagger') {
    ctx.strokeStyle = '#dfe9f5'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + 12, cy + 8); ctx.lineTo(cx + 30, cy - 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 12, cy + 8); ctx.lineTo(cx - 28, cy - 8); ctx.stroke();
  } else if (w === 'spit') {
    ctx.fillStyle = '#a8e063';
    ctx.beginPath(); ctx.arc(cx + 20, cy - 16, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 28, cy - 24, 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawUnit(ctx, state, unit, time) {
  const c = tileCenter(unit.x, unit.y);
  const bob = Math.sin(time / 420 + unit.id * 1.7) * 2;
  const cx = c.px, cy = c.py + 4 + bob;
  // Team ring: amber for lantern-keepers, violet for the Hollow host.
  ctx.strokeStyle = unit.team === 'player' ? '#ffb62e' : '#b07fe8';
  ctx.lineWidth = state.selected === unit || state.activeEnemy === unit ? 5 : 3;
  ctx.beginPath(); ctx.ellipse(cx, c.py + 26, 27, 11, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(cx, c.py + 27, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Lantern glow for the heroes.
  if (unit.team === 'player') {
    const g = ctx.createRadialGradient(cx - 20, cy + 6, 2, cx - 20, cy + 6, 30);
    g.addColorStop(0, 'rgba(255,205,80,0.75)'); g.addColorStop(1, 'rgba(255,205,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx - 20, cy + 6, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffbe3c'; roundRect(ctx, cx - 26, cy - 2, 12, 15, 3); ctx.fill();
    ctx.strokeStyle = '#7a4d0c'; ctx.lineWidth = 1.5; roundRect(ctx, cx - 26, cy - 2, 12, 15, 3); ctx.stroke();
  }
  // Cloak body.
  const flash = unit.flash > 0;
  ctx.fillStyle = flash ? '#ffffff' : unit.color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 26);
  ctx.quadraticCurveTo(cx + 20, cy - 8, cx + 17, cy + 24);
  ctx.lineTo(cx - 17, cy + 24);
  ctx.quadraticCurveTo(cx - 20, cy - 8, cx, cy - 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = flash ? '#ffd9d9' : unit.dark;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 26);
  ctx.quadraticCurveTo(cx + 12, cy - 6, cx + 9, cy + 24);
  ctx.lineTo(cx - 2, cy + 24);
  ctx.quadraticCurveTo(cx - 4, cy - 8, cx, cy - 26);
  ctx.closePath(); ctx.fill();
  // Hood and face.
  ctx.fillStyle = flash ? '#ffffff' : unit.dark;
  ctx.beginPath(); ctx.arc(cx, cy - 22, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = unit.team === 'player' ? '#f2c99a' : '#c9b8e8';
  ctx.beginPath(); ctx.arc(cx, cy - 20, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a2433';
  ctx.beginPath(); ctx.arc(cx - 3, cy - 21, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 3, cy - 21, 1.7, 0, Math.PI * 2); ctx.fill();
  if (unit.team === 'enemy') { // little horns
    ctx.strokeStyle = unit.dark; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 9, cy - 30); ctx.lineTo(cx - 15, cy - 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 9, cy - 30); ctx.lineTo(cx + 15, cy - 40); ctx.stroke();
  }
  drawWeapon(ctx, unit, cx, cy);
  if (unit.acted && state.phase !== 'over') {
    ctx.fillStyle = 'rgba(8,16,28,0.45)';
    ctx.beginPath(); ctx.ellipse(cx, cy, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#bcd8ff'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('✓', cx + 18, cy - 26); ctx.textAlign = 'left';
  }
  // Status badges.
  ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  let badge = '';
  if (unit.guard > 0) badge += '🛡';
  if (unit.marked > 0) badge += '◎';
  if (unit.slowed > 0) badge += '❄';
  if (badge) ctx.fillText(badge, cx - 20, cy - 30);
  ctx.textAlign = 'left';
  // Name + HP bar under the sprite, big enough to read shrunk.
  const frac = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = 'rgba(5,12,22,0.78)';
  roundRect(ctx, cx - 31, c.py + 30, 62, 24, 6); ctx.fill();
  ctx.fillStyle = '#22384f'; ctx.fillRect(cx - 27, c.py + 45, 54, 6);
  ctx.fillStyle = frac > 0.5 ? '#5fd66a' : frac > 0.25 ? '#ffd94a' : '#ff7a5c';
  ctx.fillRect(cx - 27, c.py + 45, 54 * frac, 6);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(unit.name + ' ' + unit.hp, cx, c.py + 42);
  ctx.textAlign = 'left';
}

export function renderGame(ctx, state, time) {
  // Night sky backdrop with a moon and drifting fireflies.
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#0d2138'); sky.addColorStop(0.5, '#0a1a2c'); sky.addColorStop(1, '#07131f');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#f2e8c9';
  ctx.beginPath(); ctx.arc(1218, 46, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0d2138';
  ctx.beginPath(); ctx.arc(1206, 40, 20, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 42; i++) {
    const fx = speckle(i, 3, 1) * 1280 + Math.sin(time / 900 + i) * 12;
    const fy = 110 + speckle(i, 7, 2) * 580 + Math.cos(time / 700 + i * 2) * 8;
    ctx.fillStyle = 'rgba(255,225,130,' + (0.35 + 0.4 * Math.abs(Math.sin(time / 600 + i))) + ')';
    ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  drawTopBar(ctx, state);
  // Board frame.
  ctx.fillStyle = '#0e2a33';
  roundRect(ctx, BOARD_X - 8, BOARD_Y - 8, COLS * TILE + 16, ROWS * TILE + 16, 14); ctx.fill();
  ctx.strokeStyle = '#e8a33d'; ctx.lineWidth = 2.5;
  roundRect(ctx, BOARD_X - 8, BOARD_Y - 8, COLS * TILE + 16, ROWS * TILE + 16, 14); ctx.stroke();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) drawTerrainTile(ctx, state, x, y, time);
  // Fallen markers stay where a unit dropped.
  for (const f of state.fallen) {
    const c = tileCenter(f.x, f.y);
    ctx.strokeStyle = f.team === 'player' ? '#ffb62e' : '#b07fe8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.px - 13, c.py - 13); ctx.lineTo(c.px + 13, c.py + 13);
    ctx.moveTo(c.px + 13, c.py - 13); ctx.lineTo(c.px - 13, c.py + 13);
    ctx.stroke();
  }
  drawOverlays(ctx, state);
  const sorted = state.units.filter((u) => u.hp > 0).slice().sort((a, b) => a.y - b.y);
  for (const u of sorted) drawUnit(ctx, state, u, time);
  // Floating combat text.
  for (const f of state.floaters) {
    const c = tileCenter(f.x, f.y);
    const rise = Math.min(46, f.t * 52);
    ctx.globalAlpha = Math.max(0, 1 - f.t * 0.55);
    ctx.font = 'bold ' + (f.big ? 27 : 19) + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(4,10,20,0.9)';
    ctx.strokeText(f.text, c.px, c.py - 44 - rise);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, c.px, c.py - 44 - rise);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  drawSidePanel(ctx, state);
  drawBottomHint(ctx, state);
  if (state.phase === 'over') drawEndPanel(ctx, state);
}
