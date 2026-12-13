// Interface furniture: title bar, turn-order strip, side panel, forecast card,
// buttons and the victory / defeat panels. Everything is drawn big enough to
// read when the whole 1280x800 frame is shrunk to a thumbnail.
import { forecast } from './combat.js';
import { initiativeOrder } from './units.js';

export const PANEL_X = 772;
export const PANEL_W = 480;

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawTopBar(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 100);
  grad.addColorStop(0, '#12283f');
  grad.addColorStop(1, '#0a1a2c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 100);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🏮 BARISAN LENTERA', 28, 38);
  ctx.fillStyle = '#bcd8ff';
  ctx.font = '16px Georgia, serif';
  const enemies = state.units.filter((u) => u.team === 'enemy' && u.hp > 0).length;
  ctx.fillText(state.map.name + '   ·   Round ' + state.round + '   ·   ' +
    (state.phase === 'player' ? 'YOUR TURN' : state.phase === 'enemy' ? 'ENEMY TURN' : 'BATTLE OVER') +
    '   ·   Objective: defeat all ' + enemies + ' Hollow foes', 28, 64);

  // Turn-order strip: initiative order, active ringed, acted dimmed.
  ctx.fillStyle = '#8fb4d8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('TURN ORDER', 28, 90);
  const order = initiativeOrder(state.units);
  let x = 122;
  for (const u of order) {
    const active = state.selected === u || state.activeEnemy === u;
    ctx.globalAlpha = u.acted ? 0.38 : 1;
    ctx.fillStyle = u.team === 'player' ? '#3a2c10' : '#2c183f';
    roundRect(ctx, x, 72, 86, 24, 12); ctx.fill();
    ctx.strokeStyle = active ? '#ffd94a' : (u.team === 'player' ? '#e8a33d' : '#8e5bd6');
    ctx.lineWidth = active ? 3 : 1.5;
    roundRect(ctx, x, 72, 86, 24, 12); ctx.stroke();
    ctx.fillStyle = u.color;
    ctx.beginPath(); ctx.arc(x + 14, 84, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(u.name, x + 26, 89);
    ctx.globalAlpha = 1;
    x += 92;
    if (x > 1180) break;
  }
}

function statLine(ctx, x, y, label, value) {
  ctx.fillStyle = '#8fb4d8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(label, x, y);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(String(value), x + 92, y);
}

