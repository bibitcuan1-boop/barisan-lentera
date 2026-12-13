// Barisan Lentera — game state and turn flow. Four lantern-keepers hold a
// night-forest crossing against the Hollow host: move, strike, mend, mark and
// splash your way across two maps. Terrain decides fights, so position first.
import { MAPS, manhattan, pathTo, reachableTiles, terrainAt, unitAt } from './board.js';
import { enemyForce, playerForce } from './units.js';
import { announce, inWeaponRange, resolveAttack, resolveHeal, resolveSplash } from './combat.js';
import { executeEnemyStep } from './ai.js';
import { renderGame } from './render.js';
import { buttonFromEvent, commandFromKey, tileFromEvent } from './input.js';
import { sfx, wakeAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  mapIndex: 0, map: MAPS[0], units: [], round: 1, phase: 'player', won: false,
  selected: null, hoverUnit: null, cursor: { x: 1, y: 3 }, pathPreview: null,
  abilityMode: false, activeEnemy: null, floaters: [], fallen: [], log: [],
  enemyQueue: [], enemyTimer: 0, staged: false,
};

function newBattle(mapIndex) {
  state.mapIndex = mapIndex;
  state.map = MAPS[mapIndex];
  state.units = [...playerForce(mapIndex), ...enemyForce(mapIndex)];
  state.round = 1;
  state.phase = 'player';
  state.won = false;
  state.selected = null;
  state.hoverUnit = null;
  state.abilityMode = false;
  state.activeEnemy = null;
  state.floaters = [];
  state.fallen = [];
  state.enemyQueue = [];
  state.log = ['Defeat all ' + state.units.filter((u) => u.team === 'enemy').length +
    ' Hollow foes. Click a lantern-keeper to begin.'];
}

function living(team) {
  return state.units.filter((u) => u.hp > 0 && u.team === team);
}

function checkBattleEnd() {
  if (living('enemy').length === 0) {
    state.phase = 'over'; state.won = true; state.selected = null; sfx.win();
    return true;
  }
  if (living('player').length === 0) {
    state.phase = 'over'; state.won = false; state.selected = null; sfx.lose();
    return true;
  }
  return false;
}

function finishUnit(unit) {
  unit.acted = true;
  state.selected = null;
  state.abilityMode = false;
  state.pathPreview = null;
  if (!checkBattleEnd() && living('player').every((u) => u.acted)) startEnemyTurn();
}

function startEnemyTurn() {
  if (checkBattleEnd()) return;
  state.phase = 'enemy';
  state.selected = null;
  state.enemyQueue = living('enemy').slice().sort((a, b) => b.speed - a.speed);
  state.enemyTimer = 0.55;
  state.log.unshift('Enemy turn — the Hollow host moves.');
  sfx.turn();
}

function startPlayerTurn() {
  state.round++;
  state.phase = 'player';
  state.activeEnemy = null;
  for (const u of state.units) {
    u.acted = false; u.moved = false;
    if (u.guard > 0) u.guard--;
    if (u.marked > 0) u.marked--;
    if (u.slowed > 0) u.slowed--;
  }
  // Lantern shrines mend whoever stands on them.
  for (const u of living('player')) {
    if (state.map.rows[u.y][u.x] === 'S' && u.hp < u.maxHp) {
      resolveHeal(state, u, u, 4);
    }
  }
  state.log.unshift('Round ' + state.round + ' — your turn.');
  sfx.turn();
}

function select(unit) {
  state.selected = unit;
  state.abilityMode = false;
  state.cursor = { x: unit.x, y: unit.y };
  sfx.select();
}

function tryMove(unit, x, y) {
  if (unit.moved || unit.acted) return false;
  const reach = reachableTiles(state, unit);
  if (!reach.dist.has(x + ',' + y) || (x === unit.x && y === unit.y)) return false;
  unit.x = x; unit.y = y; unit.moved = true;
  state.pathPreview = null;
  state.log.unshift(unit.name + ' moves onto ' + terrainAt(state, x, y).name.toLowerCase() + '.');
  sfx.move();
  return true;
}

function useAbilityOn(unit, target) {
  if (unit.kind === 'warden') {
    for (const ally of living('player')) {
      if (manhattan(unit, ally) <= 1) { ally.guard = 2; announce(state, ally, '🛡 GUARDED', '#ffd94a', false); }
    }
    state.log.unshift('Sari raises Guard Wall: +3 DEF around her.');
    sfx.heal();
    finishUnit(unit);
    return true;
  }
  if (!target) return false;
  if (unit.kind === 'archer' && target.team === 'enemy' && inWeaponRange(unit, target)) {
    target.marked = 3;
    announce(state, target, '◎ MARKED', '#8dff9a', true);
    state.log.unshift('Bima marks ' + target.name + ': allies deal +3 damage to it.');
    sfx.hit();
    finishUnit(unit);
    return true;
  }
  if (unit.kind === 'healer' && target.team === 'player' && manhattan(unit, target) <= 2) {
    resolveHeal(state, unit, target, 10);
    sfx.heal();
    finishUnit(unit);
    return true;
  }
  if (unit.kind === 'mage' && target.team === 'enemy' && inWeaponRange(unit, target)) {
    resolveSplash(state, unit, target);
    sfx.hit();
    finishUnit(unit);
    return true;
  }
  return false;
}