export function drawSidePanel(ctx, state) {
  const x = PANEL_X, w = PANEL_W;
  ctx.fillStyle = 'rgba(10,26,44,0.92)';
  roundRect(ctx, x, 112, w, 576, 14); ctx.fill();
  ctx.strokeStyle = '#2c4a6b'; ctx.lineWidth = 2;
  roundRect(ctx, x, 112, w, 576, 14); ctx.stroke();

  const sel = state.selected;
  const hover = state.hoverUnit;
  const focus = sel || hover;
  ctx.textAlign = 'left';
  if (!focus) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('Hold the lantern line!', x + 24, 152);
    ctx.fillStyle = '#dcebfb';
    ctx.font = '17px Georgia, serif';
    const lines = [
      'Click a lantern-keeper (amber ring).',
      'Blue tiles = where they can move.',
      'Red tiles = weapon range. Click a foe',
      'in range to strike — check the forecast',
      'first: forest cover makes shots miss!',
      '',
      'Sari tanks · Bima marks · Lina mends',
      'Raka splashes. Combine them.',
      'Hills boost attack, shrines heal,',
      'marsh slows you and drops defence.',
    ];
    lines.forEach((l, i) => ctx.fillText(l, x + 24, 188 + i * 26));
  } else {
    ctx.fillStyle = focus.color;
    ctx.beginPath(); ctx.arc(x + 42, 148, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a1a2c';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(focus.name[0], x + 42, 155);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 27px Georgia, serif';
    ctx.fillText(focus.name + (focus.team === 'enemy' ? '  (enemy)' : ''), x + 76, 146);
    ctx.fillStyle = '#bcd8ff';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(focus.title, x + 76, 170);
    // HP bar
    ctx.fillStyle = '#22384f';
    roundRect(ctx, x + 24, 186, w - 48, 20, 8); ctx.fill();
    const frac = Math.max(0, focus.hp / focus.maxHp);
    ctx.fillStyle = frac > 0.5 ? '#5fd66a' : frac > 0.25 ? '#ffd94a' : '#ff7a5c';
    if (frac > 0) { roundRect(ctx, x + 24, 186, (w - 48) * frac, 20, 8); ctx.fill(); }
    ctx.fillStyle = '#0a1a2c';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('HP ' + focus.hp + ' / ' + focus.maxHp, x + 34, 201);
    statLine(ctx, x + 24, 240, 'Attack', focus.atk);
    statLine(ctx, x + 180, 240, 'Defence', focus.def);
    statLine(ctx, x + 330, 240, 'Move', focus.move);
    statLine(ctx, x + 24, 270, 'Range', focus.rangeMin + '-' + focus.rangeMax);
    statLine(ctx, x + 180, 270, 'Speed', focus.speed);
    statLine(ctx, x + 330, 270, 'Kills', focus.kills);
    const tags = [];
    if (focus.guard > 0) tags.push('🛡 Guarded +3 DEF');
    if (focus.marked > 0) tags.push('◎ Marked +3 dmg taken');
    if (focus.slowed > 0) tags.push('❄ Slowed');
    if (focus.acted) tags.push('✓ Has acted');
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(tags.join('   '), x + 24, 300);
    ctx.fillStyle = '#dcebfb';
    ctx.font = '16px Georgia, serif';
    ctx.fillText('✦ ' + focus.ability + ': ' + focus.abilityText, x + 24, 330, w - 48);
  }

  // Forecast card when a selected unit eyes an enemy (or an ally to mend).
  let y = focus ? 356 : 462;
  if (sel && hover && hover !== sel && hover.hp > 0) {
    ctx.fillStyle = hover.team === 'enemy' ? '#3a1830' : '#14351f';
    roundRect(ctx, x + 20, y, w - 40, 104, 12); ctx.fill();
    ctx.strokeStyle = hover.team === 'enemy' ? '#ff7a5c' : '#5fd66a'; ctx.lineWidth = 2;
    roundRect(ctx, x + 20, y, w - 40, 104, 12); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Georgia, serif';
    if (hover.team === 'enemy') {
      const f = forecast(state, sel, hover);
      ctx.fillText('⚔ ' + sel.name + ' → ' + hover.name + ':  ' + f.hit + '% to hit, ' + f.dmg + ' dmg' + (f.kills ? ' — LETHAL!' : ''), x + 36, y + 34, w - 72);
      ctx.font = '16px Georgia, serif';
      ctx.fillStyle = '#ffd9c9';
      ctx.fillText(f.coverEvade > 0
        ? hover.name + ' stands in ' + f.coverName.toLowerCase() + ' (+' + f.coverEvade + ' evade) — a miss is likely!'
        : hover.name + ' has no cover on ' + f.coverName.toLowerCase() + '.', x + 36, y + 62);
      ctx.fillText(f.counterDmg > 0
        ? 'Counter: ' + f.counterHit + '% for ' + f.counterDmg + ' dmg back.'
        : 'No counter — ' + hover.name + ' cannot reach ' + sel.name + '.', x + 36, y + 88);
    } else {
      ctx.fillText('✦ ' + sel.name + ' → ' + hover.name + ': mend 10 HP', x + 36, y + 38);
      ctx.font = '16px Georgia, serif';
      ctx.fillStyle = '#c9ffd2';
      ctx.fillText(hover.name + ' is at ' + hover.hp + '/' + hover.maxHp + ' HP.', x + 36, y + 68);
    }
    y += 118;
  }

  // Battle log.
  ctx.fillStyle = '#8fb4d8';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('BATTLE LOG', x + 24, y + 6);
  ctx.fillStyle = '#cfe2f5';
  ctx.font = '15px Georgia, serif';
  state.log.slice(0, 4).forEach((l, i) => ctx.fillText('· ' + l, x + 24, y + 30 + i * 21, w - 48));

  drawButtons(ctx, state);
}

export function buttonRects(state) {
  const x = PANEL_X + 20, w = PANEL_W - 40, y = 606;
  if (state.phase === 'over') {
    return [
      { id: 'next', label: state.won && state.mapIndex === 0 ? '▶  NEXT MAP: EMBER HOLLOW' : '↻  PLAY AGAIN', x, y, w, h: 52, hot: true },
    ];
  }
  return [
    { id: 'ability', label: '✦ ABILITY', x, y, w: 138, h: 52, hot: state.abilityMode },
    { id: 'wait', label: '✓ WAIT', x: x + 150, y, w: 118, h: 52, hot: false },
    { id: 'end', label: 'END TURN ▸', x: x + 280, y, w: w - 280, h: 52, hot: true },
  ];
}

function drawButtons(ctx, state) {
  for (const b of buttonRects(state)) {
    ctx.fillStyle = b.hot ? '#e8a33d' : '#1d3a57';
    roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = b.hot ? '#ffd94a' : '#4a729e'; ctx.lineWidth = 2;
    roundRect(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    ctx.fillStyle = b.hot ? '#2c1c05' : '#dcebfb';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 33);
    ctx.textAlign = 'left';
  }
}

export function drawBottomHint(ctx, state) {
  ctx.fillStyle = '#0a1a2c';
  ctx.fillRect(0, 700, 1280, 100);
  ctx.fillStyle = '#dcebfb';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left';
  const msg = state.phase === 'enemy'
    ? 'The Hollow host moves… watch who they hunt, then answer next round.'
    : state.abilityMode
      ? 'Ability armed: click a highlighted target. Esc cancels.'
      : state.selected
        ? state.selected.name + ' selected — blue = move, red = range. Click a tile to move, a foe to strike, WAIT to hold position.'
        : 'Click a lantern-keeper to move and strike. Terrain matters: forest hides, hills hit harder, shrines heal.';
  ctx.fillText(msg, 28, 736);
  ctx.fillStyle = '#8fb4d8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse: select / move / attack    ·    Arrows or WASD: cursor    ·    Enter: confirm    ·    Tab: next unit    ·    Space: end turn    ·    Esc: cancel    ·    R: restart', 28, 768);
}

export function drawEndPanel(ctx, state) {
  ctx.fillStyle = 'rgba(4,10,20,0.62)';
  ctx.fillRect(0, 100, 760, 600);
  const cx = 394, cy = 400;
  ctx.fillStyle = state.won ? '#14351f' : '#3a1830';
  roundRect(ctx, cx - 270, cy - 170, 540, 340, 20); ctx.fill();
  ctx.strokeStyle = state.won ? '#5fd66a' : '#ff7a5c'; ctx.lineWidth = 4;
  roundRect(ctx, cx - 270, cy - 170, 540, 340, 20); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = state.won ? '#8dff9a' : '#ff9a7a';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(state.won ? '🏮 VICTORY!' : '🌑 DEFEAT', cx, cy - 96);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(state.won
    ? 'The Hollow host is scattered. The lanterns still burn.'
    : 'The last lantern gutters out over the marsh.', cx, cy - 56);
  const heroes = state.units.filter((u) => u.team === 'player');
  ctx.font = '18px Georgia, serif';
  heroes.forEach((u, i) => {
    ctx.fillStyle = u.hp > 0 ? '#dcebfb' : '#8a93a5';
    ctx.fillText(u.name + ' — ' + (u.hp > 0 ? u.hp + '/' + u.maxHp + ' HP' : 'fallen') + ' · ' + u.kills + ' kills', cx, cy - 8 + i * 30);
  });
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Cleared in ' + state.round + ' rounds · ' + state.map.name, cx, cy + 132);
  ctx.textAlign = 'left';
}