function clickTile(x, y) {
  if (state.phase !== 'player') return;
  state.cursor = { x, y };
  const clicked = unitAt(state, x, y);
  const sel = state.selected;
  if (state.abilityMode && sel) {
    if (useAbilityOn(sel, clicked)) return;
    state.abilityMode = false;
    return;
  }
  if (sel && clicked && clicked.team === 'enemy' && inWeaponRange(sel, clicked)) {
    const before = clicked.hp;
    resolveAttack(state, sel, clicked);
    if (clicked.hp < before) sfx.hit(); else sfx.miss();
    finishUnit(sel);
    return;
  }
  if (sel && clicked && clicked.team === 'player' && sel.kind === 'healer' && clicked !== sel && manhattan(sel, clicked) <= 2) {
    resolveHeal(state, sel, clicked, 10);
    sfx.heal();
    finishUnit(sel);
    return;
  }
  if (clicked && clicked.team === 'player' && !clicked.acted) { select(clicked); return; }
  if (sel && !clicked) { tryMove(sel, x, y); return; }
  if (sel && clicked === sel) { finishUnit(sel); }
}

function pressButton(id) {
  wakeAudio();
  if (id === 'next') {
    newBattle(state.won && state.mapIndex === 0 ? 1 : 0);
    return;
  }
  if (state.phase !== 'player') return;
  if (id === 'end') { startEnemyTurn(); return; }
  if (!state.selected) {
    const first = living('player').find((u) => !u.acted);
    if (first) select(first);
    return;
  }
  if (id === 'wait') { state.log.unshift(state.selected.name + ' holds position.'); finishUnit(state.selected); }
  if (id === 'ability') {
    if (state.selected.kind === 'warden') useAbilityOn(state.selected, null);
    else {
      state.abilityMode = !state.abilityMode;
      state.log.unshift(state.abilityMode
        ? state.selected.ability + ' armed — click a target in red range.'
        : 'Ability cancelled.');
    }
  }
}

function updateHover(x, y) {
  state.hoverUnit = (x >= 0) ? unitAt(state, x, y) : null;
  state.pathPreview = null;
  const sel = state.selected;
  if (sel && !sel.moved && !sel.acted && x >= 0 && !unitAt(state, x, y)) {
    const reach = reachableTiles(state, sel);
    const path = pathTo(reach, sel, x, y);
    if (path.length > 1) state.pathPreview = path;
  }
}

canvas.addEventListener('mousemove', (event) => {
  const t = tileFromEvent(canvas, event);
  if (t.x >= 0) state.cursor = { x: t.x, y: t.y };
  updateHover(t.x, t.y);
});
canvas.addEventListener('click', (event) => {
  wakeAudio();
  const button = buttonFromEvent(canvas, event, state);
  if (button) { pressButton(button); return; }
  const t = tileFromEvent(canvas, event);
  if (t.x >= 0) clickTile(t.x, t.y);
});

window.addEventListener('keydown', (event) => {
  const cmd = commandFromKey(event);
  if (!cmd) return;
  event.preventDefault();
  wakeAudio();
  if (cmd === 'restart') { newBattle(state.mapIndex); return; }
  if (state.phase === 'over') {
    if (cmd === 'confirm' || cmd === 'end-turn') pressButton('next');
    return;
  }
  if (cmd === 'left') state.cursor.x = Math.max(0, state.cursor.x - 1);
  if (cmd === 'right') state.cursor.x = Math.min(9, state.cursor.x + 1);
  if (cmd === 'up') state.cursor.y = Math.max(0, state.cursor.y - 1);
  if (cmd === 'down') state.cursor.y = Math.min(7, state.cursor.y + 1);
  if (cmd === 'confirm') clickTile(state.cursor.x, state.cursor.y);
  if (cmd === 'cancel') { state.selected = null; state.abilityMode = false; }
  if (cmd === 'end-turn' && state.phase === 'player') startEnemyTurn();
  if (cmd === 'ability') pressButton('ability');
  if (cmd === 'next-unit' && state.phase === 'player') {
    const ready = living('player').filter((u) => !u.acted);
    if (ready.length) {
      const idx = ready.indexOf(state.selected);
      select(ready[(idx + 1) % ready.length]);
    }
  }
  updateHover(state.cursor.x, state.cursor.y);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const f of state.floaters) f.t += dt;
  state.floaters = state.floaters.filter((f) => f.t < 1.9);
  for (const u of state.units) if (u.flash > 0) u.flash = Math.max(0, u.flash - dt * 3);

  // Enemy phase resolves one unit at a time so every move can be followed.
  if (state.phase === 'enemy' && !state.staged) {
    state.enemyTimer -= dt;
    if (state.enemyTimer <= 0) {
      const next = state.enemyQueue.shift();
      if (!next) {
        if (!checkBattleEnd()) startPlayerTurn();
      } else if (next.hp > 0) {
        state.activeEnemy = next;
        executeEnemyStep(state, next);
        state.enemyTimer = 0.72;
        checkBattleEnd();
      } else {
        state.enemyTimer = 0.05;
      }
    }
  }
  renderGame(ctx, state, now);
  requestAnimationFrame(frame);
}

newBattle(0);
const shot = new URLSearchParams(location.search).get('shot');
if (shot) state.staged = stageShot(state, shot);
requestAnimationFrame(frame);
